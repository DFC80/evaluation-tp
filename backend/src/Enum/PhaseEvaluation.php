<?php

namespace App\Enum;

enum PhaseEvaluation: string
{
    case PRESENTATION = 'PRESENTATION';
    case ENTRETIEN_TECHNIQUE = 'ENTRETIEN_TECHNIQUE';
    case ENTRETIEN_FINAL = 'ENTRETIEN_FINAL';
    // Marque la fin de l'évaluation orale : clôt le chronomètre en cours sans en redémarrer un nouveau.
    case TERMINEE = 'TERMINEE';
}
