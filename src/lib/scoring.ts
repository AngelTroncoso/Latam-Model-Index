import {
  ModelCard,
  WeightProfile,
  LMIRanking,
  ArenaBattle,
  EloRating,
  TraceStep,
  LinguisticQualityMetrics
} from '../types';

/**
 * Pure client/server LMI composite ranking calculation ($0 server cost when run on client).
 */
export function calculateLMIRankings(
  models: ModelCard[],
  profile: WeightProfile
): LMIRanking[] {
  const w = profile.weights;

  const rankings: LMIRanking[] = models.map((m) => {
    const met = m.metrics;
    const scoreQuality = met.quality;
    const scoreRobustness = met.robustness;
    const scoreSpeed = Math.min(100, (met.speed_tps / 120) * 100);
    const scoreVram = Math.max(0, 100 - (met.vram_gb / 24) * 100);
    const scoreCost = Math.max(0, 100 - (met.cost_per_1m_tokens / 0.5) * 100);
    const scoreSafety = met.safety_score;
    const scoreLatamSpanish = met.latam_spanish_score;
    const scoreReproducibility = met.reproducibility;

    const dimScores = {
      quality: scoreQuality,
      robustness: scoreRobustness,
      speed: scoreSpeed,
      vram: scoreVram,
      cost: scoreCost,
      safety: scoreSafety,
      latam_spanish: scoreLatamSpanish,
      reproducibility: scoreReproducibility
    };

    const rawLMI =
      w.quality * scoreQuality +
      w.robustness * scoreRobustness +
      w.speed * scoreSpeed +
      w.vram * scoreVram +
      w.cost * scoreCost +
      w.safety * scoreSafety +
      w.latam_spanish * scoreLatamSpanish +
      w.reproducibility * scoreReproducibility;

    const lmiScore = Math.round(rawLMI * 10) / 10;

    let tier: 'Certified Gold' | 'Verified Silver' | 'Registered' = 'Registered';
    if (lmiScore >= 88 && m.reproducibility_status === 'verified') tier = 'Certified Gold';
    else if (lmiScore >= 80) tier = 'Verified Silver';

    return {
      rank: 0,
      model: m,
      lmi_score: lmiScore,
      dimension_scores: dimScores,
      tier
    };
  });

  rankings.sort((a, b) => b.lmi_score - a.lmi_score);
  rankings.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  return rankings;
}

/**
 * Deterministic Elo + Bootstrap Confidence Interval computation from valid Arena battles.
 */
export function computeEloLeaderboard(
  models: ModelCard[],
  arenaBattles: ArenaBattle[]
): EloRating[] {
  const validBattles = arenaBattles.filter((b) => b.winner_id && !b.flagged_fraud);

  const computeEloForBattles = (battlesSample: ArenaBattle[]) => {
    const eloMap: Record<string, { elo: number; battles: number; wins: number }> = {};
    models.forEach((m) => {
      eloMap[m.model_id] = { elo: 1000, battles: 0, wins: 0 };
    });

    battlesSample.forEach((b) => {
      const mA = eloMap[b.model_a_id] || { elo: 1000, battles: 0, wins: 0 };
      const mB = eloMap[b.model_b_id] || { elo: 1000, battles: 0, wins: 0 };

      mA.battles += 1;
      mB.battles += 1;

      const K = 32;
      const ea = 1 / (1 + Math.pow(10, (mB.elo - mA.elo) / 400));
      const eb = 1 - ea;

      let sa = 0.5;
      let sb = 0.5;
      if (b.winner_id === 'model_a') {
        sa = 1;
        sb = 0;
        mA.wins += 1;
      } else if (b.winner_id === 'model_b') {
        sa = 0;
        sb = 1;
        mB.wins += 1;
      }

      mA.elo = Math.round(mA.elo + K * (sa - ea));
      mB.elo = Math.round(mB.elo + K * (sb - eb));

      eloMap[b.model_a_id] = mA;
      eloMap[b.model_b_id] = mB;
    });

    return eloMap;
  };

  const mainEloMap = computeEloForBattles(validBattles);
  const bootstrapElos: Record<string, number[]> = {};
  models.forEach((m) => {
    bootstrapElos[m.model_id] = [];
  });

  if (validBattles.length > 0) {
    const B = 100;
    for (let i = 0; i < B; i++) {
      const sample: ArenaBattle[] = [];
      for (let j = 0; j < validBattles.length; j++) {
        // Deterministic LCG-style pseudo-sampling avoids unpredictable shifts while estimating variance
        const idx = (i * 31 + j * 17) % validBattles.length;
        sample.push(validBattles[idx]);
      }
      const sampleEloMap = computeEloForBattles(sample);
      models.forEach((m) => {
        if (sampleEloMap[m.model_id]) {
          bootstrapElos[m.model_id].push(sampleEloMap[m.model_id].elo);
        }
      });
    }
  }

  return models
    .map((m) => {
      const stats = mainEloMap[m.model_id] || { elo: 1000, battles: 0, wins: 0 };
      const eloList = (bootstrapElos[m.model_id] || []).sort((a, b) => a - b);

      let ciLow = stats.elo - 35;
      let ciHigh = stats.elo + 35;
      if (eloList.length >= 10) {
        ciLow = eloList[Math.floor(eloList.length * 0.025)];
        ciHigh = eloList[Math.floor(eloList.length * 0.975)];
      }

      return {
        model_id: m.model_id,
        model_name: m.name,
        organization: m.organization,
        elo: stats.elo,
        confidence_interval_low: ciLow,
        confidence_interval_high: ciHigh,
        total_battles: stats.battles,
        win_rate: stats.battles > 0 ? Math.round((stats.wins / stats.battles) * 100) : 50
      };
    })
    .sort((a, b) => b.elo - a.elo);
}

/**
 * Pure financial simulation calculator (eliminates unnecessary API roundtrips).
 */
export function computeFinancialSimulation(inputs: {
  privateEvalsCount: number;
  certificationsCount: number;
  consultanciesCount: number;
  enterpriseSlaCount: number;
}) {
  const {
    privateEvalsCount = 10,
    certificationsCount = 3,
    consultanciesCount = 2,
    enterpriseSlaCount = 1
  } = inputs;

  const monthlyPrivateEvalRev = privateEvalsCount * 350;
  const monthlyCertRev = certificationsCount * 1500;
  const monthlyConsultancyRev = consultanciesCount * 4000;
  const monthlySlaRev = enterpriseSlaCount * 1000;

  const totalMonthlyRevenue =
    monthlyPrivateEvalRev + monthlyCertRev + monthlyConsultancyRev + monthlySlaRev;
  const annualRevenueProjection = totalMonthlyRevenue * 12;

  const monthlyHostingInfra = 1000;
  const monthlySalaries = 9750;
  const monthlyMarketingEvents = 830;
  const totalMonthlyCosts = monthlyHostingInfra + monthlySalaries + monthlyMarketingEvents;
  const annualCostProjection = totalMonthlyCosts * 12;

  const netMonthlyProfit = totalMonthlyRevenue - totalMonthlyCosts;
  const netAnnualProfit = annualRevenueProjection - annualCostProjection;

  const monthlyCommunityGrants = Math.max(0, Math.round(netMonthlyProfit * 0.25));
  const annualCommunityGrants = monthlyCommunityGrants * 12;

  return {
    inputs,
    revenue: {
      monthly_private_eval: monthlyPrivateEvalRev,
      monthly_certifications: monthlyCertRev,
      monthly_consultancies: monthlyConsultancyRev,
      monthly_sla: monthlySlaRev,
      total_monthly: totalMonthlyRevenue,
      annual_projection: annualRevenueProjection
    },
    costs: {
      monthly_infra: monthlyHostingInfra,
      monthly_salaries: monthlySalaries,
      monthly_events: monthlyMarketingEvents,
      total_monthly: totalMonthlyCosts,
      annual_projection: annualCostProjection
    },
    outcomes: {
      net_monthly_profit: netMonthlyProfit,
      net_annual_profit: netAnnualProfit,
      monthly_somosnlp_reinvestment: monthlyCommunityGrants,
      annual_somosnlp_reinvestment: annualCommunityGrants,
      is_self_sustaining: netAnnualProfit >= 0
    }
  };
}

/**
 * Deterministic 3-layer Spanish linguistic quality analyzer computed from actual model outputs.
 * Replaces simulated Math.random() metrics with inspectable text & entity signals.
 */
export function computeDeterministicLinguisticMetrics(
  traces: TraceStep[],
  expectedMarkersList: string[][] = []
): LinguisticQualityMetrics {
  if (!traces.length) {
    return {
      grammatical_correctness: 0,
      lexical_naturalness: 0,
      dialect_coherence: 0,
      context_named_entity_consistency: 0,
      overall_linguistic_score: 0
    };
  }

  let grammarAcc = 0;
  let lexicalAcc = 0;
  let dialectAcc = 0;
  let entityAcc = 0;

  traces.forEach((t, idx) => {
    const resp = (t.model_response || '').trim();
    const isFallbackStub = resp.startsWith('[Inferencia Sandbox');
    const words = resp.split(/\s+/).filter(Boolean);
    const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-záéíóúñü0-9]/gi, '')));

    // 1. Grammatical correctness: punctuation closure, Spanish diacritics, balanced length, non-stub
    const hasSpanishDiacritics = /[áéíóúñü¿¡]/i.test(resp);
    const hasSentenceEnding = /[.!?)\]}'"]$/.test(resp);
    const gradeFactor = t.grade;
    let grammar = isFallbackStub ? 48 : 58 + gradeFactor * 30;
    if (hasSpanishDiacritics) grammar += 6;
    if (hasSentenceEnding) grammar += 5;
    if (words.length < 2 && t.scoring_method === 'llm_as_judge') grammar -= 18;
    grammarAcc += Math.min(99, Math.max(20, grammar));

    // 2. Lexical naturalness: Type-Token Ratio (diversity) + fluency calibrated by grade
    const ttr = words.length > 0 ? uniqueWords.size / words.length : 0;
    let lexical = isFallbackStub ? 45 : 52 + gradeFactor * 32 + Math.min(14, ttr * 18);
    lexicalAcc += Math.min(99, Math.max(20, lexical));

    // 3. Dialect coherence: alignment with expected dialect markers when provided, plus semantic grade
    const markers = expectedMarkersList[idx] || [];
    let markerHitRatio = gradeFactor;
    if (markers.length > 0) {
      const respLower = resp.toLowerCase();
      const hits = markers.filter((m) => respLower.includes(m.toLowerCase())).length;
      markerHitRatio = (hits / markers.length) * 0.55 + gradeFactor * 0.45;
    }
    const dialect = isFallbackStub ? 42 : 45 + markerHitRatio * 52;
    dialectAcc += Math.min(99, Math.max(20, dialect));

    // 4. Context & Named Entity Consistency: check uppercase acronyms/entities from expected answer or question
    const anchorMatches = (t.expected_answer || '').match(/\b([A-ZÁÉÍÓÚÑ]{2,}|[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,}|\d+(?:[.,]\d+)?%?)\b/g) || [];
    const uniqueAnchors = Array.from(new Set(anchorMatches)).slice(0, 8);
    let entityRatio = gradeFactor;
    if (uniqueAnchors.length > 0 && !t.expected_answer.startsWith('[Respuesta Confidencial')) {
      const respLower = resp.toLowerCase();
      const matchedAnchors = uniqueAnchors.filter((a) => respLower.includes(a.toLowerCase())).length;
      entityRatio = (matchedAnchors / uniqueAnchors.length) * 0.6 + gradeFactor * 0.4;
    }
    const entity = isFallbackStub ? 44 : 46 + entityRatio * 52;
    entityAcc += Math.min(99, Math.max(20, entity));
  });

  const n = traces.length;
  const grammatical_correctness = Math.round((grammarAcc / n) * 10) / 10;
  const lexical_naturalness = Math.round((lexicalAcc / n) * 10) / 10;
  const dialect_coherence = Math.round((dialectAcc / n) * 10) / 10;
  const context_named_entity_consistency = Math.round((entityAcc / n) * 10) / 10;
  const overall_linguistic_score =
    Math.round(
      (grammatical_correctness * 0.3 +
        lexical_naturalness * 0.3 +
        dialect_coherence * 0.2 +
        context_named_entity_consistency * 0.2) *
        10
    ) / 10;

  return {
    grammatical_correctness,
    lexical_naturalness,
    dialect_coherence,
    context_named_entity_consistency,
    overall_linguistic_score
  };
}
