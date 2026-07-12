import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Collapse,
  Group,
  SegmentedControl,
  Skeleton,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDownload, IconFileOff, IconInfoCircle, IconPlayerPause, IconPlayerPlay, IconUserOff } from '@tabler/icons-react';
import {
  useApprenants,
  useCcps,
  useCcpSelections,
  useCompetences,
  useCreateEvaluation,
  useCreateEvaluationPhase,
  useCreateValidationCcp,
  useDownloadEvaluationPdf,
  useDureesPhases,
  useEvaluationPhases,
  useEvaluations,
  usePauseEvaluationPhase,
  useReopenEvaluation,
  useResultatTitre,
  useResumeEvaluationPhase,
  useSession,
  useUpdateEvaluation,
  useUpdateValidationCcp,
  useValidationsCcp,
} from '../../api/hooks';
import type {
  Ccp,
  Evaluation,
  EvaluationPhase,
  PhaseEvaluationValue,
  ResultatEvaluation,
  ResultatTitreValue,
  TitreProfessionnel,
  ValidationCcp,
} from '../../api/types';

const RESULTAT_OPTIONS: { value: ResultatEvaluation; label: string }[] = [
  { value: 'NON_EVALUE', label: 'Non évalué' },
  { value: 'ACQUIS', label: 'Acquis' },
  { value: 'NON_ACQUIS', label: 'Non acquis' },
];

const RESULTAT_TITRE_LABELS: Record<ResultatTitreValue, string> = {
  ACQUISITION_COMPLETE: 'Acquisition complète',
  ACQUISITION_PARTIELLE: 'Acquisition partielle',
  ECHEC: 'Échec',
  EN_ATTENTE: 'En attente des résultats de CCP',
};

const RESULTAT_TITRE_COLORS: Record<ResultatTitreValue, string> = {
  ACQUISITION_COMPLETE: 'green',
  ACQUISITION_PARTIELLE: 'yellow',
  ECHEC: 'red',
  EN_ATTENTE: 'gray',
};

const CCP_RESULTAT_BG: Partial<Record<ResultatEvaluation, string>> = {
  ACQUIS: 'var(--mantine-color-green-1)',
  NON_ACQUIS: 'var(--mantine-color-red-1)',
};

const PHASE_OPTIONS: { value: PhaseEvaluationValue; label: string }[] = [
  { value: 'PRESENTATION', label: 'Présentation' },
  { value: 'ENTRETIEN_TECHNIQUE', label: 'Entretien technique' },
  { value: 'ENTRETIEN_FINAL', label: 'Entretien final' },
  { value: 'TERMINEE', label: 'Fin d’évaluation' },
];

function formatMinutesSeconds(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? '-' : '';
  const abs = Math.abs(totalSeconds);
  const minutes = Math.floor(abs / 60);
  const seconds = abs % 60;
  return `${sign}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatPhaseHistoryEntry(entry: EvaluationPhase): string {
  const label = PHASE_OPTIONS.find((o) => o.value === entry.phase)?.label ?? entry.phase;
  if ('TERMINEE' === entry.phase) {
    return label;
  }
  if (entry.dureeInitialeMinutes == null) {
    return `${label} — durée non configurée`;
  }
  if (entry.dureeRestanteSecondes == null) {
    return `${label} (${entry.dureeInitialeMinutes} min)`;
  }
  const overtime = entry.dureeRestanteSecondes < 0;
  const formatted = formatMinutesSeconds(Math.abs(entry.dureeRestanteSecondes));
  return overtime
    ? `${label} (${entry.dureeInitialeMinutes} min) — dépassement de ${formatted}`
    : `${label} (${entry.dureeInitialeMinutes} min) — ${formatted} restantes`;
}

const ABSENCE_COMMENTAIRE = "Pas d'évaluation pour cause d'absence";
const DOCUMENTS_NON_CONFORMES_COMMENTAIRE = "Pas d'évaluation pour cause de documents non conformes";

const PHASE_DUREE_LABELS: { key: 'presentation' | 'entretienTechnique' | 'entretienFinal'; label: string }[] = [
  { key: 'presentation', label: 'Présentation' },
  { key: 'entretienTechnique', label: 'Entretien technique' },
  { key: 'entretienFinal', label: 'Entretien final' },
];

function PhaseSelector({
  sessionIri,
  apprenantIri,
  sessionId,
  apprenantId,
}: {
  sessionIri: string;
  apprenantIri: string;
  sessionId: number | undefined;
  apprenantId: number | undefined;
}) {
  const { data: phases } = useEvaluationPhases(sessionIri, apprenantIri);
  const { data: dureesPhases } = useDureesPhases(sessionId, apprenantId);
  const createPhase = useCreateEvaluationPhase();
  const pausePhase = usePauseEvaluationPhase();
  const resumePhase = useResumeEvaluationPhase();
  const [now, setNow] = useState(() => Date.now());

  // L'API omet les champs null (endedAt absent, pas `null`) pour la phase en cours.
  const currentPhase = phases?.find((p) => p.endedAt == null);
  const history = useMemo(
    () =>
      (phases ?? [])
        .filter((p) => p.endedAt != null)
        .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()),
    [phases],
  );

  const isTerminee = currentPhase?.phase === 'TERMINEE';
  const isPaused = currentPhase?.pausedAt != null;

  // Tourne même pendant la pause : le calcul ci-dessous fige naturellement l'affichage
  // (le temps écoulé pendant la pause en cours est soustrait à chaque tick).
  useEffect(() => {
    if (!currentPhase || isTerminee) return undefined;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [currentPhase, isTerminee]);

  // Chaque changement de phase est une simple création : le serveur clôt automatiquement
  // la phase précédente (endedAt, durée restante calculée) — pas de mise à jour en place.
  async function handleChange(phase: PhaseEvaluationValue) {
    try {
      await createPhase.mutateAsync({ sessionExamen: sessionIri, apprenant: apprenantIri, phase });
    } catch {
      notifications.show({ message: 'Erreur lors du changement de phase.', color: 'red' });
    }
  }

  async function handleTogglePause() {
    if (!currentPhase) return;
    try {
      if (isPaused) {
        await resumePhase.mutateAsync(currentPhase['@id']);
      } else {
        await pausePhase.mutateAsync(currentPhase['@id']);
      }
    } catch {
      notifications.show({ message: 'Erreur lors de la mise en pause du chronomètre.', color: 'red' });
    }
  }

  let timerLabel: string | null = null;
  let isOvertime = false;
  let dureeNonConfiguree = false;
  if (currentPhase && !isTerminee) {
    const pauseEnCoursSecondes = currentPhase.pausedAt != null ? Math.floor((now - new Date(currentPhase.pausedAt).getTime()) / 1000) : 0;
    const elapsedSeconds =
      Math.floor((now - new Date(currentPhase.startedAt).getTime()) / 1000) - currentPhase.dureePauseSecondes - pauseEnCoursSecondes;
    // Durée déjà résolue côté serveur au démarrage de la phase (titre entier ou somme des CCP
    // sélectionnés — voir EvaluationPhaseProcessor), pas recalculée ici.
    const dureeMinutes = currentPhase.dureeInitialeMinutes;
    if (dureeMinutes != null) {
      const remaining = dureeMinutes * 60 - elapsedSeconds;
      isOvertime = remaining < 0;
      timerLabel = formatMinutesSeconds(remaining);
    } else {
      dureeNonConfiguree = true;
      timerLabel = formatMinutesSeconds(elapsedSeconds);
    }
  }

  return (
    <Card withBorder padding="sm">
      <Stack gap="xs" align="center">
        <Text size="sm" fw={600}>
          Phase en cours
        </Text>
        {dureesPhases && (
          <Group gap="md" justify="center">
            {PHASE_DUREE_LABELS.map(({ key, label }) => (
              <Text key={key} size="xs" c="dimmed">
                {label} : {dureesPhases[key] != null ? `${dureesPhases[key]} min` : '—'}
              </Text>
            ))}
          </Group>
        )}
        <SegmentedControl
          size="xs"
          value={currentPhase?.phase ?? ''}
          onChange={(v) => handleChange(v as PhaseEvaluationValue)}
          data={PHASE_OPTIONS}
          disabled={createPhase.isPending}
        />
        {isTerminee && (
          <Badge size="lg" color="teal">
            Évaluation terminée
          </Badge>
        )}
        {timerLabel && (
          <Group gap="xs" align="center">
            <Text
              size="xl"
              fw={700}
              c={isPaused ? 'dimmed' : isOvertime ? 'red' : undefined}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {timerLabel}
              {isOvertime && ' de dépassement'}
            </Text>
            <Button
              size="xs"
              variant="light"
              color={isPaused ? 'green' : 'orange'}
              leftSection={isPaused ? <IconPlayerPlay size={14} /> : <IconPlayerPause size={14} />}
              onClick={handleTogglePause}
              loading={pausePhase.isPending || resumePhase.isPending}
            >
              {isPaused ? 'Reprendre' : 'Pause'}
            </Button>
          </Group>
        )}
        {isPaused && (
          <Text size="xs" c="orange">
            Chronomètre en pause
          </Text>
        )}
        {dureeNonConfiguree && (
          <Text size="xs" c="dimmed">
            Durée non configurée pour cette phase — temps écoulé affiché.
          </Text>
        )}
        {history.length > 0 && (
          <Stack gap={2} w="100%" mt="xs">
            <Text size="xs" fw={600} c="dimmed">
              Historique
            </Text>
            {history.map((entry) => (
              <Text key={entry.id} size="xs" c="dimmed">
                {formatPhaseHistoryEntry(entry)}
              </Text>
            ))}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}

function CompetenceRow({
  competenceIri,
  competenceId,
  intitule,
  description,
  existing,
  sessionIri,
  apprenantIri,
}: {
  competenceIri: string;
  competenceId: number;
  intitule: string;
  description?: string | null;
  existing: Evaluation | undefined;
  sessionIri: string;
  apprenantIri: string;
}) {
  const createEvaluation = useCreateEvaluation();
  const updateEvaluation = useUpdateEvaluation();
  const [resultat, setResultat] = useState<ResultatEvaluation>(existing?.resultat ?? 'NON_EVALUE');
  const [commentaire, setCommentaire] = useState(existing?.commentaire ?? '');
  const [descriptionOpened, setDescriptionOpened] = useState(false);

  const isSaving = createEvaluation.isPending || updateEvaluation.isPending;

  async function handleSave() {
    try {
      if (existing) {
        await updateEvaluation.mutateAsync({ iri: existing['@id'], payload: { resultat, commentaire } });
      } else {
        await createEvaluation.mutateAsync({
          sessionExamen: sessionIri,
          apprenant: apprenantIri,
          competence: competenceIri,
          resultat,
          commentaire,
        });
      }
      notifications.show({ message: 'Évaluation enregistrée.', color: 'green' });
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    }
  }

  return (
    <Card withBorder padding="sm" key={competenceId}>
      <Stack gap="xs">
        <Group gap={4} wrap="nowrap">
          <Text size="sm" fw={500}>
            {intitule}
          </Text>
          {description && (
            <ActionIcon
              size="sm"
              variant="subtle"
              onClick={() => setDescriptionOpened((o) => !o)}
              aria-label="Voir la description de la compétence"
            >
              <IconInfoCircle size={16} />
            </ActionIcon>
          )}
        </Group>
        {description && (
          <Collapse expanded={descriptionOpened}>
            <Text size="xs" c="dimmed">
              {description}
            </Text>
          </Collapse>
        )}
        <SegmentedControl
          size="xs"
          value={resultat}
          onChange={(v) => setResultat(v as ResultatEvaluation)}
          data={RESULTAT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        />
        <Textarea
          placeholder="Commentaire (optionnel)"
          size="xs"
          autosize
          minRows={1}
          value={commentaire}
          onChange={(e) => setCommentaire(e.currentTarget.value)}
        />
        <Group justify="flex-end">
          <Button size="xs" onClick={handleSave} loading={isSaving}>
            Enregistrer
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}

/**
 * Décision du jury sur l'acquisition du CCP : toujours une saisie manuelle,
 * jamais déduite des évaluations de compétences.
 */
function CcpValidationControl({
  ccpIri,
  existing,
  sessionIri,
  apprenantIri,
}: {
  ccpIri: string;
  existing: ValidationCcp | undefined;
  sessionIri: string;
  apprenantIri: string;
}) {
  const createValidation = useCreateValidationCcp();
  const updateValidation = useUpdateValidationCcp();
  const [resultat, setResultat] = useState<ResultatEvaluation>(existing?.resultat ?? 'NON_EVALUE');
  const [commentaire, setCommentaire] = useState(existing?.commentaire ?? '');

  const isSaving = createValidation.isPending || updateValidation.isPending;

  async function handleSave() {
    try {
      if (existing) {
        await updateValidation.mutateAsync({ iri: existing['@id'], payload: { resultat, commentaire } });
      } else {
        await createValidation.mutateAsync({
          sessionExamen: sessionIri,
          apprenant: apprenantIri,
          ccp: ccpIri,
          resultat,
          commentaire,
        });
      }
      notifications.show({ message: 'Résultat du CCP enregistré.', color: 'green' });
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    }
  }

  return (
    <Card withBorder padding="sm" bg="var(--mantine-color-gray-0)">
      <Stack gap="xs">
        <Text size="sm" fw={600}>
          Résultat du CCP (décision du jury)
        </Text>
        <SegmentedControl
          size="xs"
          value={resultat}
          onChange={(v) => setResultat(v as ResultatEvaluation)}
          data={RESULTAT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        />
        <Textarea
          placeholder="Commentaire (optionnel)"
          size="xs"
          autosize
          minRows={1}
          value={commentaire}
          onChange={(e) => setCommentaire(e.currentTarget.value)}
        />
        <Group justify="flex-end">
          <Button size="xs" onClick={handleSave} loading={isSaving}>
            Enregistrer
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}

function CcpSection({
  ccp,
  validation,
  evaluationsByCompetence,
  sessionIri,
  apprenantIri,
}: {
  ccp: Ccp;
  validation: ValidationCcp | undefined;
  evaluationsByCompetence: Map<string, Evaluation>;
  sessionIri: string;
  apprenantIri: string;
}) {
  const { data: competences, isLoading } = useCompetences(ccp['@id']);

  return (
    <Stack gap="sm">
      <Box bg={validation ? CCP_RESULTAT_BG[validation.resultat] : undefined} px="sm" py="xs" style={{ borderRadius: 'var(--mantine-radius-sm)' }}>
        <Title order={4}>
          {ccp.code} — {ccp.intitule}
        </Title>
      </Box>
      {isLoading && <Skeleton height={80} />}
      <Stack gap="sm">
        {competences?.map((competence) => (
          <CompetenceRow
            key={competence.id}
            competenceIri={competence['@id']}
            competenceId={competence.id}
            intitule={competence.intitule}
            description={competence.description}
            existing={evaluationsByCompetence.get(competence['@id'])}
            sessionIri={sessionIri}
            apprenantIri={apprenantIri}
          />
        ))}
      </Stack>
      <CcpValidationControl
        key={validation?.evaluatedAt ?? 'new'}
        ccpIri={ccp['@id']}
        existing={validation}
        sessionIri={sessionIri}
        apprenantIri={apprenantIri}
      />
    </Stack>
  );
}

export function EvaluationGridPage() {
  const { id, apprenantId } = useParams<{ id: string; apprenantId: string }>();
  // Must include the /api prefix: API Platform requires full IRIs to resolve relations in request bodies.
  const sessionIri = `/api/session_examens/${id}`;
  const apprenantIri = `/api/apprenants/${apprenantId}`;

  const { data: session } = useSession(sessionIri);
  const { data: apprenants } = useApprenants();
  const apprenant = apprenants?.find((a) => String(a.id) === apprenantId);

  const titreIri = session
    ? typeof session.titreProfessionnel === 'string'
      ? session.titreProfessionnel
      : (session.titreProfessionnel as TitreProfessionnel)['@id']
    : undefined;

  const { data: ccps } = useCcps(titreIri);
  const { data: ccpSelections } = useCcpSelections(sessionIri, apprenantIri);
  const { data: evaluations } = useEvaluations(sessionIri, apprenantIri);
  const { data: validationsCcp } = useValidationsCcp(sessionIri, apprenantIri);
  const { data: resultatTitre } = useResultatTitre(id ? Number(id) : undefined, apprenantId ? Number(apprenantId) : undefined);
  const { data: phases } = useEvaluationPhases(sessionIri, apprenantIri);
  const downloadPdf = useDownloadEvaluationPdf();
  const createValidation = useCreateValidationCcp();
  const updateValidation = useUpdateValidationCcp();
  const createPhase = useCreateEvaluationPhase();
  const reopenEvaluation = useReopenEvaluation();
  const [pendingNonEvaluationReason, setPendingNonEvaluationReason] = useState<string | null>(null);

  // L'API omet endedAt (au lieu de le renvoyer à `null`) pour la phase en cours.
  const currentPhase = phases?.find((p) => p.endedAt == null);

  async function handleDownloadPdf() {
    if (!id || !apprenantId) return;
    try {
      await downloadPdf.mutateAsync({ sessionId: Number(id), apprenantId: Number(apprenantId) });
    } catch {
      notifications.show({ message: "Erreur lors de la génération du PDF.", color: 'red' });
    }
  }

  // Utilisé par les boutons "Absence" et "Documents non conformes", chacun mutuellement
  // exclusif et à bascule : un premier clic force tous les CCP applicables en "Non acquis"
  // avec le motif donné (ce qui fait mécaniquement échouer le titre, voir
  // ResultatTitreCalculator) et clôt l'évaluation en activant "Fin d'évaluation". Un second
  // clic sur le bouton actif (rouge) annule et remet les CCP à "Non évalué".
  async function handleToggleNonEvaluation(
    commentaire: string,
    isApplied: boolean,
    confirmApplyLabel: string,
    confirmRevertLabel: string,
    successApplyMessage: string,
    successRevertMessage: string,
  ) {
    if (!applicableCcps || applicableCcps.length === 0) return;
    if (!confirm(isApplied ? confirmRevertLabel : confirmApplyLabel)) {
      return;
    }
    setPendingNonEvaluationReason(commentaire);
    try {
      if (isApplied) {
        await Promise.all(
          applicableCcps.map((ccp) => {
            const existing = validationByCcp.get(ccp['@id']);
            if (!existing) return Promise.resolve();
            return updateValidation.mutateAsync({ iri: existing['@id'], payload: { resultat: 'NON_EVALUE', commentaire: '' } });
          }),
        );
        if (id && apprenantId) {
          await reopenEvaluation.mutateAsync({ sessionId: Number(id), apprenantId: Number(apprenantId) });
        }
        notifications.show({ message: successRevertMessage, color: 'gray' });
      } else {
        await Promise.all(
          applicableCcps.map((ccp) => {
            const existing = validationByCcp.get(ccp['@id']);
            const payload = { resultat: 'NON_ACQUIS', commentaire };
            return existing
              ? updateValidation.mutateAsync({ iri: existing['@id'], payload })
              : createValidation.mutateAsync({ sessionExamen: sessionIri, apprenant: apprenantIri, ccp: ccp['@id'], ...payload });
          }),
        );
        if (currentPhase?.phase !== 'TERMINEE') {
          await createPhase.mutateAsync({ sessionExamen: sessionIri, apprenant: apprenantIri, phase: 'TERMINEE' });
        }
        notifications.show({ message: successApplyMessage, color: 'orange' });
      }
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    } finally {
      setPendingNonEvaluationReason(null);
    }
  }

  function handleMarkAbsence() {
    return handleToggleNonEvaluation(
      ABSENCE_COMMENTAIRE,
      isAbsenceApplied,
      "Déclarer cet apprenant absent ? Tous les CCP seront marqués « Non acquis » avec la mention « " +
        ABSENCE_COMMENTAIRE +
        ' » et l\'évaluation sera clôturée.',
      "Annuler la déclaration d'absence ? Tous les CCP seront remis à « Non évalué ».",
      "Absence enregistrée : tous les CCP sont non acquis et l'évaluation est clôturée.",
      "Déclaration d'absence annulée : les CCP sont remis à « Non évalué ».",
    );
  }

  function handleMarkDocumentsNonConformes() {
    return handleToggleNonEvaluation(
      DOCUMENTS_NON_CONFORMES_COMMENTAIRE,
      isDocumentsNonConformesApplied,
      'Déclarer les documents de cet apprenant non conformes ? Tous les CCP seront marqués « Non acquis » avec la mention « ' +
        DOCUMENTS_NON_CONFORMES_COMMENTAIRE +
        ' » et l\'évaluation sera clôturée.',
      'Annuler la déclaration de documents non conformes ? Tous les CCP seront remis à « Non évalué ».',
      "Documents non conformes enregistrés : tous les CCP sont non acquis et l'évaluation est clôturée.",
      "Déclaration de documents non conformes annulée : les CCP sont remis à « Non évalué ».",
    );
  }

  const evaluationsByCompetence = useMemo(() => {
    const map = new Map<string, Evaluation>();
    for (const evaluation of evaluations ?? []) {
      const competenceIri = typeof evaluation.competence === 'string' ? evaluation.competence : evaluation.competence['@id'];
      map.set(competenceIri, evaluation);
    }
    return map;
  }, [evaluations]);

  const validationByCcp = useMemo(() => {
    const map = new Map<string, ValidationCcp>();
    for (const validation of validationsCcp ?? []) {
      const ccpIri = typeof validation.ccp === 'string' ? validation.ccp : validation.ccp['@id'];
      map.set(ccpIri, validation);
    }
    return map;
  }, [validationsCcp]);

  // Si l'administrateur a sélectionné des CCP précis pour cet apprenant, on n'affiche que ceux-là.
  // Sans sélection, tous les CCP du titre sont présentés (comportement par défaut).
  const applicableCcps = useMemo(() => {
    if (!ccps) return ccps;
    if (!ccpSelections || ccpSelections.length === 0) return ccps;

    const selectedCcpIris = new Set(
      ccpSelections.map((selection) => (typeof selection.ccp === 'string' ? selection.ccp : selection.ccp['@id'])),
    );
    return ccps.filter((ccp) => selectedCcpIris.has(ccp['@id']));
  }, [ccps, ccpSelections]);

  // Vert tant que le motif n'a pas été appliqué à tous les CCP, rouge une fois que c'est le cas
  // (état persistant, reflète les validations en base plutôt qu'un simple état de clic local).
  function isNonEvaluationReasonApplied(commentaire: string): boolean {
    return (
      !!applicableCcps &&
      applicableCcps.length > 0 &&
      applicableCcps.every((ccp) => validationByCcp.get(ccp['@id'])?.commentaire === commentaire)
    );
  }
  const isAbsenceApplied = isNonEvaluationReasonApplied(ABSENCE_COMMENTAIRE);
  const isDocumentsNonConformesApplied = isNonEvaluationReasonApplied(DOCUMENTS_NON_CONFORMES_COMMENTAIRE);

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>
          {apprenant ? `${apprenant.prenom} ${apprenant.nom}` : 'Évaluation'}
        </Title>
        <Group gap="sm">
          {resultatTitre && (
            <Badge size="lg" color={RESULTAT_TITRE_COLORS[resultatTitre.resultat]}>
              {RESULTAT_TITRE_LABELS[resultatTitre.resultat]}
            </Badge>
          )}
          <Button
            size="xs"
            variant="light"
            color={isAbsenceApplied ? 'red' : 'green'}
            leftSection={<IconUserOff size={14} />}
            onClick={handleMarkAbsence}
            loading={pendingNonEvaluationReason === ABSENCE_COMMENTAIRE}
            disabled={!applicableCcps || applicableCcps.length === 0 || isDocumentsNonConformesApplied}
          >
            Absence
          </Button>
          <Button
            size="xs"
            variant="light"
            color={isDocumentsNonConformesApplied ? 'red' : 'green'}
            leftSection={<IconFileOff size={14} />}
            onClick={handleMarkDocumentsNonConformes}
            loading={pendingNonEvaluationReason === DOCUMENTS_NON_CONFORMES_COMMENTAIRE}
            disabled={!applicableCcps || applicableCcps.length === 0 || isAbsenceApplied}
          >
            Documents non conformes
          </Button>
          <Button
            size="xs"
            variant="light"
            leftSection={<IconDownload size={14} />}
            onClick={handleDownloadPdf}
            loading={downloadPdf.isPending}
          >
            Exporter en PDF
          </Button>
        </Group>
      </Group>
      <Text size="xs" c="dimmed">
        Le résultat du titre est calculé automatiquement à partir des résultats de CCP saisis ci-dessous.
      </Text>

      <PhaseSelector
        sessionIri={sessionIri}
        apprenantIri={apprenantIri}
        sessionId={id ? Number(id) : undefined}
        apprenantId={apprenantId ? Number(apprenantId) : undefined}
      />

      {applicableCcps?.map((ccp) => (
        <CcpSection
          key={ccp.id}
          ccp={ccp}
          validation={validationByCcp.get(ccp['@id'])}
          evaluationsByCompetence={evaluationsByCompetence}
          sessionIri={sessionIri}
          apprenantIri={apprenantIri}
        />
      ))}
    </Stack>
  );
}
