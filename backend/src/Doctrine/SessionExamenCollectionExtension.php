<?php

namespace App\Doctrine;

use ApiPlatform\Doctrine\Orm\Extension\QueryCollectionExtensionInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use ApiPlatform\Metadata\Operation;
use App\Entity\SessionExamen;
use App\Entity\User;
use Doctrine\ORM\QueryBuilder;
use Symfony\Bundle\SecurityBundle\Security;

final class SessionExamenCollectionExtension implements QueryCollectionExtensionInterface
{
    public function __construct(private readonly Security $security)
    {
    }

    public function applyToCollection(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass, ?Operation $operation = null, array $context = []): void
    {
        if (SessionExamen::class !== $resourceClass) {
            return;
        }

        if ($this->security->isGranted('ROLE_ADMIN')) {
            return;
        }

        $user = $this->security->getUser();

        if (!$user instanceof User) {
            $queryBuilder->andWhere('1 = 0');

            return;
        }

        // Uses an EXISTS subquery (rather than a JOIN on the main query) so that the
        // filter does not interfere with eager-loading of the "jurys"/"apprenants"
        // collections used for serialization (a JOIN on the same association would
        // otherwise silently truncate those collections to the matching row).
        $rootAlias = $queryBuilder->getRootAliases()[0];
        $sessionAlias = $queryNameGenerator->generateJoinAlias('sub_session');
        $juryAlias = $queryNameGenerator->generateJoinAlias('sub_jury');

        $subQueryBuilder = $queryBuilder->getEntityManager()->createQueryBuilder();
        $subQueryBuilder
            ->select('1')
            ->from(SessionExamen::class, $sessionAlias)
            ->join(sprintf('%s.jurys', $sessionAlias), $juryAlias)
            ->where(sprintf('%s = %s', $sessionAlias, $rootAlias))
            ->andWhere(sprintf('%s = :current_user', $juryAlias));

        $queryBuilder
            ->andWhere($queryBuilder->expr()->exists($subQueryBuilder->getDQL()))
            ->setParameter('current_user', $user);
    }
}
