import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  Apprenant,
  Ccp,
  CcpSelection,
  Competence,
  DureesPhases,
  Evaluation,
  EvaluationPhase,
  HydraCollection,
  Lieu,
  PhaseEvaluationValue,
  SessionExamen,
  SessionStatutCalcule,
  TitreProfessionnel,
  TitreResultat,
  User,
  ValidationCcp,
} from './types';

async function fetchCollection<T>(url: string, params?: Record<string, string | number>): Promise<T[]> {
  const { data } = await apiClient.get<HydraCollection<T>>(url, { params });
  return data.member;
}

async function fetchItem<T>(url: string): Promise<T> {
  const { data } = await apiClient.get<T>(url);
  return data;
}

// --- Titres professionnels ---

export function useTitres() {
  return useQuery({ queryKey: ['titres'], queryFn: () => fetchCollection<TitreProfessionnel>('/api/titre_professionnels') });
}

export function useTitre(iri: string | undefined) {
  return useQuery({
    queryKey: ['titre', iri],
    queryFn: () => fetchItem<TitreProfessionnel>(iri as string),
    enabled: !!iri,
  });
}

export function useCreateTitre() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<TitreProfessionnel>) => apiClient.post('/api/titre_professionnels', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['titres'] }),
  });
}

export function useUpdateTitre() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ iri, payload }: { iri: string; payload: Partial<TitreProfessionnel> }) =>
      apiClient.patch(iri, payload, { headers: { 'Content-Type': 'application/merge-patch+json' } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['titres'] }),
  });
}

export function useDeleteTitre() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.delete(iri),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['titres'] }),
  });
}

// --- CCP ---

export function useCcps(titreIri: string | undefined) {
  return useQuery({
    queryKey: ['ccps', titreIri],
    queryFn: () => fetchCollection<Ccp>('/api/ccps', { titreProfessionnel: titreIri as string }),
    enabled: !!titreIri,
  });
}

export function useCreateCcp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      code: string;
      intitule: string;
      titreProfessionnel: string;
      dureePresentationMinutes?: number | null;
      dureeEntretienTechniqueMinutes?: number | null;
    }) => apiClient.post('/api/ccps', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ccps'] }),
  });
}

export function useUpdateCcp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ iri, payload }: { iri: string; payload: Partial<Ccp> }) =>
      apiClient.patch(iri, payload, { headers: { 'Content-Type': 'application/merge-patch+json' } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ccps'] }),
  });
}

export function useDeleteCcp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.delete(iri),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ccps'] }),
  });
}

// --- Compétences ---

export function useCompetences(ccpIri: string | undefined) {
  return useQuery({
    queryKey: ['competences', ccpIri],
    queryFn: () => fetchCollection<Competence>('/api/competences', { ccp: ccpIri as string }),
    enabled: !!ccpIri,
  });
}

export function useCreateCompetence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { intitule: string; description?: string; ccp: string }) =>
      apiClient.post('/api/competences', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['competences'] }),
  });
}

export function useUpdateCompetence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ iri, payload }: { iri: string; payload: Partial<Competence> }) =>
      apiClient.patch(iri, payload, { headers: { 'Content-Type': 'application/merge-patch+json' } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['competences'] }),
  });
}

export function useDeleteCompetence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.delete(iri),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['competences'] }),
  });
}

// --- Apprenants ---

export function useApprenants() {
  return useQuery({ queryKey: ['apprenants'], queryFn: () => fetchCollection<Apprenant>('/api/apprenants') });
}

export function useCreateApprenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Apprenant>) => apiClient.post('/api/apprenants', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['apprenants'] }),
  });
}

export function useUpdateApprenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ iri, payload }: { iri: string; payload: Partial<Apprenant> }) =>
      apiClient.patch(iri, payload, { headers: { 'Content-Type': 'application/merge-patch+json' } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['apprenants'] }),
  });
}

export function useDeleteApprenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.delete(iri),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['apprenants'] }),
  });
}

// --- Utilisateurs (jurys/admins) ---

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: () => fetchCollection<User>('/api/users') });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { email: string; plainPassword: string; roles: string[]; nom: string; prenom: string }) =>
      apiClient.post('/api/users', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.delete(iri),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}

// --- Lieux (table de référence utilisée par le formulaire de session) ---

export function useLieux() {
  return useQuery({ queryKey: ['lieux'], queryFn: () => fetchCollection<Lieu>('/api/lieus') });
}

export function useCreateLieu() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (nom: string) => apiClient.post<Lieu>('/api/lieus', { nom }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lieux'] }),
  });
}

// --- Sessions d'examen ---

export function useSessions() {
  return useQuery({ queryKey: ['sessions'], queryFn: () => fetchCollection<SessionExamen>('/api/session_examens') });
}

export function useSession(iri: string | undefined) {
  return useQuery({
    queryKey: ['session', iri],
    queryFn: () => fetchItem<SessionExamen>(iri as string),
    enabled: !!iri,
  });
}

export function useCreateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      titreProfessionnel: string;
      dateSession: string;
      lieu?: string;
      statut: string;
      jurys: string[];
      apprenants: string[];
    }) => apiClient.post('/api/session_examens', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });
}

export function useUpdateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ iri, payload }: { iri: string; payload: Partial<SessionExamen> }) =>
      apiClient.patch(iri, payload, { headers: { 'Content-Type': 'application/merge-patch+json' } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });
}

export function useDeleteSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.delete(iri),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });
}

// Statut d'affichage calculé automatiquement à partir de la date et de l'avancement de la
// session (voir backend SessionStatutCalculator) — distinct du champ `statut` saisi manuellement.
export function useSessionStatutCalcule(sessionId: number | undefined) {
  return useQuery({
    queryKey: ['session_statut_calcule', sessionId],
    queryFn: () => fetchItem<SessionStatutCalcule>(`/api/session_examens/${sessionId}/statut-calcule`),
    enabled: !!sessionId,
  });
}

/** Sessions du jury connecté avec leur statut calculé, pour filtrer par exemple les sessions clôturées. */
export function useSessionsWithStatutCalcule() {
  const sessionsQuery = useSessions();
  const sessions = sessionsQuery.data ?? [];

  const statutQueries = useQueries({
    queries: sessions.map((session) => ({
      queryKey: ['session_statut_calcule', session.id],
      queryFn: () => fetchItem<SessionStatutCalcule>(`/api/session_examens/${session.id}/statut-calcule`),
      enabled: !!session.id,
    })),
  });

  const isLoading = sessionsQuery.isLoading || statutQueries.some((q) => q.isLoading);
  const items = sessions.map((session, index) => ({
    session,
    statut: statutQueries[index]?.data?.statut ?? session.statut,
  }));

  return { items, isLoading };
}

// --- Évaluations ---

export function useEvaluations(sessionIri: string | undefined, apprenantIri: string | undefined) {
  return useQuery({
    queryKey: ['evaluations', sessionIri, apprenantIri],
    queryFn: () =>
      fetchCollection<Evaluation>('/api/evaluations', {
        sessionExamen: sessionIri as string,
        apprenant: apprenantIri as string,
      }),
    enabled: !!sessionIri && !!apprenantIri,
  });
}

export function useCreateEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { sessionExamen: string; apprenant: string; competence: string; resultat: string; commentaire?: string }) =>
      apiClient.post('/api/evaluations', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evaluations'] }),
  });
}

export function useUpdateEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ iri, payload }: { iri: string; payload: { resultat?: string; commentaire?: string } }) =>
      apiClient.patch(iri, payload, { headers: { 'Content-Type': 'application/merge-patch+json' } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evaluations'] }),
  });
}

// --- Validations manuelles de CCP (saisies par le jury, jamais calculées) ---

export function useValidationsCcp(sessionIri: string | undefined, apprenantIri: string | undefined) {
  return useQuery({
    queryKey: ['validations_ccp', sessionIri, apprenantIri],
    queryFn: () =>
      fetchCollection<ValidationCcp>('/api/validation_ccps', {
        sessionExamen: sessionIri as string,
        apprenant: apprenantIri as string,
      }),
    enabled: !!sessionIri && !!apprenantIri,
  });
}

export function useCreateValidationCcp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { sessionExamen: string; apprenant: string; ccp: string; resultat: string; commentaire?: string }) =>
      apiClient.post('/api/validation_ccps', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['validations_ccp'] });
      qc.invalidateQueries({ queryKey: ['resultat_titre'] });
    },
  });
}

export function useUpdateValidationCcp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ iri, payload }: { iri: string; payload: { resultat?: string; commentaire?: string } }) =>
      apiClient.patch(iri, payload, { headers: { 'Content-Type': 'application/merge-patch+json' } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['validations_ccp'] });
      qc.invalidateQueries({ queryKey: ['resultat_titre'] });
    },
  });
}

// --- Sélection des CCP à présenter par apprenant (gérée par l'administrateur) ---

export function useCcpSelections(sessionIri: string | undefined, apprenantIri?: string) {
  return useQuery({
    queryKey: ['ccp_selections', sessionIri, apprenantIri],
    queryFn: () => {
      const params: Record<string, string> = { sessionExamen: sessionIri as string };
      if (apprenantIri) {
        params.apprenant = apprenantIri;
      }
      return fetchCollection<CcpSelection>('/api/ccp_selections', params);
    },
    enabled: !!sessionIri,
  });
}

export function useCreateCcpSelection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { sessionExamen: string; apprenant: string; ccp: string }) =>
      apiClient.post('/api/ccp_selections', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ccp_selections'] });
      qc.invalidateQueries({ queryKey: ['resultat_titre'] });
    },
  });
}

export function useDeleteCcpSelection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.delete(iri),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ccp_selections'] });
      qc.invalidateQueries({ queryKey: ['resultat_titre'] });
    },
  });
}

// --- Historique des phases de l'évaluation orale (présentation / entretien technique / entretien final) ---
// Chaque changement de phase crée une nouvelle ligne et clôt la précédente (endedAt) côté serveur,
// en enregistrant le calcul entre sa durée initiale et le temps restant. Partagé entre tous les jurys.

export function useEvaluationPhases(sessionIri: string | undefined, apprenantIri: string | undefined) {
  return useQuery({
    queryKey: ['evaluation_phases', sessionIri, apprenantIri],
    queryFn: () =>
      fetchCollection<EvaluationPhase>('/api/evaluation_phases', {
        sessionExamen: sessionIri as string,
        apprenant: apprenantIri as string,
      }),
    enabled: !!sessionIri && !!apprenantIri,
  });
}

export function useCreateEvaluationPhase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { sessionExamen: string; apprenant: string; phase: PhaseEvaluationValue }) =>
      apiClient.post('/api/evaluation_phases', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evaluation_phases'] }),
  });
}

export function usePauseEvaluationPhase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.post(`${iri}/pause`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evaluation_phases'] }),
  });
}

export function useResumeEvaluationPhase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (iri: string) => apiClient.post(`${iri}/reprendre`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evaluation_phases'] }),
  });
}

// Annule la clôture de l'évaluation (phase "Fin d'évaluation") : supprime cette phase et rouvre
// la précédente. Sans effet si l'évaluation n'est pas clôturée — voir EvaluationReopenController.
export function useReopenEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, apprenantId }: { sessionId: number; apprenantId: number }) =>
      apiClient.post(`/api/session_examens/${sessionId}/apprenants/${apprenantId}/reouvrir-evaluation`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evaluation_phases'] }),
  });
}

// Durées prévues des 3 phases (indépendamment de la phase en cours), calculées à partir du
// titre et des CCP sélectionnés pour l'apprenant — voir backend PhaseDureeResolver.
export function useDureesPhases(sessionId: number | undefined, apprenantId: number | undefined) {
  return useQuery({
    queryKey: ['durees_phases', sessionId, apprenantId],
    queryFn: () => fetchItem<DureesPhases>(`/api/session_examens/${sessionId}/apprenants/${apprenantId}/durees-phases`),
    enabled: !!sessionId && !!apprenantId,
  });
}

// --- Résultat global du titre (calculé automatiquement à partir des résultats de CCP) ---

export function useResultatTitre(sessionId: number | undefined, apprenantId: number | undefined) {
  return useQuery({
    queryKey: ['resultat_titre', sessionId, apprenantId],
    queryFn: () => fetchItem<TitreResultat>(`/api/session_examens/${sessionId}/apprenants/${apprenantId}/resultat-titre`),
    enabled: !!sessionId && !!apprenantId,
  });
}

// --- Export PDF du procès-verbal d'évaluation ---

export function useDownloadEvaluationPdf() {
  return useMutation({
    mutationFn: async ({ sessionId, apprenantId }: { sessionId: number; apprenantId: number }) => {
      const response = await apiClient.get(`/api/session_examens/${sessionId}/apprenants/${apprenantId}/export-pdf`, {
        responseType: 'blob',
      });
      const disposition = response.headers['content-disposition'] as string | undefined;
      const filename = disposition?.match(/filename="(.+)"/)?.[1] ?? 'evaluation.pdf';
      const blob = new Blob([response.data], { type: 'application/pdf' });

      // Chrome/Edge : ouvre une vraie boîte « Enregistrer sous », qui retient ensuite le
      // dernier dossier choisi pour ce site (utile pour cibler un dossier type Drive local).
      const showSaveFilePicker = (window as unknown as { showSaveFilePicker?: (options: unknown) => Promise<FileSystemFileHandleLike> })
        .showSaveFilePicker;
      if (showSaveFilePicker) {
        try {
          const handle = await showSaveFilePicker({
            suggestedName: filename,
            types: [{ description: 'Document PDF', accept: { 'application/pdf': ['.pdf'] } }],
          });
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') {
            return;
          }
          throw error;
        }
      }

      // Firefox et autres navigateurs sans File System Access API : téléchargement classique.
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    },
  });
}

interface FileSystemFileHandleLike {
  createWritable(): Promise<{ write(data: Blob): Promise<void>; close(): Promise<void> }>;
}
