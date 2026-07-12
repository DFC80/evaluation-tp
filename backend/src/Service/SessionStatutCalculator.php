<?php

namespace App\Service;

use App\Entity\SessionExamen;
use App\Enum\StatutSession;

/**
 * Calcule le statut d'affichage d'une session à partir de sa date et de son avancement :
 * - date future : Planifiée
 * - date du jour : En cours
 * - date passée, tous les apprenants ayant atteint la fin de leur évaluation : Clôturée
 * - date passée sinon : Passée
 */
final class SessionStatutCalculator
{
    public function calculer(SessionExamen $session, bool $estTerminee): StatutSession
    {
        $dateSession = $session->getDateSession();
        if (null === $dateSession) {
            return StatutSession::PLANIFIEE;
        }

        $aujourdHui = new \DateTimeImmutable('today');
        $jourSession = $dateSession->setTime(0, 0);

        if ($jourSession > $aujourdHui) {
            return StatutSession::PLANIFIEE;
        }

        if ($jourSession == $aujourdHui) {
            return StatutSession::EN_COURS;
        }

        return $estTerminee ? StatutSession::CLOTUREE : StatutSession::PASSEE;
    }
}
