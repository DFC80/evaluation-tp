<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\SessionStatutCalcule;
use App\Entity\User;
use App\Repository\SessionExamenRepository;
use App\Service\SessionCompletionChecker;
use App\Service\SessionStatutCalculator;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * @implements ProviderInterface<SessionStatutCalcule>
 */
final class SessionStatutCalculeProvider implements ProviderInterface
{
    public function __construct(
        private readonly SessionExamenRepository $sessionExamenRepository,
        private readonly Security $security,
        private readonly SessionStatutCalculator $sessionStatutCalculator,
        private readonly SessionCompletionChecker $sessionCompletionChecker,
    ) {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): SessionStatutCalcule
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

        $estTerminee = $this->sessionCompletionChecker->estTerminee($session);
        $statut = $this->sessionStatutCalculator->calculer($session, $estTerminee);

        return new SessionStatutCalcule((int) $session->getId(), $statut->value);
    }
}
