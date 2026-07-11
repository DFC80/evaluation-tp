<?php

namespace App\Enum;

enum StatutSession: string
{
    case PLANIFIEE = 'PLANIFIEE';
    case EN_COURS = 'EN_COURS';
    case CLOTUREE = 'CLOTUREE';
}
