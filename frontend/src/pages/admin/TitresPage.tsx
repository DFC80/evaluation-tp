import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Modal,
  NumberInput,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { useCreateTitre, useDeleteTitre, useTitres, useUpdateTitre } from '../../api/hooks';
import type { TitreProfessionnel } from '../../api/types';

interface TitreFormValues {
  code: string;
  intitule: string;
  description: string;
  dureePresentationMinutes: number | '';
  dureeEntretienTechniqueMinutes: number | '';
  dureeEntretienFinalMinutes: number | '';
  actif: boolean;
}

export function TitresPage() {
  const { data: titres, isLoading } = useTitres();
  const createTitre = useCreateTitre();
  const updateTitre = useUpdateTitre();
  const deleteTitre = useDeleteTitre();

  const [modalOpened, setModalOpened] = useState(false);
  const [editing, setEditing] = useState<TitreProfessionnel | null>(null);

  const form = useForm<TitreFormValues>({
    initialValues: {
      code: '',
      intitule: '',
      description: '',
      dureePresentationMinutes: '',
      dureeEntretienTechniqueMinutes: '',
      dureeEntretienFinalMinutes: '',
      actif: true,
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
      description: '',
      dureePresentationMinutes: '',
      dureeEntretienTechniqueMinutes: '',
      dureeEntretienFinalMinutes: '',
      actif: true,
    });
    setModalOpened(true);
  }

  function openEdit(titre: TitreProfessionnel) {
    setEditing(titre);
    form.setValues({
      code: titre.code,
      intitule: titre.intitule,
      description: titre.description ?? '',
      dureePresentationMinutes: titre.dureePresentationMinutes ?? '',
      dureeEntretienTechniqueMinutes: titre.dureeEntretienTechniqueMinutes ?? '',
      dureeEntretienFinalMinutes: titre.dureeEntretienFinalMinutes ?? '',
      actif: titre.actif,
    });
    setModalOpened(true);
  }

  async function handleSubmit(values: TitreFormValues) {
    const payload = {
      ...values,
      dureePresentationMinutes: values.dureePresentationMinutes === '' ? null : values.dureePresentationMinutes,
      dureeEntretienTechniqueMinutes: values.dureeEntretienTechniqueMinutes === '' ? null : values.dureeEntretienTechniqueMinutes,
      dureeEntretienFinalMinutes: values.dureeEntretienFinalMinutes === '' ? null : values.dureeEntretienFinalMinutes,
    };
    try {
      if (editing) {
        await updateTitre.mutateAsync({ iri: editing['@id'], payload });
        notifications.show({ message: 'Titre professionnel mis à jour.', color: 'green' });
      } else {
        await createTitre.mutateAsync(payload);
        notifications.show({ message: 'Titre professionnel créé.', color: 'green' });
      }
      setModalOpened(false);
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    }
  }

  async function handleDelete(titre: TitreProfessionnel) {
    if (!confirm(`Supprimer le titre "${titre.intitule}" et tous ses CCP/compétences ?`)) return;
    try {
      await deleteTitre.mutateAsync(titre['@id']);
      notifications.show({ message: 'Titre professionnel supprimé.', color: 'green' });
    } catch {
      notifications.show({ message: 'Erreur lors de la suppression.', color: 'red' });
    }
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Titres professionnels</Title>
        <Button onClick={openCreate}>Nouveau titre</Button>
      </Group>

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Code</Table.Th>
            <Table.Th>Intitulé</Table.Th>
            <Table.Th>Durées (présentation / entretien technique / entretien final)</Table.Th>
            <Table.Th>Statut</Table.Th>
            <Table.Th w={120}>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {titres?.map((titre) => (
            <Table.Tr key={titre.id}>
              <Table.Td>{titre.code}</Table.Td>
              <Table.Td>
                <Text component={Link} to={`/admin/titres/${titre.id}`} c="blue" style={{ textDecoration: 'none' }}>
                  {titre.intitule}
                </Text>
              </Table.Td>
              <Table.Td>
                <Text size="sm" c="dimmed">
                  {titre.dureePresentationMinutes ?? '—'} min / {titre.dureeEntretienTechniqueMinutes ?? '—'} min /{' '}
                  {titre.dureeEntretienFinalMinutes ?? '—'} min
                </Text>
              </Table.Td>
              <Table.Td>
                <Badge color={titre.actif ? 'green' : 'gray'}>{titre.actif ? 'Actif' : 'Inactif'}</Badge>
              </Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <ActionIcon variant="subtle" onClick={() => openEdit(titre)} aria-label="Modifier">
                    <IconEdit size={16} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(titre)} aria-label="Supprimer">
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
          {!isLoading && titres?.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={5}>
                <Text c="dimmed">Aucun titre professionnel.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Modal opened={modalOpened} onClose={() => setModalOpened(false)} title={editing ? 'Modifier le titre' : 'Nouveau titre professionnel'}>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput label="Code" placeholder="TP-01319" {...form.getInputProps('code')} />
            <TextInput label="Intitulé" placeholder="Développeur web et web mobile" {...form.getInputProps('intitule')} />
            <Textarea label="Description" {...form.getInputProps('description')} />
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
              placeholder="30"
              min={0}
              {...form.getInputProps('dureeEntretienFinalMinutes')}
            />
            <Switch label="Titre actif" {...form.getInputProps('actif', { type: 'checkbox' })} />
            <Button type="submit" loading={createTitre.isPending || updateTitre.isPending}>
              Enregistrer
            </Button>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
