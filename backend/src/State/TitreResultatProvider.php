<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\CcpResultat;
use App\ApiResource\TitreResultat;
use App\Entity\User;
use App\Enum\ResultatEvaluation;
use App\Repository\ApprenantRepository;
use App\Repository\SessionExamenRepository;
use App\Repository\ValidationCcpRepository;
use App\Service\ApplicableCcpsResolver;
use App\Service\ResultatTitreCalculator;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * @implements ProviderInterface<TitreResultat>
 */
final class TitreResultatProvider implements ProviderInterface
{
    public function __construct(
        private readonly SessionExamenRepository $sessionExamenRepository,
        private readonly ApprenantRepository $apprenantRepository,
        private readonly ValidationCcpRepository $validationCcpRepository,
        private readonly Security $security,
        private readonly ResultatTitreCalculator $resultatTitreCalculator,
        private readonly ApplicableCcpsResolver $applicableCcpsResolver,
    ) {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): TitreResultat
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

        $validations = $this->validationCcpRepository->findBy([
            'sessionExamen' => $session,
            'apprenant' => $apprenant,
        ]);

        $validationByCcpId = [];
        foreach ($validations as $validation) {
            $validationByCcpId[$validation->getCcp()->getId()] = $validation;
        }

        $ccpResultats = [];
        $resultats = [];
        foreach ($this->applicableCcpsResolver->resolve($session, $apprenant) as $ccp) {
            $validation = $validationByCcpId[$ccp->getId()] ?? null;
            $resultat = $validation?->getResultat() ?? ResultatEvaluation::NON_EVALUE;
            $resultats[] = $resultat;
            $ccpResultats[] = new CcpResultat($ccp->getId(), $ccp->getCode(), $ccp->getIntitule(), $resultat->value);
        }

        return new TitreResultat(
            (int) $session->getId(),
            (int) $apprenant->getId(),
            $this->resultatTitreCalculator->calculer($resultats)->value,
            $ccpResultats,
        );
    }
}
