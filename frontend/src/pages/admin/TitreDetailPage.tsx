import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ActionIcon,
  Accordion,
  Button,
  Group,
  List,
  Modal,
  NumberInput,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconPlus, IconTrash } from '@tabler/icons-react';
import {
  useCcps,
  useCompetences,
  useCreateCcp,
  useCreateCompetence,
  useDeleteCcp,
  useDeleteCompetence,
  useTitre,
  useUpdateCcp,
  useUpdateCompetence,
} from '../../api/hooks';
import type { Ccp, Competence } from '../../api/types';

function CcpCompetences({ ccp }: { ccp: Ccp }) {
  const { data: competences, isError, error } = useCompetences(ccp['@id']);
  const createCompetence = useCreateCompetence();
  const updateCompetence = useUpdateCompetence();
  const deleteCompetence = useDeleteCompetence();

  const [modalOpened, setModalOpened] = useState(false);
  const [editing, setEditing] = useState<Competence | null>(null);

  const form = useForm({
    initialValues: { intitule: '', description: '' },
    validate: { intitule: (v) => (v.trim().length > 0 ? null : 'Intitulé requis') },
  });

  function openCreate() {
    setEditing(null);
    form.setValues({ intitule: '', description: '' });
    setModalOpened(true);
  }

  function openEdit(competence: Competence) {
    setEditing(competence);
    form.setValues({ intitule: competence.intitule, description: competence.description ?? '' });
    setModalOpened(true);
  }

  async function handleSubmit(values: { intitule: string; description: string }) {
    try {
      if (editing) {
        await updateCompetence.mutateAsync({ iri: editing['@id'], payload: values });
      } else {
        await createCompetence.mutateAsync({ ...values, ccp: ccp['@id'] });
      }
      notifications.show({ message: 'Compétence enregistrée.', color: 'green' });
      setModalOpened(false);
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    }
  }

  async function handleDelete(competence: Competence) {
    if (!confirm(`Supprimer la compétence "${competence.intitule}" ?`)) return;
    await deleteCompetence.mutateAsync(competence['@id']);
    notifications.show({ message: 'Compétence supprimée.', color: 'green' });
  }

  return (
    <Stack gap="xs">
      {isError && (
        <Text size="sm" c="red">
          Erreur de chargement des compétences : {String((error as Error)?.message ?? error)}
        </Text>
      )}
      <List spacing="xs">
        {competences?.map((competence) => (
          <List.Item key={competence.id}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm">{competence.intitule}</Text>
              <Group gap={4}>
                <ActionIcon size="sm" variant="subtle" onClick={() => openEdit(competence)} aria-label="Modifier">
                  <IconEdit size={14} />
                </ActionIcon>
                <ActionIcon size="sm" variant="subtle" color="red" onClick={() => handleDelete(competence)} aria-label="Supprimer">
                  <IconTrash size={14} />
                </ActionIcon>
              </Group>
            </Group>
          </List.Item>
        ))}
        {competences?.length === 0 && (
          <Text size="sm" c="dimmed">
            Aucune compétence.
          </Text>
        )}
      </List>
      <Button size="xs" variant="light" leftSection={<IconPlus size={14} />} onClick={openCreate} w="fit-content">
        Ajouter une compétence
      </Button>

      <Modal opened={modalOpened} onClose={() => setModalOpened(false)} title={editing ? 'Modifier la compétence' : 'Nouvelle compétence'}>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput label="Intitulé" {...form.getInputProps('intitule')} />
            <Textarea label="Description" {...form.getInputProps('description')} />
            <Button type="submit">Enregistrer</Button>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}

export function TitreDetailPage() {
  const { id } = useParams<{ id: string }>();
  // Must include the /api prefix: API Platform requires full IRIs to resolve relations in request bodies.
  const titreIri = `/api/titre_professionnels/${id}`;
  const { data: titre } = useTitre(titreIri);
  const { data: ccps } = useCcps(titreIri);

  const createCcp = useCreateCcp();
  const updateCcp = useUpdateCcp();
  const deleteCcp = useDeleteCcp();

  const [modalOpened, setModalOpened] = useState(false);
  const [editing, setEditing] = useState<Ccp | null>(null);

  const form = useForm({
    initialValues: {
      code: '',
      intitule: '',
      dureePresentationMinutes: '' as number | '',
      dureeEntretienTechniqueMinutes: '' as number | '',
      dureeEntretienFinalMinutes: '' as number | '',
    },
    validate: {
      code: (v) => (v.trim().length > 0 ? null : 'Code requis'),
      intitule: (v) => (v.trim().length > 0 ? null : 'Intitulé requis'),
    },
  });

  function openCreate() {
    setEditing(null);
    form.setValues({
      code: '',
      intitule: '',
      dureePresentationMinutes: '',
      dureeEntretienTechniqueMinutes: '',
      dureeEntretienFinalMinutes: '',
    });
    setModalOpened(true);
  }

  function openEdit(ccp: Ccp) {
    setEditing(ccp);
    form.setValues({
      code: ccp.code,
      intitule: ccp.intitule,
      dureePresentationMinutes: ccp.dureePresentationMinutes ?? '',
      dureeEntretienTechniqueMinutes: ccp.dureeEntretienTechniqueMinutes ?? '',
      dureeEntretienFinalMinutes: ccp.dureeEntretienFinalMinutes ?? '',
    });
    setModalOpened(true);
  }

  async function handleSubmit(values: {
    code: string;
    intitule: string;
    dureePresentationMinutes: number | '';
    dureeEntretienTechniqueMinutes: number | '';
    dureeEntretienFinalMinutes: number | '';
  }) {
    const payload = {
      code: values.code,
      intitule: values.intitule,
      dureePresentationMinutes: values.dureePresentationMinutes === '' ? null : values.dureePresentationMinutes,
      dureeEntretienTechniqueMinutes: values.dureeEntretienTechniqueMinutes === '' ? null : values.dureeEntretienTechniqueMinutes,
      dureeEntretienFinalMinutes: values.dureeEntretienFinalMinutes === '' ? null : values.dureeEntretienFinalMinutes,
    };
    try {
      if (editing) {
        await updateCcp.mutateAsync({ iri: editing['@id'], payload });
      } else {
        await createCcp.mutateAsync({ ...payload, titreProfessionnel: titreIri });
      }
      notifications.show({ message: 'CCP enregistré.', color: 'green' });
      setModalOpened(false);
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    }
  }

  async function handleDelete(ccp: Ccp) {
    if (!confirm(`Supprimer le CCP "${ccp.code}" et ses compétences ?`)) return;
    await deleteCcp.mutateAsync(ccp['@id']);
    notifications.show({ message: 'CCP supprimé.', color: 'green' });
  }

  return (
    <Stack>
      <div>
        <Title order={2}>{titre?.intitule}</Title>
        <Text c="dimmed">{titre?.code}</Text>
        <Text size="sm" c="dimmed">
          Durée présentation : {titre?.dureePresentationMinutes ?? '—'} min · Durée entretien technique :{' '}
          {titre?.dureeEntretienTechniqueMinutes ?? '—'} min · Durée entretien final : {titre?.dureeEntretienFinalMinutes ?? '—'} min
        </Text>
      </div>

      <Group justify="space-between">
        <Title order={4}>CCP</Title>
        <Button size="sm" onClick={openCreate}>
          Nouveau CCP
        </Button>
      </Group>

      <Accordion variant="separated">
        {ccps?.map((ccp) => (
          <Accordion.Item key={ccp.id} value={String(ccp.id)}>
            <Accordion.Control>
              <Group justify="space-between" pr="md">
                <div>
                  <Text fw={500}>
                    {ccp.code} — {ccp.intitule}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Présentation : {ccp.dureePresentationMinutes ?? '—'} min · Entretien technique :{' '}
                    {ccp.dureeEntretienTechniqueMinutes ?? '—'} min · Entretien final : {ccp.dureeEntretienFinalMinutes ?? '—'} min
                  </Text>
                </div>
                {/* component="div" avoids nesting a <button> inside the Accordion.Control <button> */}
                <Group gap={4} onClick={(e) => e.stopPropagation()}>
                  <ActionIcon component="div" role="button" tabIndex={0} size="sm" variant="subtle" onClick={() => openEdit(ccp)} aria-label="Modifier">
                    <IconEdit size={14} />
                  </ActionIcon>
                  <ActionIcon
                    component="div"
                    role="button"
                    tabIndex={0}
                    size="sm"
                    variant="subtle"
                    color="red"
                    onClick={() => handleDelete(ccp)}
                    aria-label="Supprimer"
                  >
                    <IconTrash size={14} />
                  </ActionIcon>
                </Group>
              </Group>
            </Accordion.Control>
            <Accordion.Panel>
              <CcpCompetences ccp={ccp} />
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>

      <Modal opened={modalOpened} onClose={() => setModalOpened(false)} title={editing ? 'Modifier le CCP' : 'Nouveau CCP'}>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput label="Code" placeholder="CCP1" {...form.getInputProps('code')} />
            <TextInput label="Intitulé" {...form.getInputProps('intitule')} />
            <Group grow>
              <NumberInput
                label="Durée présentation (min)"
                placeholder="20"
                min={0}
                {...form.getInputProps('dureePresentationMinutes')}
              />
              <NumberInput
                label="Durée entretien technique (min)"
                placeholder="20"
                min={0}
                {...form.getInputProps('dureeEntretienTechniqueMinutes')}
              />
            </Group>
            <NumberInput
              label="Durée entretien final (min)"
              placeholder="10"
              min={0}
              {...form.getInputProps('dureeEntretienFinalMinutes')}
            />
            <Button type="submit">Enregistrer</Button>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
