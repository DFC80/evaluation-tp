<?php

namespace App\Service;

use App\Entity\Apprenant;
use App\Entity\Ccp;
use App\Entity\CcpSelection;
use App\Entity\SessionExamen;
use App\Repository\CcpSelectionRepository;

/**
 * Détermine les CCP qu'un apprenant doit présenter pour une session donnée.
 * Si l'administrateur a défini une sélection explicite, seuls ces CCP sont retenus.
 * Sinon (aucune sélection), tous les CCP du titre sont applicables (comportement par défaut).
 */
final class ApplicableCcpsResolver
{
    public function __construct(private readonly CcpSelectionRepository $ccpSelectionRepository)
    {
    }

    /** @return Ccp[] */
    public function resolve(SessionExamen $session, Apprenant $apprenant): array
    {
        $titre = $session->getTitreProfessionnel();
        if (null === $titre) {
            return [];
        }

        $selections = $this->ccpSelectionRepository->findBy(['sessionExamen' => $session, 'apprenant' => $apprenant]);

        if ([] === $selections) {
            return $titre->getCcps()->toArray();
        }

        $selectedCcpIds = array_map(static fn (CcpSelection $selection) => $selection->getCcp()->getId(), $selections);

        return array_values(array_filter(
            $titre->getCcps()->toArray(),
            static fn (Ccp $ccp) => in_array($ccp->getId(), $selectedCcpIds, true),
        ));
    }
}
