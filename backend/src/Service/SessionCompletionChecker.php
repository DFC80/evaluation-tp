<?php

namespace App\Service;

use App\Entity\SessionExamen;
use App\Enum\PhaseEvaluation;
use App\Repository\EvaluationPhaseRepository;

/**
 * Détermine si tous les apprenants d'une session ont atteint la phase de fin d'évaluation.
 */
final class SessionCompletionChecker
{
    public function __construct(private readonly EvaluationPhaseRepository $evaluationPhaseRepository)
    {
    }

    public function estTerminee(SessionExamen $session): bool
    {
        $apprenants = $session->getApprenants();
        if ($apprenants->isEmpty()) {
            return false;
        }

        foreach ($apprenants as $apprenant) {
            $phaseTerminee = $this->evaluationPhaseRepository->findOneBy([
                'sessionExamen' => $session,
                'apprenant' => $apprenant,
                'phase' => PhaseEvaluation::TERMINEE,
            ]);

            if (null === $phaseTerminee) {
                return false;
            }
        }

        return true;
    }
}
