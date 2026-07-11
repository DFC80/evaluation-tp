import { useState } from 'react';
import { ActionIcon, Badge, Button, Group, Modal, PasswordInput, Select, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconTrash } from '@tabler/icons-react';
import { useCreateUser, useDeleteUser, useUsers } from '../../api/hooks';
import type { User } from '../../api/types';

interface FormValues {
  nom: string;
  prenom: string;
  email: string;
  plainPassword: string;
  role: 'ROLE_JURY' | 'ROLE_ADMIN';
}

export function UsersPage() {
  const { data: users, isLoading } = useUsers();
  const createUser = useCreateUser();
  const deleteUser = useDeleteUser();

  const [modalOpened, setModalOpened] = useState(false);

  const form = useForm<FormValues>({
    initialValues: { nom: '', prenom: '', email: '', plainPassword: '', role: 'ROLE_JURY' },
    validate: {
      nom: (v) => (v.trim().length > 0 ? null : 'Nom requis'),
      prenom: (v) => (v.trim().length > 0 ? null : 'Prénom requis'),
      email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? null : 'Email invalide'),
      plainPassword: (v) => (v.length >= 6 ? null : 'Au moins 6 caractères'),
    },
  });

  function openCreate() {
    form.setValues({ nom: '', prenom: '', email: '', plainPassword: '', role: 'ROLE_JURY' });
    setModalOpened(true);
  }

  async function handleSubmit(values: FormValues) {
    try {
      await createUser.mutateAsync({
        nom: values.nom,
        prenom: values.prenom,
        email: values.email,
        plainPassword: values.plainPassword,
        roles: [values.role],
      });
      notifications.show({ message: 'Utilisateur créé.', color: 'green' });
      setModalOpened(false);
    } catch {
      notifications.show({ message: 'Erreur lors de la création (email déjà utilisé ?).', color: 'red' });
    }
  }

  async function handleDelete(user: User) {
    if (!confirm(`Supprimer l'utilisateur "${user.prenom} ${user.nom}" ?`)) return;
    await deleteUser.mutateAsync(user['@id']);
    notifications.show({ message: 'Utilisateur supprimé.', color: 'green' });
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Utilisateurs</Title>
        <Button onClick={openCreate}>Nouvel utilisateur</Button>
      </Group>

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Nom</Table.Th>
            <Table.Th>Email</Table.Th>
            <Table.Th>Rôles</Table.Th>
            <Table.Th w={80}>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {users?.map((user) => (
            <Table.Tr key={user.id}>
              <Table.Td>
                {user.prenom} {user.nom}
              </Table.Td>
              <Table.Td>{user.email}</Table.Td>
              <Table.Td>
                <Group gap={4}>
                  {user.roles
                    .filter((r) => r !== 'ROLE_USER')
                    .map((r) => (
                      <Badge key={r} color={r === 'ROLE_ADMIN' ? 'grape' : 'blue'} size="sm">
                        {r === 'ROLE_ADMIN' ? 'Admin' : 'Jury'}
                      </Badge>
                    ))}
                </Group>
              </Table.Td>
              <Table.Td>
                <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(user)} aria-label="Supprimer">
                  <IconTrash size={16} />
                </ActionIcon>
              </Table.Td>
            </Table.Tr>
          ))}
          {!isLoading && users?.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed">Aucun utilisateur.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Modal opened={modalOpened} onClose={() => setModalOpened(false)} title="Nouvel utilisateur">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput label="Nom" {...form.getInputProps('nom')} />
            <TextInput label="Prénom" {...form.getInputProps('prenom')} />
            <TextInput label="Email" {...form.getInputProps('email')} />
            <PasswordInput label="Mot de passe" {...form.getInputProps('plainPassword')} />
            <Select
              label="Rôle"
              data={[
                { value: 'ROLE_JURY', label: 'Jury' },
                { value: 'ROLE_ADMIN', label: 'Administrateur' },
              ]}
              {...form.getInputProps('role')}
            />
            <Button type="submit">Créer</Button>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
