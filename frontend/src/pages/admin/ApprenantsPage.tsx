import { useState } from 'react';
import { ActionIcon, Button, Group, Modal, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { useApprenants, useCreateApprenant, useDeleteApprenant, useUpdateApprenant } from '../../api/hooks';
import type { Apprenant } from '../../api/types';

interface FormValues {
  nom: string;
  prenom: string;
  email: string;
}

export function ApprenantsPage() {
  const { data: apprenants, isLoading } = useApprenants();
  const createApprenant = useCreateApprenant();
  const updateApprenant = useUpdateApprenant();
  const deleteApprenant = useDeleteApprenant();

  const [modalOpened, setModalOpened] = useState(false);
  const [editing, setEditing] = useState<Apprenant | null>(null);

  const form = useForm<FormValues>({
    initialValues: { nom: '', prenom: '', email: '' },
    validate: {
      nom: (v) => (v.trim().length > 0 ? null : 'Nom requis'),
      prenom: (v) => (v.trim().length > 0 ? null : 'Prénom requis'),
      email: (v) => (v.trim().length === 0 || /^\S+@\S+\.\S+$/.test(v) ? null : 'Email invalide'),
    },
  });

  function openCreate() {
    setEditing(null);
    form.setValues({ nom: '', prenom: '', email: '' });
    setModalOpened(true);
  }

  function openEdit(apprenant: Apprenant) {
    setEditing(apprenant);
    form.setValues({ nom: apprenant.nom, prenom: apprenant.prenom, email: apprenant.email ?? '' });
    setModalOpened(true);
  }

  async function handleSubmit(values: FormValues) {
    const payload = { ...values, email: values.email.trim() === '' ? null : values.email };
    try {
      if (editing) {
        await updateApprenant.mutateAsync({ iri: editing['@id'], payload });
      } else {
        await createApprenant.mutateAsync(payload);
      }
      notifications.show({ message: 'Apprenant enregistré.', color: 'green' });
      setModalOpened(false);
    } catch {
      notifications.show({ message: "Erreur lors de l'enregistrement.", color: 'red' });
    }
  }

  async function handleDelete(apprenant: Apprenant) {
    if (!confirm(`Supprimer l'apprenant "${apprenant.prenom} ${apprenant.nom}" ?`)) return;
    await deleteApprenant.mutateAsync(apprenant['@id']);
    notifications.show({ message: 'Apprenant supprimé.', color: 'green' });
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Apprenants</Title>
        <Button onClick={openCreate}>Nouvel apprenant</Button>
      </Group>

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Nom</Table.Th>
            <Table.Th>Prénom</Table.Th>
            <Table.Th>Email</Table.Th>
            <Table.Th w={120}>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {apprenants?.map((apprenant) => (
            <Table.Tr key={apprenant.id}>
              <Table.Td>{apprenant.nom}</Table.Td>
              <Table.Td>{apprenant.prenom}</Table.Td>
              <Table.Td>{apprenant.email || <Text c="dimmed">—</Text>}</Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <ActionIcon variant="subtle" onClick={() => openEdit(apprenant)} aria-label="Modifier">
                    <IconEdit size={16} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(apprenant)} aria-label="Supprimer">
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
          {!isLoading && apprenants?.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed">Aucun apprenant.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Modal opened={modalOpened} onClose={() => setModalOpened(false)} title={editing ? "Modifier l'apprenant" : 'Nouvel apprenant'}>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput label="Nom" {...form.getInputProps('nom')} />
            <TextInput label="Prénom" {...form.getInputProps('prenom')} />
            <TextInput label="Email (optionnel)" {...form.getInputProps('email')} />
            <Button type="submit">Enregistrer</Button>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
