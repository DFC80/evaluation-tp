import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Box, Button, Card, Group, SegmentedControl, Skeleton, Stack, Text, Textarea, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDownload } from '@tabler/icons-react';
import {
  useApprenants,
  useCcps,
  useCompetences,
  useCreateEvaluation,
  useCreateValidationCcp,
  useDownloadEvaluationPdf,
  useEvaluations,
  useResultatTitre,
  useSession,
  useUpdateEvaluation,
  useUpdateValidationCcp,
  useValidationsCcp,
} from '../../api/hooks';
import type { Ccp, Evaluation, ResultatEvaluation, ResultatTitreValue, TitreProfessionnel, ValidationCcp } from '../../api/types';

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

function CompetenceRow({
  competenceIri,
  competenceId,
  intitule,
  existing,
  sessionIri,
  apprenantIri,
}: {
  competenceIri: string;
  competenceId: number;
  intitule: string;
  existing: Evaluation | undefined;
  sessionIri: string;
  apprenantIri: string;
}) {
  const createEvaluation = useCreateEvaluation();
  const updateEvaluation = useUpdateEvaluation();
  const [resultat, setResultat] = useState<ResultatEvaluation>(existing?.resultat ?? 'NON_EVALUE');
  const [commentaire, setCommentaire] = useState(existing?.commentaire ?? '');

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
        <Text size="sm" fw={500}>
          {intitule}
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
            existing={evaluationsByCompetence.get(competence['@id'])}
            sessionIri={sessionIri}
            apprenantIri={apprenantIri}
          />
        ))}
      </Stack>
      <CcpValidationControl ccpIri={ccp['@id']} existing={validation} sessionIri={sessionIri} apprenantIri={apprenantIri} />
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
  const { data: evaluations } = useEvaluations(sessionIri, apprenantIri);
  const { data: validationsCcp } = useValidationsCcp(sessionIri, apprenantIri);
  const { data: resultatTitre } = useResultatTitre(id ? Number(id) : undefined, apprenantId ? Number(apprenantId) : undefined);
  const downloadPdf = useDownloadEvaluationPdf();

  async function handleDownloadPdf() {
    if (!id || !apprenantId) return;
    try {
      await downloadPdf.mutateAsync({ sessionId: Number(id), apprenantId: Number(apprenantId) });
    } catch {
      notifications.show({ message: "Erreur lors de la génération du PDF.", color: 'red' });
    }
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

      {ccps?.map((ccp) => (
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
