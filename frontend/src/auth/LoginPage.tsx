import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Alert, Button, Center, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useAuth } from './AuthContext';

interface LoginFormValues {
  email: string;
  password: string;
}

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    initialValues: { email: '', password: '' },
    validate: {
      email: (value) => (/^\S+@\S+\.\S+$/.test(value) ? null : 'Email invalide'),
      password: (value) => (value.length > 0 ? null : 'Mot de passe requis'),
    },
  });

  if (isAuthenticated) {
    const from = (location.state as { from?: string } | null)?.from ?? '/';
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(values: LoginFormValues) {
    setError(null);
    setLoading(true);
    try {
      await login(values.email, values.password);
    } catch {
      setError('Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Center h="100vh" bg="gray.0">
      <Paper withBorder shadow="md" p="xl" radius="md" w={380}>
        <Stack gap="md">
          <div>
            <Title order={2}>Évaluation des titres professionnels</Title>
            <Text c="dimmed" size="sm">
              Connectez-vous avec votre compte jury ou administrateur.
            </Text>
          </div>
          {error && <Alert color="red">{error}</Alert>}
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack gap="sm">
              <TextInput label="Email" placeholder="vous@exemple.fr" {...form.getInputProps('email')} />
              <PasswordInput label="Mot de passe" {...form.getInputProps('password')} />
              <Button type="submit" loading={loading} fullWidth mt="sm">
                Se connecter
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </Center>
  );
}
