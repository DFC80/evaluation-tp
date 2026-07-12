<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use App\State\DureesPhasesProvider;

/**
 * Durées prévues des phases de l'évaluation orale (présentation, entretien technique, entretien
 * final) pour un apprenant, calculées à partir du titre et des CCP sélectionnés — voir
 * PhaseDureeResolver. Ne reflète pas nécessairement la phase en cours : c'est une prévision
 * affichée avant/pendant l'évaluation, indépendamment de l'historique déjà enregistré.
 */
#[ApiResource(
    operations: [
        new Get(
            uriTemplate: '/session_examens/{sessionId}/apprenants/{apprenantId}/durees-phases',
            uriVariables: ['sessionId', 'apprenantId'],
            provider: DureesPhasesProvider::class,
        ),
    ],
)]
final class DureesPhases
{
    public function __construct(
        public readonly int $sessionId,
        public readonly int $apprenantId,
        public readonly ?int $presentation,
        public readonly ?int $entretienTechnique,
        public readonly ?int $entretienFinal,
    ) {
    }
}
