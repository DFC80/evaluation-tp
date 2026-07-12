<?php

namespace App\Service;

use App\Entity\Apprenant;
use App\Entity\Ccp;
use App\Entity\SessionExamen;
use App\Entity\TitreProfessionnel;
use App\Enum\PhaseEvaluation;

/**
 * Détermine la durée prévue d'une phase d'évaluation orale (présentation, entretien technique,
 * entretien final) pour un apprenant donné :
 * - si tous les CCP du titre sont présentés (ou aucune sélection explicite), on applique la
 *   durée globale configurée sur le titre ;
 * - si seul un sous-ensemble de CCP est présenté, on additionne la durée de cette phase pour
 *   chacun des CCP concernés.
 */
final class PhaseDureeResolver
{
    private const TITRE_DUREE_GETTER_BY_PHASE = [
        PhaseEvaluation::PRESENTATION->value => 'getDureePresentationMinutes',
        PhaseEvaluation::ENTRETIEN_TECHNIQUE->value => 'getDureeEntretienTechniqueMinutes',
        PhaseEvaluation::ENTRETIEN_FINAL->value => 'getDureeEntretienFinalMinutes',
    ];

    private const CCP_DUREE_GETTER_BY_PHASE = [
        PhaseEvaluation::PRESENTATION->value => 'getDureePresentationMinutes',
        PhaseEvaluation::ENTRETIEN_TECHNIQUE->value => 'getDureeEntretienTechniqueMinutes',
        PhaseEvaluation::ENTRETIEN_FINAL->value => 'getDureeEntretienFinalMinutes',
    ];

    public function __construct(private readonly ApplicableCcpsResolver $applicableCcpsResolver)
    {
    }

    public function resolve(SessionExamen $session, Apprenant $apprenant, PhaseEvaluation $phase): ?int
    {
        $titre = $session->getTitreProfessionnel();
        if (null === $titre) {
            return null;
        }

        $ccpsApplicables = $this->applicableCcpsResolver->resolve($session, $apprenant);

        if (count($ccpsApplicables) === $titre->getCcps()->count()) {
            return $this->getTitreDuree($titre, $phase);
        }

        return $this->sommeDureesCcp($ccpsApplicables, $phase);
    }

    private function getTitreDuree(TitreProfessionnel $titre, PhaseEvaluation $phase): ?int
    {
        $getter = self::TITRE_DUREE_GETTER_BY_PHASE[$phase->value] ?? null;

        return $getter ? $titre->$getter() : null;
    }

    /**
     * @param Ccp[] $ccps
     */
    private function sommeDureesCcp(array $ccps, PhaseEvaluation $phase): ?int
    {
        $getter = self::CCP_DUREE_GETTER_BY_PHASE[$phase->value] ?? null;
        if (null === $getter) {
            return null;
        }

        $total = 0;
        $auMoinsUneDureeConfiguree = false;
        foreach ($ccps as $ccp) {
            $duree = $ccp->$getter();
            if (null !== $duree) {
                $total += $duree;
                $auMoinsUneDureeConfiguree = true;
            }
        }

        return $auMoinsUneDureeConfiguree ? $total : null;
    }
}
