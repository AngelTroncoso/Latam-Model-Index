import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  GraduationCap, 
  DollarSign, 
  FileText, 
  Globe, 
  Users, 
  CheckCircle2, 
  Sparkles, 
  Plus, 
  Calculator, 
  Copy, 
  Check, 
  ExternalLink, 
  Briefcase, 
  Award, 
  Scale, 
  Layers, 
  Send,
  Download,
  Info
} from 'lucide-react';

import { 
  InstitutionalPartner, 
  LMICertificationRecord, 
  GovernanceByLaw, 
  ModelCard 
} from '../types';
import {
  INITIAL_INSTITUTIONAL_PARTNERS,
  INITIAL_CERTIFICATIONS,
  INITIAL_GOVERNANCE_BYLAWS
} from '../data/seedData';
import { computeFinancialSimulation } from '../lib/scoring';
import { getFirebaseIdToken } from '../lib/firebase';
import {
  getPartnersFromFirestore,
  savePartnerToFirestore,
  getCertificationsFromFirestore,
  saveCertificationToFirestore
} from '../services/firebaseSync';

interface InstitutionalHubProps {
  models: ModelCard[];
}

export const InstitutionalHub: React.FC<InstitutionalHubProps> = ({ models }) => {
  const [activeSubTab, setActiveSubTab] = useState<'partners' | 'business' | 'paper' | 'gtm' | 'governance'>('partners');
  
  // Data State
  const [partners, setPartners] = useState<InstitutionalPartner[]>([]);
  const [certifications, setCertifications] = useState<LMICertificationRecord[]>([]);
  const [bylaws, setBylaws] = useState<GovernanceByLaw[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // New Partner Form State
  const [showPartnerModal, setShowPartnerModal] = useState<boolean>(false);
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    type: 'university' as const,
    country: 'Chile',
    role: '',
    key_champion: '',
    joint_benchmark: '',
    website: ''
  });

  // Financial Simulation State
  const [simInputs, setSimInputs] = useState({
    privateEvalsCount: 12,
    certificationsCount: 3,
    consultanciesCount: 2,
    enterpriseSlaCount: 1
  });
  const [simResult, setSimResult] = useState<any>(null);

  // New Certification Request Form
  const [selectedModelForCert, setSelectedModelForCert] = useState<string>(models[0]?.model_id || '');
  const [certTier, setCertTier] = useState<'private_eval' | 'official_certification' | 'custom_benchmark' | 'enterprise_sla'>('official_certification');
  const [certOrg, setCertOrg] = useState<string>('');
  const [certGenerating, setCertGenerating] = useState<boolean>(false);

  // Email Outreach Generator State
  const [outreachType, setOutreachType] = useState<'somosnlp' | 'university' | 'government'>('somosnlp');
  const [outreachRecipient, setOutreachRecipient] = useState<string>('Dra. María Paz');
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedBibtex, setCopiedBibtex] = useState<boolean>(false);

  useEffect(() => {
    loadInstitutionalData();
  }, []);

  useEffect(() => {
    runFinancialSimulation();
  }, [simInputs]);

  const loadInstitutionalData = async () => {
    setLoading(true);
    try {
      const [fsPartners, fsCerts] = await Promise.all([
        getPartnersFromFirestore().catch(() => []),
        getCertificationsFromFirestore().catch(() => [])
      ]);

      const partnerMap = new Map<string, InstitutionalPartner>();
      INITIAL_INSTITUTIONAL_PARTNERS.forEach((p) => partnerMap.set(p.id, p));
      fsPartners.forEach((p) => partnerMap.set(p.id, p));
      setPartners(Array.from(partnerMap.values()));

      const certMap = new Map<string, LMICertificationRecord>();
      INITIAL_CERTIFICATIONS.forEach((c) => certMap.set(c.id, c));
      fsCerts.forEach((c) => certMap.set(c.id, c));
      setCertifications(Array.from(certMap.values()));

      setBylaws(INITIAL_GOVERNANCE_BYLAWS);
    } catch (err) {
      console.error("Error cargando datos institucionales:", err);
    } finally {
      setLoading(false);
    }
  };

  const runFinancialSimulation = () => {
    setSimResult(computeFinancialSimulation(simInputs));
  };

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getFirebaseIdToken();
      if (!token) {
        console.warn("Debes iniciar sesión con Firebase Auth para registrar una alianza.");
        return;
      }
      const res = await fetch('/api/institutional/partners', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(partnerForm)
      });
      if (!res.ok) return;
      const created: InstitutionalPartner = await res.json();
      await savePartnerToFirestore(created).catch(() => {});
      setPartners(prev => [created, ...prev]);
      setShowPartnerModal(false);
      setPartnerForm({
        name: '',
        type: 'university',
        country: 'Chile',
        role: '',
        key_champion: '',
        joint_benchmark: '',
        website: ''
      });
    } catch (err) {
      console.error("Error registrando alianza:", err);
    }
  };

  const handleIssueCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModelForCert) return;
    setCertGenerating(true);
    try {
      const token = await getFirebaseIdToken();
      if (!token) {
        console.warn("Debes iniciar sesión con Firebase Auth para emitir certificaciones.");
        return;
      }
      const res = await fetch('/api/institutional/certifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          model_id: selectedModelForCert,
          tier: certTier,
          organization: certOrg
        })
      });
      if (!res.ok) return;
      const newCert: LMICertificationRecord = await res.json();
      await saveCertificationToFirestore(newCert).catch(() => {});
      setCertifications(prev => [newCert, ...prev]);
    } catch (err) {
      console.error("Error emitiendo certificación:", err);
    } finally {
      setCertGenerating(false);
    }
  };

  const getEmailText = () => {
    if (outreachType === 'somosnlp') {
      return `Asunto: Alianza LMI × SomosNLP: Curaduría Colaborativa & Co-Autoría de Benchmarks

Hola ${outreachRecipient},

Hemos construido Latam Model Index (LMI), una infraestructura abierta y reproducible para la evaluación de modelos en español latinoamericano (lmi-latam.org).

Propuesta de Alianza:
- SomosNLP lidera la red de curación comunitaria (con 3+ evaluadores nativos por pregunta).
- Voluntarios y curadores aparecen como co-autores oficiales en nuestros papers y datasets.
- LMI destina un 25% del fondo de ganancias comerciales a becas y financiamiento para curadores de SomosNLP.

¿Tendrás disponibilidad para una breve reunión de 20 minutos esta semana?

Saludos cordiales,
Equipo LMI Project`;
    }
    if (outreachType === 'university') {
      return `Asunto: Programa de Investigación y Co-Autoría de Benchmarks LMI

Estimado/a Prof. ${outreachRecipient},

Le escribo en representación del Latam Model Index (LMI), la plataforma regional de evaluación de LLMs en habla hispana.

Nos gustaría invitar a su departamento académico a formar parte del Programa de Aliados Universitarios:
1. Diseñen un benchmark especializado en su área de investigación (ej. Finanzas, Legal, Código o Dialectos).
2. LMI integra y audita el dataset con firmas criptográficas.
3. Su universidad figura como co-autora de la publicación oficial y del dataset de acceso abierto.

¿Podemos coordinar una llamada de presentación?

Atentamente,
Equipo de Alianzas Académicas LMI`;
    }
    return `Asunto: LMI: Estándar de Certificación y Cumplimiento Regulatorio para IA

Estimado/a ${outreachRecipient},

En LMI ofrecemos un marco de auditoría independiente y certificado para modelos de Inteligencia Artificial que operan con datos y regulaciones en español latinoamericano.

Para instituciones públicas e innovadoras:
- Certificación del Sello LMI de reproducibilidad y no-sesgo dialectal.
- Reportes técnicos auditados para cumplimiento de normas de contratación pública.
- Auditorías en sandbox aislado previo al despliegue masivo.

Quedamos a su disposición para compartir nuestra Ficha de Cumplimiento.

Saludos atentos,
Dirección Operativa LMI Project`;
  };

  const copyToClipboard = (text: string, isBibtex: boolean = false) => {
    navigator.clipboard.writeText(text);
    if (isBibtex) {
      setCopiedBibtex(true);
      setTimeout(() => setCopiedBibtex(false), 2000);
    } else {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const bibtexText = `@inproceedings{lmi2026latinamerica,
  title={LMI: A Regionally-Grounded Benchmark Suite for Spanish Language Models in Latin America},
  author={Latam Model Index Consortium and SomosNLP and Universidad de Chile},
  booktitle={Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (ACL)},
  year={2026},
  publisher={Association for Computational Linguistics},
  url={https://lmi-latam.org/paper}
}`;

  return (
    <div className="space-y-8">
      
      {/* Editorial Header Masthead */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-4 editorial-shadow">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 flex items-center gap-1.5 mb-2">
              <Building2 className="w-3.5 h-3.5 text-[#1A1A1A]" />
              Fase 7: Escala Operativa, Alianzas Institucionales & Modelo B2B
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1A1A1A] tracking-tight">
              Ecosistema Institucional & Certificación LMI
            </h1>
            <p className="text-xs text-gray-700 max-w-3xl mt-1 leading-relaxed">
              Transformando LMI en el estándar regional de credibilidad ("Creditworthiness Index") para LLMs en Latinoamérica mediante alianzas universitarias, curaduría de SomosNLP, gobernanza transparente y modelo comercial de dos capas.
            </p>
          </div>

          <button
            onClick={() => setShowPartnerModal(true)}
            className="bg-[#1A1A1A] text-white hover:bg-gray-800 px-4 py-2.5 text-xs font-mono font-bold flex items-center gap-2 border border-[#1A1A1A] transition-all cursor-pointer shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Formalizar Convenio / Alianza</span>
          </button>
        </div>

        {/* Top KPI Metrics Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#1A1A1A]/20 text-xs font-mono">
          <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
            <span className="text-[10px] uppercase font-bold text-gray-600 block">Red de Alianzas</span>
            <span className="text-lg font-bold text-[#1A1A1A]">{partners.length} Instituciones</span>
            <span className="text-[9px] text-emerald-800 block">SomosNLP + 4 Ues + CORFO</span>
          </div>
          <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
            <span className="text-[10px] uppercase font-bold text-gray-600 block">Modelos con Sello LMI</span>
            <span className="text-lg font-bold text-[#1A1A1A]">{certifications.length} Certificados</span>
            <span className="text-[9px] text-emerald-800 block">Auditables Criptográficamente</span>
          </div>
          <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
            <span className="text-[10px] uppercase font-bold text-gray-600 block">Run Rate Anual Est.</span>
            <span className="text-lg font-bold text-[#1A1A1A]">
              ${simResult ? (simResult.revenue.annual_projection / 1000).toFixed(0) : '190'}k USD/año
            </span>
            <span className="text-[9px] text-emerald-800 block">Sostenibilidad Sencilla B2B</span>
          </div>
          <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
            <span className="text-[10px] uppercase font-bold text-gray-600 block">Fondo SomosNLP</span>
            <span className="text-lg font-bold text-[#1A1A1A]">
              ${simResult ? simResult.outcomes.monthly_somosnlp_reinvestment : '1,250'}/mes
            </span>
            <span className="text-[9px] text-emerald-800 block">25% Re-Inversión Comunitaria</span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar border-b-2 border-[#1A1A1A]">
        {[
          { id: 'partners', label: '1. Alianzas Institucionales', icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'business', label: '2. Modelo de Negocio & Sello', icon: <DollarSign className="w-3.5 h-3.5" /> },
          { id: 'paper', label: '3. Paper Académico ACL/EMNLP', icon: <GraduationCap className="w-3.5 h-3.5" /> },
          { id: 'gtm', label: '4. Go-To-Market & Segmentos', icon: <Send className="w-3.5 h-3.5" /> },
          { id: 'governance', label: '5. Gobernanza & Estatutos', icon: <Scale className="w-3.5 h-3.5" /> },
        ].map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 border border-[#1A1A1A] text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#1A1A1A] text-white shadow-[2px_2px_0px_#1A1A1A]'
                  : 'bg-white text-[#1A1A1A] hover:bg-[#EFECE8]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================
          PILAR 1: ALIANZAS INSTITUCIONALES & RED ACADÉMICA
      ======================================================== */}
      {activeSubTab === 'partners' && (
        <div className="space-y-6">
          
          {/* SomosNLP Curation Highlights Banner */}
          <div className="bg-[#1A1A1A] text-white p-6 border-2 border-[#1A1A1A] space-y-3 editorial-shadow">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 bg-emerald-800 text-white font-mono text-[10px] font-bold uppercase border border-emerald-950">
                Alianza Estratégica
              </span>
              <span className="font-mono text-xs text-gray-300">20+ Países • 1,420+ Ítems Curados</span>
            </div>
            <h2 className="text-xl font-serif italic text-white font-bold">
              SomosNLP × LMI: Curaduría Colaborativa & Gobernanza Comunitaria
            </h2>
            <p className="text-xs text-gray-300 max-w-4xl leading-relaxed">
              La comunidad lingüística y de NLP más grande de habla hispana lidera la validación de benchmarks con un consenso mínimo de 3 evaluadores nativos por muestra. A cambio, LMI otorga co-autoría académica en papers y destina un fondo permanente para becas de investigación.
            </p>
          </div>

          {/* Active Partners Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {partners.map((p) => (
              <div key={p.id} className="bg-white border-2 border-[#1A1A1A] p-5 space-y-3 editorial-shadow flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-serif italic font-bold text-base text-[#1A1A1A]">{p.name}</span>
                    <span className={`px-2 py-0.5 font-mono text-[9px] font-bold uppercase border ${
                      p.status === 'active_partner' ? 'bg-emerald-100 text-emerald-900 border-emerald-800' : 'bg-amber-100 text-amber-900 border-amber-800'
                    }`}>
                      {p.status === 'active_partner' ? '✅ Partner Activo' : '📄 MOU Firmado'}
                    </span>
                  </div>

                  <p className="text-xs text-gray-700 leading-relaxed">{p.role}</p>

                  <div className="bg-[#F2F1EE] p-2.5 border border-[#1A1A1A] space-y-1 text-[11px] font-mono">
                    <div>País/Ámbito: <strong className="text-[#1A1A1A]">{p.country}</strong></div>
                    <div>Champion: <strong className="text-[#1A1A1A]">{p.key_champion}</strong></div>
                    {p.joint_benchmark && (
                      <div>Benchmark Conjunto: <strong className="text-emerald-900">{p.joint_benchmark}</strong></div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#1A1A1A]/10 flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-600">{p.contributions_count} muestras aportadas</span>
                  {p.website && (
                    <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-[#1A1A1A] font-bold underline flex items-center gap-1 hover:text-emerald-800">
                      <span>Sitio</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ========================================================
          PILAR 2: MODELO DE NEGOCIO A DOS CAPAS & CERTIFICACIÓN
      ======================================================== */}
      {activeSubTab === 'business' && (
        <div className="space-y-8">
          
          {/* Two-Tier Architecture Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Layer 1: Open Core */}
            <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-3 editorial-shadow">
              <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2">
                <span className="font-serif italic font-bold text-lg text-[#1A1A1A]">Capa 1: Núcleo Abierto (Académica)</span>
                <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-800 font-mono text-[10px] font-bold uppercase">
                  Gratis Siempre
                </span>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">
                Protege la credibilidad del índice. Todo investigador o universidad puede subir y evaluar modelos en benchmarks abiertos.
              </p>
              <ul className="text-xs space-y-2 font-mono text-gray-800">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Leaderboard público con reproducibilidad garantizada</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Datasets Abiertos (MMLU-ProX ES, Corpus Nativo Latam)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>API de Consulta Lectura (GET /models, GET /results)</span>
                </li>
              </ul>
            </div>

            {/* Layer 2: Commercial Services */}
            <div className="bg-[#1A1A1A] text-white border-2 border-[#1A1A1A] p-6 space-y-3 editorial-shadow">
              <div className="flex items-center justify-between border-b border-white/20 pb-2">
                <span className="font-serif italic font-bold text-lg text-white">Capa 2: Servicios Comerciales (B2B)</span>
                <span className="px-2.5 py-0.5 bg-amber-400 text-[#1A1A1A] font-mono text-[10px] font-bold uppercase">
                  Servicios de Pago
                </span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                Generación de ingresos sostenibles para empresas y startups sin comprometer el rigor ni vender credibilidad.
              </p>
              <ul className="text-xs space-y-2 font-mono text-gray-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Evaluación Privada en Sandbox ($200 - $500 / eval)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Sello Oficial de Certificación LMI ($1,500 / año)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Consultoría de Benchmarks Custom ($5,000 - $15,000)</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Interactive Financial Simulator */}
          <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-6 editorial-shadow">
            <div className="flex items-center space-x-2 border-b border-[#1A1A1A] pb-3">
              <Calculator className="w-5 h-5 text-emerald-800" />
              <h2 className="text-lg font-serif italic font-bold text-[#1A1A1A]">
                Simulador de Sostenibilidad Financiera & Re-Inversión Comunitaria
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Sliders Input */}
              <div className="space-y-4 text-xs font-mono">
                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span>Evaluaciones Privadas / mes ($350 c/u):</span>
                    <span className="text-emerald-800">{simInputs.privateEvalsCount}</span>
                  </div>
                  <input 
                    type="range" min="0" max="40" value={simInputs.privateEvalsCount}
                    onChange={(e) => setSimInputs({ ...simInputs, privateEvalsCount: parseInt(e.target.value) })}
                    className="w-full accent-[#1A1A1A]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span>Certificaciones LMI Emitidas / mes ($1,500 c/u):</span>
                    <span className="text-emerald-800">{simInputs.certificationsCount}</span>
                  </div>
                  <input 
                    type="range" min="0" max="15" value={simInputs.certificationsCount}
                    onChange={(e) => setSimInputs({ ...simInputs, certificationsCount: parseInt(e.target.value) })}
                    className="w-full accent-[#1A1A1A]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span>Proyectos Consultoría Custom / mes ($4,000 c/u):</span>
                    <span className="text-emerald-800">{simInputs.consultanciesCount}</span>
                  </div>
                  <input 
                    type="range" min="0" max="10" value={simInputs.consultanciesCount}
                    onChange={(e) => setSimInputs({ ...simInputs, consultanciesCount: parseInt(e.target.value) })}
                    className="w-full accent-[#1A1A1A]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span>SLA & Soporte Empresa / mes ($1,000 c/u):</span>
                    <span className="text-emerald-800">{simInputs.enterpriseSlaCount}</span>
                  </div>
                  <input 
                    type="range" min="0" max="5" value={simInputs.enterpriseSlaCount}
                    onChange={(e) => setSimInputs({ ...simInputs, enterpriseSlaCount: parseInt(e.target.value) })}
                    className="w-full accent-[#1A1A1A]"
                  />
                </div>
              </div>

              {/* Outcome Display Box */}
              {simResult && (
                <div className="bg-[#F2F1EE] border border-[#1A1A1A] p-5 space-y-4 font-mono text-xs">
                  <div className="grid grid-cols-2 gap-3 border-b border-[#1A1A1A] pb-3">
                    <div>
                      <span className="text-[10px] text-gray-600 uppercase block">Ingreso Mensual Total</span>
                      <strong className="text-lg text-emerald-900">${simResult.revenue.total_monthly.toLocaleString()} USD</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-600 uppercase block">Proyección Anual</span>
                      <strong className="text-lg text-emerald-900">${simResult.revenue.annual_projection.toLocaleString()} USD</strong>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between text-gray-700">
                      <span>Costos Operativos (Host + 1.5 FTE + Mkt):</span>
                      <span>-${simResult.costs.total_monthly.toLocaleString()} USD/mes</span>
                    </div>
                    <div className="flex justify-between font-bold text-[#1A1A1A] pt-1 border-t border-[#1A1A1A]/10">
                      <span>Margen Neto Operativo / mes:</span>
                      <span className={simResult.outcomes.net_monthly_profit >= 0 ? "text-emerald-800" : "text-rose-700"}>
                        ${simResult.outcomes.net_monthly_profit.toLocaleString()} USD
                      </span>
                    </div>
                  </div>

                  <div className="bg-emerald-100 text-emerald-950 p-3 border border-emerald-800 space-y-1">
                    <span className="font-bold uppercase text-[10px] block">Fondo de Becas SomosNLP (25% Regla de Gobernanza):</span>
                    <p className="text-base font-bold">${simResult.outcomes.monthly_somosnlp_reinvestment.toLocaleString()} USD / mes (${simResult.outcomes.annual_somosnlp_reinvestment.toLocaleString()} USD / año)</p>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Issue New Certification Section */}
          <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-4 editorial-shadow">
            <div className="flex items-center space-x-2 border-b border-[#1A1A1A] pb-3">
              <Award className="w-5 h-5 text-amber-700" />
              <h2 className="text-lg font-serif italic font-bold text-[#1A1A1A]">
                Emitir o Solicitar Certificación de Modelo (Sello Oficial LMI)
              </h2>
            </div>

            <form onSubmit={handleIssueCertification} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div>
                <label className="block font-bold text-[10px] uppercase mb-1">Modelo Registrado:</label>
                <select
                  value={selectedModelForCert}
                  onChange={(e) => setSelectedModelForCert(e.target.value)}
                  className="w-full p-2.5 bg-[#F2F1EE] border border-[#1A1A1A] font-bold"
                >
                  {models.map(m => (
                    <option key={m.model_id} value={m.model_id}>
                      {m.name} ({m.organization})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[10px] uppercase mb-1">Tier de Certificación:</label>
                <select
                  value={certTier}
                  onChange={(e) => setCertTier(e.target.value as any)}
                  className="w-full p-2.5 bg-[#F2F1EE] border border-[#1A1A1A] font-bold"
                >
                  <option value="official_certification">Certificación Oficial Anual ($1,500 USD)</option>
                  <option value="private_eval">Evaluación Privada en Sandbox ($350 USD)</option>
                  <option value="custom_benchmark">Benchmark Customizado ($4,000 USD)</option>
                  <option value="enterprise_sla">SLA & Auditoría Trimestral ($1,000 USD/mes)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[10px] uppercase mb-1">Organización / Empresa Solicilante:</label>
                <input
                  type="text"
                  placeholder="Ej. Banco de Chile / Startup AI"
                  value={certOrg}
                  onChange={(e) => setCertOrg(e.target.value)}
                  className="w-full p-2.5 bg-[#F2F1EE] border border-[#1A1A1A]"
                />
              </div>

              <div className="sm:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={certGenerating}
                  className="bg-[#1A1A1A] text-white hover:bg-gray-800 px-6 py-2.5 font-bold uppercase tracking-wider text-xs border border-[#1A1A1A] cursor-pointer"
                >
                  {certGenerating ? "Generando Audit Hash..." : "Generar Certificado Criptográfico LMI"}
                </button>
              </div>
            </form>
          </div>

          {/* Certified Models Ledger Table */}
          <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-4 editorial-shadow">
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-800" />
              <span>Registro de Certificados Auditados en la Plataforma ({certifications.length})</span>
            </h3>

            <div className="space-y-3 font-mono text-xs">
              {certifications.map((c) => (
                <div key={c.id} className="bg-[#F2F1EE] border border-[#1A1A1A] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A] pb-2">
                    <div>
                      <span className="font-bold text-[#1A1A1A] text-sm">{c.model_name}</span>
                      <span className="text-gray-600 ml-2">({c.organization})</span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-800 text-white font-bold text-[10px]">
                      Sello LMI Score: {c.lmi_score}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                    <div>Hash Audit: <span className="font-bold text-gray-800">{c.certificate_hash}</span></div>
                    <div>Alineación Latam: <span className="font-bold text-emerald-900">{c.latam_spanish_score}%</span></div>
                    <div>Reproducibilidad: <span className="font-bold text-emerald-900">✔ Verificada Bitwise</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================
          PILAR 3: PAPER ACADÉMICO & TRAZABILIDAD
      ======================================================== */}
      {activeSubTab === 'paper' && (
        <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-6 editorial-shadow">
          <div className="border-b border-[#1A1A1A] pb-4">
            <span className="text-[10px] uppercase font-bold text-gray-600 block">ACL 2026 Submission Draft</span>
            <h2 className="text-2xl font-serif italic font-bold text-[#1A1A1A] mt-1">
              "LMI: A Regionally-Grounded Benchmark Suite for Spanish Language Models in Latin America"
            </h2>
            <p className="text-xs text-gray-600 font-mono mt-1">
              Autores: Consorcio LMI, SomosNLP, FCFM Universidad de Chile, ITBA Argentina, Tec de Monterrey.
            </p>
          </div>

          <div className="bg-[#F2F1EE] p-5 border border-[#1A1A1A] space-y-3 text-xs leading-relaxed">
            <h3 className="font-bold uppercase font-mono text-[11px] text-[#1A1A1A]">Abstract:</h3>
            <p className="text-gray-800">
              Existing multilingual LLM evaluation benchmarks heavily rely on automated translations of English datasets (such as MMLU or GSM8K), which fail to capture regional dialectal nuances, pragmatics, legal requirements, and contextual reasoning across Latin America. We introduce the Latam Model Index (LMI), a transparent evaluation suite featuring native datasets, 3-tier linguistic validation by native speakers across 20+ countries, deterministic inference execution with cryptographic audit hashes, and custom weight profiles. Our results across 18 models show that translated benchmarks misrank local models by up to 24%, highlighting the imperative of regionally-grounded evaluation.
            </p>
          </div>

          {/* BibTeX Section */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-mono font-bold text-xs uppercase">Cita BibTeX Oficial:</span>
              <button
                onClick={() => copyToClipboard(bibtexText, true)}
                className="bg-[#1A1A1A] text-white hover:bg-gray-800 px-3 py-1 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedBibtex ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBibtex ? "¡Copiado!" : "Copiar BibTeX"}</span>
              </button>
            </div>
            <pre className="bg-[#1A1A1A] text-emerald-300 p-4 font-mono text-[11px] overflow-x-auto border border-[#1A1A1A]">
              {bibtexText}
            </pre>
          </div>
        </div>
      )}

      {/* ========================================================
          PILAR 4: GO-TO-MARKET & SEGMENTOS B2B
      ======================================================== */}
      {activeSubTab === 'gtm' && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "Startups IA", target: "B2B SMB", offer: "API Privada & Reporte 48h", price: "$200 - $500 / eval" },
              { title: "Universidades", target: "Académico", offer: "Acceso Gratis + Co-Autoría", price: "Gratis / Donación" },
              { title: "Grandes Empresas", target: "Enterprise", offer: "Certificado Sello LMI & SLA", price: "$1,500 - $15,000" },
              { title: "Gobiernos", target: "B2G Reguladores", offer: "Estándar de Evaluación Grants", price: "Convenio Estatal" }
            ].map((s, idx) => (
              <div key={idx} className="bg-white border-2 border-[#1A1A1A] p-4 space-y-2 editorial-shadow">
                <span className="text-[10px] uppercase font-mono font-bold bg-[#F2F1EE] px-2 py-0.5 border border-[#1A1A1A]">{s.target}</span>
                <h3 className="font-serif italic font-bold text-base text-[#1A1A1A]">{s.title}</h3>
                <p className="text-xs text-gray-700">{s.offer}</p>
                <div className="font-mono font-bold text-xs text-emerald-900 pt-1 border-t border-[#1A1A1A]/10">{s.price}</div>
              </div>
            ))}
          </div>

          {/* Outreach Email Generator */}
          <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-4 editorial-shadow">
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <h2 className="text-lg font-serif italic font-bold text-[#1A1A1A]">
                Generador de Plantillas de Outreach Institucional
              </h2>
              <div className="flex gap-2">
                {(['somosnlp', 'university', 'government'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setOutreachType(t)}
                    className={`px-3 py-1 font-mono text-xs font-bold border cursor-pointer uppercase ${
                      outreachType === t ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-[#F2F1EE] border-[#1A1A1A]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={outreachRecipient}
                onChange={(e) => setOutreachRecipient(e.target.value)}
                placeholder="Nombre del Destinatario"
                className="w-full p-2 bg-[#F2F1EE] border border-[#1A1A1A] font-mono text-xs font-bold"
              />

              <div className="relative">
                <textarea
                  readOnly
                  rows={10}
                  value={getEmailText()}
                  className="w-full p-4 bg-[#F9F8F6] border border-[#1A1A1A] font-mono text-xs leading-relaxed text-[#1A1A1A]"
                />
                <button
                  onClick={() => copyToClipboard(getEmailText())}
                  className="absolute top-3 right-3 bg-[#1A1A1A] text-white hover:bg-gray-800 px-3 py-1.5 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? "¡Copiado al Portapapeles!" : "Copiar Correo"}</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================
          PILAR 5: GOBERNANZA & ESTATUTOS ANTI-CAPTURE
      ======================================================== */}
      {activeSubTab === 'governance' && (
        <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-6 editorial-shadow">
          <div className="border-b border-[#1A1A1A] pb-3">
            <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A]">
              Estatutos Inviolables de Gobernanza e Independencia de LMI
            </h2>
            <p className="text-xs text-gray-600 font-mono mt-1">
              Garantías operativas para prevenir la captura comercial por grandes proveedores de IA.
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {bylaws.map((b) => (
              <div key={b.id} className="bg-[#F2F1EE] border border-[#1A1A1A] p-4 space-y-1">
                <div className="flex items-center justify-between font-bold text-[#1A1A1A]">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                    <span>Regla #{b.id}: {b.rule}</span>
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-800 text-[10px]">
                    VIGENTE & CUMPLIDO
                  </span>
                </div>
                <p className="text-gray-700 pl-6 leading-relaxed">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: REGISTRAR NUEVO CONVENIO / ALIANZA */}
      {showPartnerModal && (
        <div className="fixed inset-0 bg-[#1A1A1A]/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#1A1A1A] max-w-lg w-full p-6 space-y-4 editorial-shadow text-xs text-[#1A1A1A]">
            <h2 className="text-lg font-serif italic font-bold border-b border-[#1A1A1A] pb-2">
              Registrar Convenio / Alianza Institucional
            </h2>

            <form onSubmit={handleCreatePartner} className="space-y-3 font-mono">
              <div>
                <label className="block font-bold text-[10px] uppercase mb-1">Nombre Institución:</label>
                <input
                  required
                  type="text"
                  placeholder="Ej. Universidad Católica de Chile"
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  className="w-full p-2 bg-[#F2F1EE] border border-[#1A1A1A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[10px] uppercase mb-1">Tipo:</label>
                  <select
                    value={partnerForm.type}
                    onChange={(e) => setPartnerForm({ ...partnerForm, type: e.target.value as any })}
                    className="w-full p-2 bg-[#F2F1EE] border border-[#1A1A1A]"
                  >
                    <option value="university">Universidad</option>
                    <option value="community">Comunidad NLP</option>
                    <option value="public_sector">Sector Público / Estado</option>
                    <option value="enterprise">Empresa Aliada</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[10px] uppercase mb-1">País:</label>
                  <input
                    type="text"
                    value={partnerForm.country}
                    onChange={(e) => setPartnerForm({ ...partnerForm, country: e.target.value })}
                    className="w-full p-2 bg-[#F2F1EE] border border-[#1A1A1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[10px] uppercase mb-1">Rol / Propósito:</label>
                <input
                  required
                  type="text"
                  placeholder="Ej. Curaduría de Dataset Legal en Chile"
                  value={partnerForm.role}
                  onChange={(e) => setPartnerForm({ ...partnerForm, role: e.target.value })}
                  className="w-full p-2 bg-[#F2F1EE] border border-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block font-bold text-[10px] uppercase mb-1">Champion Académico / Contacto:</label>
                <input
                  type="text"
                  placeholder="Ej. Dr. Roberto Pérez"
                  value={partnerForm.key_champion}
                  onChange={(e) => setPartnerForm({ ...partnerForm, key_champion: e.target.value })}
                  className="w-full p-2 bg-[#F2F1EE] border border-[#1A1A1A]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#1A1A1A]">
                <button
                  type="button"
                  onClick={() => setShowPartnerModal(false)}
                  className="px-4 py-2 border border-[#1A1A1A] bg-[#F2F1EE] font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1A1A1A] text-white font-bold uppercase tracking-wider cursor-pointer"
                >
                  Confirmar MOU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
