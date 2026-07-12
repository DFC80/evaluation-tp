<?php

namespace App\Controller;

use App\Entity\EvaluationPhase;
use App\Repository\EvaluationPhaseRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Met en pause / reprend le chronomètre de la phase d'évaluation actuellement ouverte.
 * Le temps passé en pause est exclu du calcul du temps restant.
 */
final class EvaluationPhasePauseController extends AbstractController
{
    public function __construct(
        private readonly EvaluationPhaseRepository $evaluationPhaseRepository,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    #[Route('/api/evaluation_phases/{id}/pause', name: 'evaluation_phase_pause', methods: ['POST'])]
    public function pause(int $id): Response
    {
        $phase = $this->findOpenPhase($id);

        if (null === $phase->getPausedAt()) {
            $phase->setPausedAt(new \DateTimeImmutable());
            $this->entityManager->flush();
        }

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    #[Route('/api/evaluation_phases/{id}/reprendre', name: 'evaluation_phase_reprendre', methods: ['POST'])]
    public function reprendre(int $id): Response
    {
        $phase = $this->findOpenPhase($id);

        $pausedAt = $phase->getPausedAt();
        if (null !== $pausedAt) {
            $secondesEnPause = (new \DateTimeImmutable())->getTimestamp() - $pausedAt->getTimestamp();
            $phase->setDureePauseSecondes($phase->getDureePauseSecondes() + $secondesEnPause);
            $phase->setPausedAt(null);
            $this->entityManager->flush();
        }

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    private function findOpenPhase(int $id): EvaluationPhase
    {
        $phase = $this->evaluationPhaseRepository->find($id);
        if (null === $phase) {
            throw new NotFoundHttpException('Phase non trouvée.');
        }

        $this->denyAccessUnlessGranted('SESSION_ACCESS', $phase->getSessionExamen());

        if (null !== $phase->getEndedAt()) {
            throw new BadRequestHttpException('Cette phase est déjà terminée.');
        }

        return $phase;
    }
}
