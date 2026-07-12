import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Modal,
  MultiSelect,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconChecklist, IconCopy, IconEdit, IconPlus, IconTrash } from '@tabler/icons-react';
import {
  useApprenants,
  useCreateLieu,
  useCreateSession,
  useDeleteSession,
  useLieux,
  useSessionStatutCalcule,
  useSessions,
  useTitres,
  useUpdateSession,
  useUsers,
} from '../../api/hooks';
import type { Lieu, SessionExamen, StatutSession } from '../../api/types';

function lieuLabel(lieu: SessionExamen['lieu']): string {
  if (!lieu) return '—';
  return typeof lieu === 'string' ? lieu : lieu.nom;
}

interface FormValues {
  titreProfessionnel: string;
  dateSession: Date | null;
  lieu: string;
  statut: StatutSession;
  jurys: string[];
  apprenants: string[];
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

function toIri(value: string | { '@id': string }): string {
  return typeof value === 'string' ? value : value['@id'];
}

// Le statut affiché est calculé automatiquement à partir de la date et de l'avancement de la
// session (voir useSessionStatutCalcule) ; le champ `statut` reste modifiable manuellement dans
// le formulaire ci-dessous, mais n'est plus ce qui est montré dans le tableau.
function SessionStatutBadge({ sessionId, fallback }: { sessionId: number; fallback: StatutSession }) {
  const { data } = useSessionStatutCalcule(sessionId);
  const statut = data?.statut ?? fallback;

  return <Badge color={STATUT_COLORS[statut]}>{STATUT_LABELS[statut]}</Badge>;
}

export function SessionsPage() {
  const { data: sessions, isLoading } = useSessions();
  const { data: titres } = useTitres();
  const { data: users } = useUsers();
  const { data: apprenants } = useApprenants();
  const { data: lieux } = useLieux();

  const createSession = useCreateSession();
  const updateSession = useUpdateSession();
  const deleteSession = useDeleteSession();
  const createLieu = useCreateLieu();

  const [modalOpened, setModalOpened] = useState(false);
  const [editing, setEditing] = useState<SessionExamen | null>(null);
  const [duplicating, setDuplicating] = useState(false);
  const [lieuModalOpened, setLieuModalOpened] = useState(false);
  const [newLieuNom, setNewLieuNom] = useState('');

  const form = useForm<FormValues>({
    initialValues: {
      titreProfessionnel: '',
      dateSession: null,
      lieu: '',
      statut: 'PLANIFIEE',
      jurys: [],
      apprenants: [],
    },
    validate: {
      titreProfessionnel: (v) => (v ? null : 'Titre professionnel requis'),
      dateSession: (v) => (v ? null : 'Date requise'),
      jurys: (v) => (v.length > 0 ? null : 'Au moins un jury requis'),
      apprenants: (v) => (v.length > 0 ? null : 'Au moins un apprenant requis'),
    },
  });

  const juryOptions = (users ?? [])
    .filter((u) => u.roles.includes('ROLE_JURY'))
    .map((u) => ({ value: u['@id'], label: `${u.prenom} ${u.nom}` }));
  const apprenantOptions = (apprenants ?? []).map((a) => ({ value: a['@id'], label: `${a.prenom} ${a.nom}` }));
  const titreOptions = (titres ?? [])
    .filter((t) => t.actif)
    .map((t) => ({ value: t['@id'], label: `${t.code} — ${t.intitule}` }));
  const lieuOptions = (lieux ?? []).map((l: Lieu) => ({ value: l['@id'], label: l.nom }));

  async function handleCreateLieu() {
    if (!newLieuNom.trim()) return;
    try {
      const { data } = await createLieu.mutateAsync(newLieuNom.trim());
      form.setFieldValue('lieu', data['@id']);
      setNewLieuNom('');
      setLieuModalOpened(false);
      notifications.show({ message: 'Lieu ajouté.', color: 'green' });
    } catch {
      notifications.show({ message: "Erreur lors de l'ajout du lieu.", color: 'red' });
    }
  }

  function openCreate() {
    setEditing(null);
    setDuplicating(false);
    form.setValues({ titreProfessionnel: '', dateSession: null, lieu: '', statut: 'PLANIFIEE', jurys: [], apprenants: [] });
    setModalOpened(true);
  }

  function openEdit(session: SessionExamen) {
    setEditing(session);
    setDuplicating(false);
    form.setValues({
      titreProfessionnel: toIri(session.titreProfessionnel),
      dateSession: new Date(session.dateSession),
      lieu: session.lieu ? toIri(session.lieu) : '',
      statut: session.statut,
      jurys: session.jurys.map(toIri),
      apprenants: session.apprenants.map(toIri),
    });
    setModalOpened(true);
  }

  // Reprend le titre, le lieu, les jurys et les apprenants de la session source, mais force la
  // saisie d'une nouvelle date (champ vidé) et repart d'un statut "Planifiée".
  function openDuplicate(session: SessionExamen) {
    setEditing(null);
    setDuplicating(true);
    form.setValues({
      titreProfessionnel: toIri(session.titreProfessionnel),
      dateSession: null,
      lieu: session.lieu ? toIri(session.lieu) : '',
      statut: 'PLANIFIEE',
      jurys: session.jurys.map(toIri),
      apprenants: session.apprenants.map(toIri),
    });
    setModalOpened(true);
  }

  async function handleSubmit(values: FormValues) {
    try {
      const payload = {
        titreProfessionnel: values.titreProfessionnel,
        // Mantine's DateTimePicker value can be a Date or an ISO-like string depending on
        // how it was set; going through `new Date(...)` normalizes both cases.
        dateSession: new Date(values.dateSession!).toISOString(),
        lieu: values.lieu || null,
        statut: values.statut,
        jurys: values.jurys,
        apprenants: values.apprenants,
      };
      if (editing) {
        await updateSession.mutateAsync({ iri: editing['@id'], payload });
      } else {
        await createSession.mutateAsync(payload);
      }
      notifications.show({ message: 'Session enregistrée.', color: 'green' });
      setModalOpened(false);
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    }
  }

  async function handleDelete(session: SessionExamen) {
    if (!confirm('Supprimer cette session ?')) return;
    await deleteSession.mutateAsync(session['@id']);
    notifications.show({ message: 'Session supprimée.', color: 'green' });
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Sessions d'examen</Title>
        <Button onClick={openCreate}>Nouvelle session</Button>
      </Group>

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Titre</Table.Th>
            <Table.Th>Date</Table.Th>
            <Table.Th>Lieu</Table.Th>
            <Table.Th>Statut</Table.Th>
            <Table.Th>Jurys</Table.Th>
            <Table.Th>Apprenants</Table.Th>
            <Table.Th w={100}>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {sessions?.map((session) => (
            <Table.Tr key={session.id}>
              <Table.Td>
                {typeof session.titreProfessionnel === 'string' ? session.titreProfessionnel : session.titreProfessionnel.code}
              </Table.Td>
              <Table.Td>{new Date(session.dateSession).toLocaleString('fr-FR')}</Table.Td>
              <Table.Td>{lieuLabel(session.lieu)}</Table.Td>
              <Table.Td>
                <SessionStatutBadge sessionId={session.id} fallback={session.statut} />
              </Table.Td>
              <Table.Td>{session.jurys.length}</Table.Td>
              <Table.Td>{session.apprenants.length}</Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <ActionIcon
                    variant="subtle"
                    component={Link}
                    to={`/admin/sessions/${session.id}/ccps`}
                    aria-label="Configurer les CCP à présenter"
                    title="Configurer les CCP à présenter"
                  >
                    <IconChecklist size={16} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" onClick={() => openEdit(session)} aria-label="Modifier">
                    <IconEdit size={16} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" onClick={() => openDuplicate(session)} aria-label="Dupliquer" title="Dupliquer avec une nouvelle date">
                    <IconCopy size={16} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(session)} aria-label="Supprimer">
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
          {!isLoading && sessions?.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={7}>
                <Text c="dimmed">Aucune session.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title={editing ? 'Modifier la session' : duplicating ? 'Dupliquer la session' : 'Nouvelle session'}
        size="lg"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <Select label="Titre professionnel" data={titreOptions} searchable {...form.getInputProps('titreProfessionnel')} />
            <DateTimePicker label="Date de la session" {...form.getInputProps('dateSession')} />
            <Group align="flex-end" gap="xs">
              <Select
                label="Lieu"
                data={lieuOptions}
                searchable
                clearable
                style={{ flex: 1 }}
                {...form.getInputProps('lieu')}
              />
              <ActionIcon variant="light" size="lg" onClick={() => setLieuModalOpened(true)} aria-label="Ajouter un lieu">
                <IconPlus size={16} />
              </ActionIcon>
            </Group>
            <Select
              label="Statut"
              data={Object.entries(STATUT_LABELS).map(([value, label]) => ({ value, label }))}
              {...form.getInputProps('statut')}
            />
            <MultiSelect label="Jurys assignés" data={juryOptions} searchable {...form.getInputProps('jurys')} />
            <MultiSelect label="Apprenants inscrits" data={apprenantOptions} searchable {...form.getInputProps('apprenants')} />
            <Button type="submit">Enregistrer</Button>
          </Stack>
        </form>
      </Modal>

      <Modal opened={lieuModalOpened} onClose={() => setLieuModalOpened(false)} title="Nouveau lieu">
        <Stack>
          <TextInput
            label="Nom du lieu"
            placeholder="Centre AFPA Lyon"
            value={newLieuNom}
            onChange={(e) => setNewLieuNom(e.currentTarget.value)}
          />
          <Button onClick={handleCreateLieu} loading={createLieu.isPending}>
            Ajouter
          </Button>
        </Stack>
      </Modal>
    </Stack>
  );
}
