import { Link } from 'react-router-dom';
import { Badge, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useSessions } from '../../api/hooks';
import type { StatutSession } from '../../api/types';

const STATUT_LABELS: Record<StatutSession, string> = {
  PLANIFIEE: 'Planifiée',
  EN_COURS: 'En cours',
  CLOTUREE: 'Clôturée',
};

export function MesSessionsPage() {
  const { data: sessions, isLoading } = useSessions();

  return (
    <Stack>
      <Title order={2}>Mes sessions</Title>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {sessions?.map((session) => (
          <Card key={session.id} withBorder component={Link} to={`/mes-sessions/${session.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Group justify="space-between" mb="xs">
              <Text fw={600}>
                {typeof session.titreProfessionnel === 'string' ? session.titreProfessionnel : session.titreProfessionnel.intitule}
              </Text>
              <Badge>{STATUT_LABELS[session.statut]}</Badge>
            </Group>
            <Text size="sm" c="dimmed">
              {new Date(session.dateSession).toLocaleString('fr-FR')}
            </Text>
            {session.lieu && (
              <Text size="sm" c="dimmed">
                {session.lieu}
              </Text>
            )}
            <Text size="sm" mt="xs">
              {session.apprenants.length} apprenant(s)
            </Text>
          </Card>
        ))}
      </SimpleGrid>

      {!isLoading && sessions?.length === 0 && <Text c="dimmed">Aucune session ne vous est assignée.</Text>}
    </Stack>
  );
}
