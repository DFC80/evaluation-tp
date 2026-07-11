<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\CcpResultat;
use App\ApiResource\TitreResultat;
use App\Entity\User;
use App\Enum\ResultatEvaluation;
use App\Enum\ResultatTitre;
use App\Repository\ApprenantRepository;
use App\Repository\SessionExamenRepository;
use App\Repository\ValidationCcpRepository;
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
        foreach ($session->getTitreProfessionnel()?->getCcps() ?? [] as $ccp) {
            $validation = $validationByCcpId[$ccp->getId()] ?? null;
            $resultat = $validation?->getResultat() ?? ResultatEvaluation::NON_EVALUE;
            $resultats[] = $resultat;
            $ccpResultats[] = new CcpResultat($ccp->getId(), $ccp->getCode(), $ccp->getIntitule(), $resultat->value);
        }

        return new TitreResultat(
            (int) $session->getId(),
            (int) $apprenant->getId(),
            $this->computeResultatTitre($resultats)->value,
            $ccpResultats,
        );
    }

    /**
     * @param ResultatEvaluation[] $resultats
     */
    private function computeResultatTitre(array $resultats): ResultatTitre
    {
        if ([] === $resultats) {
            return ResultatTitre::EN_ATTENTE;
        }

        // Le résultat du titre n'est déterminé que lorsque le jury a statué sur tous les CCP.
        $nonEvalueCount = count(array_filter($resultats, static fn (ResultatEvaluation $r) => ResultatEvaluation::NON_EVALUE === $r));
        if ($nonEvalueCount > 0) {
            return ResultatTitre::EN_ATTENTE;
        }

        $acquisCount = count(array_filter($resultats, static fn (ResultatEvaluation $r) => ResultatEvaluation::ACQUIS === $r));

        if ($acquisCount === count($resultats)) {
            return ResultatTitre::ACQUISITION_COMPLETE;
        }

        if (0 === $acquisCount) {
            return ResultatTitre::ECHEC;
        }

        return ResultatTitre::ACQUISITION_PARTIELLE;
    }
}
