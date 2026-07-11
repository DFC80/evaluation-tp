import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type {
  Apprenant,
  Ccp,
  Competence,
  Evaluation,
  HydraCollection,
  SessionExamen,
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

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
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
