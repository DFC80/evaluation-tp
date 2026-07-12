export type Role = 'ROLE_ADMIN' | 'ROLE_JURY';

export interface User {
  '@id': string;
  id: number;
  email: string;
  roles: Role[];
  nom: string;
  prenom: string;
}

export interface TitreProfessionnel {
  '@id': string;
  id: number;
  code: string;
  intitule: string;
  description?: string | null;
  dureePresentationMinutes?: number | null;
  dureeEntretienTechniqueMinutes?: number | null;
  dureeEntretienFinalMinutes?: number | null;
  actif: boolean;
}

export interface Ccp {
  '@id': string;
  id: number;
  code: string;
  intitule: string;
  titreProfessionnel: string | TitreProfessionnel;
  dureePresentationMinutes?: number | null;
  dureeEntretienTechniqueMinutes?: number | null;
  dureeEntretienFinalMinutes?: number | null;
}

export interface Competence {
  '@id': string;
  id: number;
  intitule: string;
  description?: string | null;
  ccp: string | Ccp;
}

export interface Apprenant {
  '@id': string;
  id: number;
  nom: string;
  prenom: string;
  email?: string | null;
  dateNaissance?: string | null;
}

export type StatutSession = 'PLANIFIEE' | 'EN_COURS' | 'PASSEE' | 'CLOTUREE';

export interface SessionStatutCalcule {
  sessionId: number;
  statut: StatutSession;
}

export interface Lieu {
  '@id': string;
  id: number;
  nom: string;
}

export interface SessionExamen {
  '@id': string;
  id: number;
  titreProfessionnel: string | TitreProfessionnel;
  dateSession: string;
  lieu?: string | Lieu | null;
  statut: StatutSession;
  jurys: (string | User)[];
  apprenants: (string | Apprenant)[];
}

export type ResultatEvaluation = 'ACQUIS' | 'NON_ACQUIS' | 'NON_EVALUE';

export interface Evaluation {
  '@id': string;
  id: number;
  sessionExamen: string | SessionExamen;
  apprenant: string | Apprenant;
  competence: string | Competence;
  evaluateur: string | User;
  resultat: ResultatEvaluation;
  commentaire?: string | null;
  evaluatedAt: string;
}

export interface ValidationCcp {
  '@id': string;
  id: number;
  sessionExamen: string | SessionExamen;
  apprenant: string | Apprenant;
  ccp: string | Ccp;
  evaluateur: string | User;
  resultat: ResultatEvaluation;
  commentaire?: string | null;
  evaluatedAt: string;
}

export interface CcpSelection {
  '@id': string;
  id: number;
  sessionExamen: string | SessionExamen;
  apprenant: string | Apprenant;
  ccp: string | Ccp;
}

export type PhaseEvaluationValue = 'PRESENTATION' | 'ENTRETIEN_TECHNIQUE' | 'ENTRETIEN_FINAL' | 'TERMINEE';

export interface EvaluationPhase {
  '@id': string;
  id: number;
  sessionExamen: string | SessionExamen;
  apprenant: string | Apprenant;
  phase: PhaseEvaluationValue;
  startedAt: string;
  endedAt: string | null;
  dureeInitialeMinutes: number | null;
  dureeRestanteSecondes: number | null;
  pausedAt: string | null;
  dureePauseSecondes: number;
}

export interface DureesPhases {
  sessionId: number;
  apprenantId: number;
  presentation: number | null;
  entretienTechnique: number | null;
  entretienFinal: number | null;
}

export type ResultatTitreValue = 'ACQUISITION_COMPLETE' | 'ACQUISITION_PARTIELLE' | 'ECHEC' | 'EN_ATTENTE';

export interface CcpResultat {
  id: number;
  code: string;
  intitule: string;
  resultat: ResultatEvaluation;
}

export interface TitreResultat {
  sessionId: number;
  apprenantId: number;
  resultat: ResultatTitreValue;
  ccps: CcpResultat[];
}

export interface HydraCollection<T> {
  'member': T[];
  'totalItems': number;
}
