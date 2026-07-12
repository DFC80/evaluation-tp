<?php

namespace App\Controller;

use App\Enum\PhaseEvaluation;
use App\Repository\ApprenantRepository;
use App\Repository\EvaluationPhaseRepository;
use App\Repository\SessionExamenRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Annule la clôture de l'évaluation (phase "Fin d'évaluation") d'un apprenant : supprime cette
 * phase et rouvre la précédente, en comptant le temps passé clôturée comme du temps de pause
 * pour ne pas fausser le chronomètre restant. Sans effet si l'évaluation n'est pas clôturée.
 */
final class EvaluationReopenController extends AbstractController
{
    public function __construct(
        private readonly SessionExamenRepository $sessionExamenRepository,
        private readonly ApprenantRepository $apprenantRepository,
        private readonly EvaluationPhaseRepository $evaluationPhaseRepository,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    #[Route('/api/session_examens/{sessionId}/apprenants/{apprenantId}/reouvrir-evaluation', name: 'evaluation_reopen', methods: ['POST'])]
    public function __invoke(int $sessionId, int $apprenantId): Response
    {
        $session = $this->sessionExamenRepository->find($sessionId);
        if (null === $session) {
            throw new NotFoundHttpException('Session non trouvée.');
        }

        $this->denyAccessUnlessGranted('SESSION_ACCESS', $session);

        $apprenant = $this->apprenantRepository->find($apprenantId);
        if (null === $apprenant || !$session->getApprenants()->contains($apprenant)) {
            throw new NotFoundHttpException('Apprenant non trouvé pour cette session.');
        }

        $current = $this->evaluationPhaseRepository->findOneBy([
            'sessionExamen' => $session,
            'apprenant' => $apprenant,
            'endedAt' => null,
        ]);

        if (null === $current || PhaseEvaluation::TERMINEE !== $current->getPhase()) {
            return new Response(null, Response::HTTP_NO_CONTENT);
        }

        $previous = $this->evaluationPhaseRepository->createQueryBuilder('p')
            ->where('p.sessionExamen = :session')
            ->andWhere('p.apprenant = :apprenant')
            ->andWhere('p.id != :current')
            ->andWhere('p.endedAt IS NOT NULL')
            ->setParameter('session', $session)
            ->setParameter('apprenant', $apprenant)
            ->setParameter('current', $current->getId())
            ->orderBy('p.endedAt', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();

        if (null !== $previous) {
            $gapSecondes = (new \DateTimeImmutable())->getTimestamp() - $previous->getEndedAt()->getTimestamp();
            $previous->setDureePauseSecondes($previous->getDureePauseSecondes() + $gapSecondes);
            $previous->setEndedAt(null);
            $previous->setDureeRestanteSecondes(null);
            $previous->setPausedAt(null);
        }

        $this->entityManager->remove($current);
        $this->entityManager->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }
}
