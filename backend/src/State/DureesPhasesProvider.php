<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\DureesPhases;
use App\Entity\User;
use App\Enum\PhaseEvaluation;
use App\Repository\ApprenantRepository;
use App\Repository\SessionExamenRepository;
use App\Service\PhaseDureeResolver;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * @implements ProviderInterface<DureesPhases>
 */
final class DureesPhasesProvider implements ProviderInterface
{
    public function __construct(
        private readonly SessionExamenRepository $sessionExamenRepository,
        private readonly ApprenantRepository $apprenantRepository,
        private readonly Security $security,
        private readonly PhaseDureeResolver $phaseDureeResolver,
    ) {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): DureesPhases
    {
        $session = $this->sessionExamenRepository->find($uriVariables['sessionId'] ?? null);
        if (null === $session) {
            throw new NotFoundHttpException('Session non trouvée.');
        }

        $user = $this->security->getUser();
        $isAssignedJury = $user instanceof User && $session->getJurys()->exists(
            static fn (int $key, User $jury) => $jury->getId() === $user->getId()
        );

        if (!$this->security->isGranted('ROLE_ADMIN') && !$isAssignedJury) {
            throw new AccessDeniedHttpException("Vous n'êtes pas jury sur cette session.");
        }

        $apprenant = $this->apprenantRepository->find($uriVariables['apprenantId'] ?? null);
        if (null === $apprenant || !$session->getApprenants()->contains($apprenant)) {
            throw new NotFoundHttpException('Apprenant non trouvé pour cette session.');
        }

        return new DureesPhases(
            (int) $session->getId(),
            (int) $apprenant->getId(),
            $this->phaseDureeResolver->resolve($session, $apprenant, PhaseEvaluation::PRESENTATION),
            $this->phaseDureeResolver->resolve($session, $apprenant, PhaseEvaluation::ENTRETIEN_TECHNIQUE),
            $this->phaseDureeResolver->resolve($session, $apprenant, PhaseEvaluation::ENTRETIEN_FINAL),
        );
    }
}
