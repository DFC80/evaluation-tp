<?php

namespace App\Security\Voter;

use App\Entity\SessionExamen;
use App\Entity\User;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Authorization\Voter\Voter;

/**
 * @extends Voter<'SESSION_ACCESS', SessionExamen>
 */
final class SessionAccessVoter extends Voter
{
    protected function supports(string $attribute, mixed $subject): bool
    {
        return 'SESSION_ACCESS' === $attribute && $subject instanceof SessionExamen;
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token): bool
    {
        $user = $token->getUser();

        if (!$user instanceof User) {
            return false;
        }

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            return true;
        }

        /** @var SessionExamen $session */
        $session = $subject;

        return $session->getJurys()->exists(
            static fn (int $key, User $jury) => $jury->getId() === $user->getId()
        );
    }
}
