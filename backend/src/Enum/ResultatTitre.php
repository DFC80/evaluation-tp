<?php

namespace App\Enum;

enum ResultatTitre: string
{
    case ACQUISITION_COMPLETE = 'ACQUISITION_COMPLETE';
    case ACQUISITION_PARTIELLE = 'ACQUISITION_PARTIELLE';
    case ECHEC = 'ECHEC';
    case EN_ATTENTE = 'EN_ATTENTE';
}
