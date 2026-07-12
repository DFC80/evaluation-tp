import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Anchor, Checkbox, Group, Stack, Table, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconInfoCircle } from '@tabler/icons-react';
import { useCcpSelections, useCcps, useCreateCcpSelection, useDeleteCcpSelection, useSession } from '../../api/hooks';
import type { Apprenant, TitreProfessionnel } from '../../api/types';

function CcpCheckbox({
  sessionIri,
  apprenantIri,
  ccpIri,
  selectionIri,
}: {
  sessionIri: string;
  apprenantIri: string;
  ccpIri: string;
  selectionIri: string | undefined;
}) {
  const createSelection = useCreateCcpSelection();
  const deleteSelection = useDeleteCcpSelection();

  async function handleChange(checked: boolean) {
    try {
      if (checked) {
        await createSelection.mutateAsync({ sessionExamen: sessionIri, apprenant: apprenantIri, ccp: ccpIri });
      } else if (selectionIri) {
        await deleteSelection.mutateAsync(selectionIri);
      }
    } catch {
      notifications.show({ message: "Erreur lors de la mise à jour de la sélection.", color: 'red' });
    }
  }

  return (
    <Checkbox
      checked={!!selectionIri}
      onChange={(e) => handleChange(e.currentTarget.checked)}
      disabled={createSelection.isPending || deleteSelection.isPending}
    />
  );
}

export function SessionCcpSelectionPage() {
  const { id } = useParams<{ id: string }>();
  const sessionIri = `/api/session_examens/${id}`;
  const { data: session } = useSession(sessionIri);

  const titreIri = session
    ? typeof session.titreProfessionnel === 'string'
      ? session.titreProfessionnel
      : (session.titreProfessionnel as TitreProfessionnel)['@id']
    : undefined;
  const titre = session && typeof session.titreProfessionnel !== 'string' ? (session.titreProfessionnel as TitreProfessionnel) : undefined;

  const { data: ccps } = useCcps(titreIri);
  const { data: selections } = useCcpSelections(sessionIri);

  const apprenants = (session?.apprenants ?? []).filter((a): a is Apprenant => typeof a !== 'string');

  const selectionIriByKey = useMemo(() => {
    const map = new Map<string, string>();
    for (const selection of selections ?? []) {
      const apprenantIri = typeof selection.apprenant === 'string' ? selection.apprenant : selection.apprenant['@id'];
      const ccpIri = typeof selection.ccp === 'string' ? selection.ccp : selection.ccp['@id'];
      map.set(`${apprenantIri}|${ccpIri}`, selection['@id']);
    }
    return map;
  }, [selections]);

  return (
    <Stack>
      <Anchor component={Link} to="/admin/sessions" size="sm">
        <Group gap={4}>
          <IconArrowLeft size={14} />
          Retour aux sessions
        </Group>
      </Anchor>

      <Title order={2}>CCP à présenter</Title>
      <Text c="dimmed">
        {titre?.code} — {titre?.intitule}
      </Text>

      <Alert icon={<IconInfoCircle size={16} />} color="blue" variant="light">
        Cochez les CCP que chaque apprenant doit présenter. Si aucun CCP n'est coché pour un apprenant, tous les CCP du
        titre lui seront présentés par défaut.
      </Alert>

      <Table striped highlightOnHover withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Apprenant</Table.Th>
            {ccps?.map((ccp) => (
              <Table.Th key={ccp.id}>{ccp.code}</Table.Th>
            ))}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {apprenants.map((apprenant) => (
            <Table.Tr key={apprenant.id}>
              <Table.Td>
                {apprenant.prenom} {apprenant.nom}
              </Table.Td>
              {ccps?.map((ccp) => (
                <Table.Td key={ccp.id}>
                  <CcpCheckbox
                    sessionIri={sessionIri}
                    apprenantIri={apprenant['@id']}
                    ccpIri={ccp['@id']}
                    selectionIri={selectionIriByKey.get(`${apprenant['@id']}|${ccp['@id']}`)}
                  />
                </Table.Td>
              ))}
            </Table.Tr>
          ))}
          {apprenants.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={(ccps?.length ?? 0) + 1}>
                <Text c="dimmed">Aucun apprenant inscrit à cette session.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
