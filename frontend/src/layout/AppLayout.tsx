import { AppShell, Burger, Group, NavLink as MantineNavLink, Text, Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function AppLayout() {
  const [opened, { toggle }] = useDisclosure();
  const { email, isAdmin, isJury, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Text fw={700}>Évaluation des titres professionnels</Text>
          </Group>
          <Group>
            <Text size="sm" c="dimmed">
              {email}
            </Text>
            <Button variant="subtle" size="sm" onClick={handleLogout}>
              Déconnexion
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        {isJury && (
          <MantineNavLink component={NavLink} to="/mes-sessions" label="Mes sessions" />
        )}
        {isAdmin && (
          <>
            <MantineNavLink component={NavLink} to="/admin/titres" label="Titres professionnels" />
            <MantineNavLink component={NavLink} to="/admin/sessions" label="Sessions d'examen" />
            <MantineNavLink component={NavLink} to="/admin/apprenants" label="Apprenants" />
            <MantineNavLink component={NavLink} to="/admin/utilisateurs" label="Utilisateurs" />
          </>
        )}
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
