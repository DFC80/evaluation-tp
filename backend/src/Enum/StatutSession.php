<?php

namespace App\Enum;

enum StatutSession: string
{
    case PLANIFIEE = 'PLANIFIEE';
    case EN_COURS = 'EN_COURS';
    // Date passée mais tous les apprenants n'ont pas atteint la fin de leur évaluation.
    case PASSEE = 'PASSEE';
    case CLOTUREE = 'CLOTUREE';
}
