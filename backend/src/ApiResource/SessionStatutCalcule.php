<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use App\State\SessionStatutCalculeProvider;

/**
 * Statut d'affichage d'une session, calculé automatiquement à partir de sa date et de
 * son avancement (voir SessionStatutCalculator). Distinct du champ `statut` de SessionExamen,
 * que l'administrateur peut continuer à définir manuellement.
 */
#[ApiResource(
    operations: [
        new Get(
            uriTemplate: '/session_examens/{sessionId}/statut-calcule',
            uriVariables: ['sessionId'],
            provider: SessionStatutCalculeProvider::class,
        ),
    ],
)]
final class SessionStatutCalcule
{
    public function __construct(
        public readonly int $sessionId,
        public readonly string $statut,
    ) {
    }
}
