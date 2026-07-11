<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use App\State\TitreResultatProvider;

/**
 * Résultat global du titre professionnel pour un apprenant, calculé automatiquement
 * à partir des résultats de CCP saisis manuellement par le jury (ValidationCcp).
 */
#[ApiResource(
    operations: [
        new Get(
            uriTemplate: '/session_examens/{sessionId}/apprenants/{apprenantId}/resultat-titre',
            uriVariables: ['sessionId', 'apprenantId'],
            provider: TitreResultatProvider::class,
        ),
    ],
)]
final class TitreResultat
{
    /**
     * @param CcpResultat[] $ccps
     */
    public function __construct(
        public readonly int $sessionId,
        public readonly int $apprenantId,
        public readonly string $resultat,
        public readonly array $ccps,
    ) {
    }
}
