<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\EvaluationPhase;
use App\Repository\EvaluationPhaseRepository;
use App\Service\PhaseDureeResolver;
use Doctrine\ORM\EntityManagerInterface;

/**
 * @implements ProcessorInterface<EvaluationPhase, EvaluationPhase>
 */
final class EvaluationPhaseProcessor implements ProcessorInterface
{
    public function __construct(
        private readonly ProcessorInterface $persistProcessor,
        private readonly EvaluationPhaseRepository $evaluationPhaseRepository,
        private readonly PhaseDureeResolver $phaseDureeResolver,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        if ($data instanceof EvaluationPhase) {
            $now = new \DateTimeImmutable();

            // Clôt la phase actuellement ouverte (s'il y en a une) en enregistrant le calcul
            // entre sa durée initiale et le temps restant (négatif si dépassement) à cet instant.
            $previous = $this->evaluationPhaseRepository->findOneBy([
                'sessionExamen' => $data->getSessionExamen(),
                'apprenant' => $data->getApprenant(),
                'endedAt' => null,
            ]);

            if (null !== $previous) {
                $pauseEnCoursSecondes = null !== $previous->getPausedAt()
                    ? $now->getTimestamp() - $previous->getPausedAt()->getTimestamp()
                    : 0;
                $elapsedSeconds = $now->getTimestamp() - $previous->getStartedAt()->getTimestamp()
                    - $previous->getDureePauseSecondes() - $pauseEnCoursSecondes;
                $previous->setEndedAt($now);
                $previous->setPausedAt(null);
                if (null !== $previous->getDureeInitialeMinutes()) {
                    $previous->setDureeRestanteSecondes($previous->getDureeInitialeMinutes() * 60 - $elapsedSeconds);
                }
                $this->entityManager->flush();
            }

            $data->setStartedAt($now);
            $data->setDureeInitialeMinutes($this->resolveDureeInitiale($data));
        }

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }

    private function resolveDureeInitiale(EvaluationPhase $data): ?int
    {
        $session = $data->getSessionExamen();
        $apprenant = $data->getApprenant();
        $phase = $data->getPhase();
        if (null === $session || null === $apprenant || null === $phase) {
            return null;
        }

        return $this->phaseDureeResolver->resolve($session, $apprenant, $phase);
    }
}
