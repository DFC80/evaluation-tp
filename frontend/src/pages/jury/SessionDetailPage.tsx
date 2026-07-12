import { Link, useParams } from 'react-router-dom';
import { Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useResultatTitre, useSession } from '../../api/hooks';
import type { Apprenant, ResultatTitreValue, SessionExamen } from '../../api/types';

function lieuLabel(lieu: SessionExamen['lieu']): string | null {
  if (!lieu) return null;
  return typeof lieu === 'string' ? lieu : lieu.nom;
}

const RESULTAT_TITRE_BG: Record<ResultatTitreValue, string> = {
  ACQUISITION_COMPLETE: 'var(--mantine-color-green-1)',
  ACQUISITION_PARTIELLE: 'var(--mantine-color-yellow-1)',
  ECHEC: 'var(--mantine-color-red-1)',
  EN_ATTENTE: 'var(--mantine-color-blue-1)',
};

function ApprenantCard({ sessionId, apprenant }: { sessionId: string; apprenant: Apprenant }) {
  const { data: resultatTitre } = useResultatTitre(Number(sessionId), apprenant.id);

  return (
    <Card
      withBorder
      component={Link}
      to={`/mes-sessions/${sessionId}/apprenants/${apprenant.id}`}
      style={{ textDecoration: 'none', color: 'inherit' }}
      bg={resultatTitre ? RESULTAT_TITRE_BG[resultatTitre.resultat] : undefined}
    >
      <Group justify="space-between">
        <Text fw={500}>
          {apprenant.prenom} {apprenant.nom}
        </Text>
      </Group>
    </Card>
  );
}

export function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession(`/api/session_examens/${id}`);

  return (
    <Stack>
      <div>
        <Title order={2}>
          {session && (typeof session.titreProfessionnel === 'string' ? session.titreProfessionnel : session.titreProfessionnel.intitule)}
        </Title>
        {session && (
          <Text c="dimmed">
            {new Date(session.dateSession).toLocaleString('fr-FR')} {lieuLabel(session.lieu) ? `— ${lieuLabel(session.lieu)}` : ''}
          </Text>
        )}
      </div>

      <Title order={4}>Apprenants à évaluer</Title>
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {session?.apprenants.map((apprenant) => (
          <ApprenantCard key={(apprenant as Apprenant).id} sessionId={id as string} apprenant={apprenant as Apprenant} />
        ))}
      </SimpleGrid>
    </Stack>
  );
}
