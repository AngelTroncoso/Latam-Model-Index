import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
  orderBy
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ModelCard,
  UserProfile,
  EvalRun,
  ArenaBattle,
  FineTuneExperiment,
  InstitutionalPartner,
  LMICertificationRecord
} from '../types';

const MAX_ARTIFACT_BYTES = 25 * 1024 * 1024; // 25 MB limit to protect $0 Spark Storage quota
const ALLOWED_ARTIFACT_EXT = /\.(json|jsonl|md|txt|yaml|yml|safetensors|bin|gguf)$/i;

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
}

// ================= FIREBASE STORAGE ARTIFACT SERVICE ($0 GUARDED) =================

export async function uploadModelArtifactToStorage(modelId: string, file: File): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Debes iniciar sesión con Firebase Auth para subir artefactos.');
  }
  if (file.size > MAX_ARTIFACT_BYTES) {
    throw new Error('El archivo supera el límite gratuito de 25 MB. Para pesos completos, usa Hugging Face URI + SHA256.');
  }
  if (!ALLOWED_ARTIFACT_EXT.test(file.name)) {
    throw new Error('Extensión no permitida. Usa .json, .jsonl, .md, .yaml, .safetensors, .bin o .gguf.');
  }

  const safeModelId = sanitizeDocId(modelId);
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 128);
  const fileRef = ref(storage, `artifacts/${uid}/${safeModelId}/${safeFileName}`);
  await uploadBytes(fileRef, file, { contentType: file.type || 'application/octet-stream' });
  return await getDownloadURL(fileRef);
}

// ================= USER PROFILE FIRESTORE SERVICES =================

export async function saveUserProfileToFirestore(profile: UserProfile): Promise<void> {
  const uid = auth.currentUser?.uid || profile.id;
  const path = `users/${uid}`;
  const sanitized: UserProfile = {
    id: sanitizeDocId(uid),
    email: (profile.email || '').slice(0, 128),
    name: (profile.name || 'Usuario Latam').slice(0, 100),
    organization: (profile.organization || 'Comunidad Latam AI').slice(0, 100),
    country: (profile.country || 'Chile').slice(0, 50),
    created_at: (profile.created_at || new Date().toISOString()).slice(0, 64)
  };
  try {
    await setDoc(doc(db, 'users', sanitized.id), sanitized, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfileFromFirestore(userId: string): Promise<UserProfile | null> {
  const safeId = sanitizeDocId(userId);
  const path = `users/${safeId}`;
  try {
    const snap = await getDoc(doc(db, 'users', safeId));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// ================= MODEL CARD FIRESTORE SERVICES =================

export async function getModelsFromFirestore(): Promise<ModelCard[]> {
  const path = 'models';
  try {
    const q = query(collection(db, path), limit(100));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(d => d.data() as ModelCard);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveModelToFirestore(model: ModelCard): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(model.model_id);
  const path = `models/${safeId}`;
  const payload: ModelCard = {
    ...model,
    model_id: safeId,
    name: (model.name || '').slice(0, 100),
    base_model: (model.base_model || '').slice(0, 100),
    license: (model.license || '').slice(0, 50),
    description: (model.description || '').slice(0, 2000),
    owner_uid: uid,
    owner_email: auth.currentUser?.email?.toLowerCase() || model.owner_email,
    tags: (model.tags || []).slice(0, 12)
  };
  try {
    await setDoc(doc(db, 'models', safeId), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateModelInFirestore(model: ModelCard): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(model.model_id);
  const path = `models/${safeId}`;
  const payload = {
    name: (model.name || '').slice(0, 100),
    version: (model.version || '1.0.0').slice(0, 20),
    base_model: (model.base_model || '').slice(0, 100),
    training_method: model.training_method,
    artifact_type: model.artifact_type,
    artifact_uri: (model.artifact_uri || '').slice(0, 300),
    country: (model.country || 'Chile').slice(0, 50),
    submitter_category: model.submitter_category,
    organization: (model.organization || '').slice(0, 100),
    organization_name: (model.organization_name || model.organization || '').slice(0, 100),
    license: (model.license || '').slice(0, 50),
    parameters_count: (model.parameters_count || '8B').slice(0, 20),
    context_length: Number(model.context_length) || 128000,
    description: (model.description || '').slice(0, 2000),
    weights_uri: (model.weights_uri || '').slice(0, 300),
    ...(model.storage_artifact_url ? { storage_artifact_url: model.storage_artifact_url.slice(0, 500) } : {}),
    model_card_url: (model.model_card_url || '').slice(0, 300),
    checksum_sha256: (model.checksum_sha256 || '').slice(0, 128),
    sha256_verified_by_server: Boolean(model.sha256_verified_by_server),
    tags: (model.tags || []).slice(0, 12)
  };
  try {
    await updateDoc(doc(db, 'models', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteModelFromFirestore(modelId: string): Promise<void> {
  const safeId = sanitizeDocId(modelId);
  const path = `models/${safeId}`;
  try {
    await deleteDoc(doc(db, 'models', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ================= EVAL RUNS FIRESTORE SERVICES =================

export async function getEvalRunsFromFirestore(): Promise<EvalRun[]> {
  const path = 'eval_runs';
  try {
    const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data() as EvalRun);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveEvalRunToFirestore(run: EvalRun): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(run.id);
  const path = `eval_runs/${safeId}`;
  const compactRun: EvalRun = {
    ...run,
    id: safeId,
    owner_uid: uid,
    traces: (run.traces || []).slice(0, 25)
  };
  try {
    await setDoc(doc(db, 'eval_runs', safeId), compactRun);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ================= ARENA BATTLES FIRESTORE SERVICES =================

export async function getArenaBattlesFromFirestore(): Promise<ArenaBattle[]> {
  const path = 'arena_battles';
  try {
    const q = query(collection(db, path), orderBy('created_at', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data() as ArenaBattle);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveArenaBattleToFirestore(battle: ArenaBattle): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(battle.id);
  const path = `arena_battles/${safeId}`;
  const payload: ArenaBattle = {
    ...battle,
    id: safeId,
    prompt_text: (battle.prompt_text || '').slice(0, 2000),
    voter_uid: uid
  };
  try {
    await setDoc(doc(db, 'arena_battles', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateArenaBattleVoteInFirestore(
  battleId: string,
  winnerId: 'model_a' | 'model_b' | 'tie' | 'both_bad',
  flaggedFraud?: boolean,
  fraudReason?: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(battleId);
  const path = `arena_battles/${safeId}`;
  try {
    await updateDoc(doc(db, 'arena_battles', safeId), {
      winner_id: winnerId,
      is_blind: false,
      ...(flaggedFraud !== undefined ? { flagged_fraud: flaggedFraud } : {}),
      ...(fraudReason ? { fraud_reason: fraudReason } : {})
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ================= EXPERIMENTS FIRESTORE SERVICES =================

export async function getExperimentsFromFirestore(): Promise<FineTuneExperiment[]> {
  const path = 'experiments';
  try {
    const q = query(collection(db, path), orderBy('created_at', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data() as FineTuneExperiment);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveExperimentToFirestore(exp: FineTuneExperiment): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(exp.id);
  const path = `experiments/${safeId}`;
  try {
    await setDoc(doc(db, 'experiments', safeId), {
      ...exp,
      id: safeId,
      name: (exp.name || '').slice(0, 120),
      base_model: (exp.base_model || '').slice(0, 120),
      target_modules: (exp.target_modules || []).slice(0, 16),
      owner_uid: uid
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateExperimentStatusInFirestore(
  expId: string,
  status: FineTuneExperiment['status'],
  linkedModelId?: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(expId);
  const path = `experiments/${safeId}`;
  try {
    await updateDoc(doc(db, 'experiments', safeId), {
      status,
      ...(linkedModelId ? { linked_model_id: linkedModelId } : {})
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ================= INSTITUTIONAL & CERTIFICATIONS FIRESTORE SERVICES =================

export async function getPartnersFromFirestore(): Promise<InstitutionalPartner[]> {
  const path = 'institutional_partners';
  try {
    const q = query(collection(db, path), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data() as InstitutionalPartner);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function savePartnerToFirestore(partner: InstitutionalPartner): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(partner.id);
  const path = `institutional_partners/${safeId}`;
  try {
    await setDoc(doc(db, 'institutional_partners', safeId), {
      ...partner,
      id: safeId,
      name: (partner.name || '').slice(0, 150),
      country: (partner.country || '').slice(0, 60),
      role: (partner.role || '').slice(0, 250),
      owner_uid: uid
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getCertificationsFromFirestore(): Promise<LMICertificationRecord[]> {
  const path = 'certifications';
  try {
    const q = query(collection(db, path), orderBy('issued_at', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data() as LMICertificationRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function saveCertificationToFirestore(cert: LMICertificationRecord): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const safeId = sanitizeDocId(cert.id);
  const path = `certifications/${safeId}`;
  try {
    await setDoc(doc(db, 'certifications', safeId), {
      ...cert,
      id: safeId,
      model_name: (cert.model_name || '').slice(0, 120),
      owner_uid: uid
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
