import { Link } from 'react-router-dom';
import { Badge, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useSessionsWithStatutCalcule } from '../../api/hooks';
import type { SessionExamen, StatutSession } from '../../api/types';

function lieuLabel(lieu: SessionExamen['lieu']): string | null {
  if (!lieu) return null;
  return typeof lieu === 'string' ? lieu : lieu.nom;
}

const STATUT_LABELS: Record<StatutSession, string> = {
  PLANIFIEE: 'Planifiée',
  EN_COURS: 'En cours',
  PASSEE: 'Passée',
  CLOTUREE: 'Clôturée',
};

const STATUT_COLORS: Record<StatutSession, string> = {
  PLANIFIEE: 'blue',
  EN_COURS: 'green',
  PASSEE: 'orange',
  CLOTUREE: 'gray',
};

export function MesSessionsPage() {
  const { items, isLoading } = useSessionsWithStatutCalcule();
  // Le jury voit toutes ses sessions sauf celles clôturées, triées par date croissante.
  const visibleItems = items
    .filter(({ statut }) => statut !== 'CLOTUREE')
    .sort((a, b) => new Date(a.session.dateSession).getTime() - new Date(b.session.dateSession).getTime());

  return (
    <Stack>
      <Title order={2}>Mes sessions</Title>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {visibleItems.map(({ session, statut }) => (
          <Card key={session.id} withBorder component={Link} to={`/mes-sessions/${session.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Group justify="space-between" mb="xs">
              <Text fw={600}>
                {typeof session.titreProfessionnel === 'string' ? session.titreProfessionnel : session.titreProfessionnel.intitule}
              </Text>
              <Badge color={STATUT_COLORS[statut]}>{STATUT_LABELS[statut]}</Badge>
            </Group>
            <Text size="sm" c="dimmed">
              {new Date(session.dateSession).toLocaleString('fr-FR')}
            </Text>
            {lieuLabel(session.lieu) && (
              <Text size="sm" c="dimmed">
                {lieuLabel(session.lieu)}
              </Text>
            )}
            <Text size="sm" mt="xs">
              {session.apprenants.length} apprenant(s)
            </Text>
          </Card>
        ))}
      </SimpleGrid>

      {!isLoading && visibleItems.length === 0 && (
        <Text c="dimmed">
          {items.length === 0 ? 'Aucune session ne vous est assignée.' : 'Aucune session en cours. Vos sessions clôturées ne sont plus affichées ici.'}
        </Text>
      )}
    </Stack>
  );
}
