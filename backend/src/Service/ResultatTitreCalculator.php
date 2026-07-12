<?php

namespace App\Service;

use App\Enum\ResultatEvaluation;
use App\Enum\ResultatTitre;

final class ResultatTitreCalculator
{
    /**
     * @param ResultatEvaluation[] $resultatsCcp Résultat de chaque CCP du titre pour un apprenant donné.
     */
    public function calculer(array $resultatsCcp): ResultatTitre
    {
        if ([] === $resultatsCcp) {
            return ResultatTitre::EN_ATTENTE;
        }

        // Le résultat du titre n'est déterminé que lorsque le jury a statué sur tous les CCP.
        $nonEvalueCount = count(array_filter($resultatsCcp, static fn (ResultatEvaluation $r) => ResultatEvaluation::NON_EVALUE === $r));
        if ($nonEvalueCount > 0) {
            return ResultatTitre::EN_ATTENTE;
        }

        $acquisCount = count(array_filter($resultatsCcp, static fn (ResultatEvaluation $r) => ResultatEvaluation::ACQUIS === $r));

        if ($acquisCount === count($resultatsCcp)) {
            return ResultatTitre::ACQUISITION_COMPLETE;
        }

        if (0 === $acquisCount) {
            return ResultatTitre::ECHEC;
        }

        return ResultatTitre::ACQUISITION_PARTIELLE;
    }
}
