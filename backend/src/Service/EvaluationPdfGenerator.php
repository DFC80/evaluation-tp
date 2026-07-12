<?php

namespace App\Service;

use App\Entity\Apprenant;
use App\Entity\EvaluationPhase;
use App\Entity\SessionExamen;
use App\Enum\PhaseEvaluation;
use App\Enum\ResultatEvaluation;
use App\Enum\ResultatTitre;
use App\Repository\EvaluationPhaseRepository;
use App\Repository\EvaluationRepository;
use App\Repository\ValidationCcpRepository;
use Dompdf\Dompdf;
use Dompdf\Options;

final class EvaluationPdfGenerator
{
    private const RESULTAT_EVALUATION_LABELS = [
        ResultatEvaluation::ACQUIS->value => 'Acquis',
        ResultatEvaluation::NON_ACQUIS->value => 'Non acquis',
        ResultatEvaluation::NON_EVALUE->value => 'Non évalué',
    ];

    private const RESULTAT_EVALUATION_COLORS = [
        ResultatEvaluation::ACQUIS->value => '#2b8a3e',
        ResultatEvaluation::NON_ACQUIS->value => '#c92a2a',
        ResultatEvaluation::NON_EVALUE->value => '#868e96',
    ];

    private const RESULTAT_TITRE_LABELS = [
        ResultatTitre::ACQUISITION_COMPLETE->value => 'Acquisition complète',
        ResultatTitre::ACQUISITION_PARTIELLE->value => 'Acquisition partielle',
        ResultatTitre::ECHEC->value => 'Échec',
        ResultatTitre::EN_ATTENTE->value => 'En attente des résultats de CCP',
    ];

    private const RESULTAT_TITRE_COLORS = [
        ResultatTitre::ACQUISITION_COMPLETE->value => '#2b8a3e',
        ResultatTitre::ACQUISITION_PARTIELLE->value => '#e67700',
        ResultatTitre::ECHEC->value => '#c92a2a',
        ResultatTitre::EN_ATTENTE->value => '#495057',
    ];

    private const PHASE_LABELS = [
        PhaseEvaluation::PRESENTATION->value => 'Présentation',
        PhaseEvaluation::ENTRETIEN_TECHNIQUE->value => 'Entretien technique',
        PhaseEvaluation::ENTRETIEN_FINAL->value => 'Entretien final',
        PhaseEvaluation::TERMINEE->value => 'Fin d\'évaluation',
    ];

    public function __construct(
        private readonly EvaluationRepository $evaluationRepository,
        private readonly ValidationCcpRepository $validationCcpRepository,
        private readonly EvaluationPhaseRepository $evaluationPhaseRepository,
        private readonly ResultatTitreCalculator $resultatTitreCalculator,
        private readonly ApplicableCcpsResolver $applicableCcpsResolver,
    ) {
    }

    public function generate(SessionExamen $session, Apprenant $apprenant): string
    {
        $html = $this->buildHtml($session, $apprenant);

        $options = new Options();
        $options->set('isRemoteEnabled', false);
        $options->set('defaultFont', 'DejaVu Sans');

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return $dompdf->output();
    }

    private function buildHtml(SessionExamen $session, Apprenant $apprenant): string
    {
        $titre = $session->getTitreProfessionnel();

        $evaluations = $this->evaluationRepository->findBy(['sessionExamen' => $session, 'apprenant' => $apprenant]);
        $evaluationByCompetenceId = [];
        foreach ($evaluations as $evaluation) {
            $evaluationByCompetenceId[$evaluation->getCompetence()->getId()] = $evaluation;
        }

        $validations = $this->validationCcpRepository->findBy(['sessionExamen' => $session, 'apprenant' => $apprenant]);
        $validationByCcpId = [];
        foreach ($validations as $validation) {
            $validationByCcpId[$validation->getCcp()->getId()] = $validation;
        }

        $resultatsCcp = [];
        $ccpSections = '';
        foreach ($this->applicableCcpsResolver->resolve($session, $apprenant) as $ccp) {
            $validation = $validationByCcpId[$ccp->getId()] ?? null;
            $resultatCcp = $validation?->getResultat() ?? ResultatEvaluation::NON_EVALUE;
            $resultatsCcp[] = $resultatCcp;

            $competenceRows = '';
            foreach ($ccp->getCompetences() as $competence) {
                $evaluation = $evaluationByCompetenceId[$competence->getId()] ?? null;
                $resultatCompetence = $evaluation?->getResultat() ?? ResultatEvaluation::NON_EVALUE;
                $competenceRows .= sprintf(
                    '<tr><td class="competence">%s</td><td>%s</td></tr>',
                    $this->escape($competence->getIntitule()),
                    $this->badge(self::RESULTAT_EVALUATION_LABELS[$resultatCompetence->value], self::RESULTAT_EVALUATION_COLORS[$resultatCompetence->value]),
                );
                if ($evaluation?->getCommentaire()) {
                    $competenceRows .= sprintf(
                        '<tr><td colspan="2" class="competence-commentaire">%s</td></tr>',
                        $this->escape($evaluation->getCommentaire()),
                    );
                }
            }

            $ccpSections .= sprintf(
                '<div class="ccp"><table class="ccp-header"><tr><td class="ccp-title">%s — %s</td><td class="ccp-badge">%s</td></tr></table>%s<table class="competences">%s</table></div>',
                $this->escape($ccp->getCode()),
                $this->escape($ccp->getIntitule()),
                $this->badge(self::RESULTAT_EVALUATION_LABELS[$resultatCcp->value], self::RESULTAT_EVALUATION_COLORS[$resultatCcp->value]),
                $validation?->getCommentaire() ? sprintf('<p class="commentaire">%s</p>', $this->escape($validation->getCommentaire())) : '',
                $competenceRows,
            );
        }

        $resultatTitre = $this->resultatTitreCalculator->calculer($resultatsCcp);
        $phaseHistorySection = $this->buildPhaseHistorySection($session, $apprenant);

        return sprintf(
            '<!DOCTYPE html><html><head><meta charset="utf-8"><style>%s</style></head><body>%s</body></html>',
            $this->css(),
            $this->body($session, $apprenant, $titre?->getCode() ?? '', $titre?->getIntitule() ?? '', $resultatTitre, $phaseHistorySection, $ccpSections),
        );
    }

    private function body(SessionExamen $session, Apprenant $apprenant, string $titreCode, string $titreIntitule, ResultatTitre $resultatTitre, string $phaseHistorySection, string $ccpSections): string
    {
        return sprintf(
            '<h1>Procès-verbal d\'évaluation</h1>
            <table class="entete">
                <tr><td class="label">Titre professionnel</td><td>%s — %s</td></tr>
                <tr><td class="label">Session</td><td>%s%s</td></tr>
                <tr><td class="label">Apprenant</td><td>%s %s</td></tr>
            </table>
            <div class="resultat-global">
                <span class="resultat-global-label">Résultat global du titre</span>
                %s
            </div>
            %s
            <h2>Détail par CCP</h2>
            %s
            <p class="footer">Document généré le %s.</p>',
            $this->escape($titreCode),
            $this->escape($titreIntitule),
            $this->escape($session->getDateSession()?->format('d/m/Y à H:i') ?? '—'),
            $session->getLieu() ? ' — '.$this->escape($session->getLieu()->getNom()) : '',
            $this->escape($apprenant->getPrenom()),
            $this->escape($apprenant->getNom()),
            $this->badge(self::RESULTAT_TITRE_LABELS[$resultatTitre->value], self::RESULTAT_TITRE_COLORS[$resultatTitre->value], true),
            $phaseHistorySection,
            $ccpSections,
            (new \DateTimeImmutable())->format('d/m/Y à H:i'),
        );
    }

    private function buildPhaseHistorySection(SessionExamen $session, Apprenant $apprenant): string
    {
        $phases = $this->evaluationPhaseRepository->findBy(
            ['sessionExamen' => $session, 'apprenant' => $apprenant],
            ['startedAt' => 'ASC'],
        );
        $historique = array_filter($phases, static fn (EvaluationPhase $phase) => null !== $phase->getEndedAt());

        if ([] === $historique) {
            return '';
        }

        $rows = '';
        foreach ($historique as $phase) {
            $rows .= sprintf(
                '<tr><td>%s</td><td>%s</td></tr>',
                $this->escape(self::PHASE_LABELS[$phase->getPhase()->value] ?? $phase->getPhase()->value),
                $this->formatPhaseDuree($phase),
            );
        }

        return sprintf(
            '<h2>Chronologie de l\'évaluation</h2><table class="phases">%s</table>',
            $rows,
        );
    }

    private function formatPhaseDuree(EvaluationPhase $phase): string
    {
        if (null === $phase->getDureeInitialeMinutes()) {
            return PhaseEvaluation::TERMINEE === $phase->getPhase() ? '—' : 'Durée non configurée';
        }

        if (null === $phase->getDureeRestanteSecondes()) {
            return sprintf('%d min prévues', $phase->getDureeInitialeMinutes());
        }

        $secondes = $phase->getDureeRestanteSecondes();
        $formatted = $this->formatMinutesSecondes(abs($secondes));

        return $secondes < 0
            ? sprintf('%d min prévues — dépassement de %s', $phase->getDureeInitialeMinutes(), $formatted)
            : sprintf('%d min prévues — %s restantes', $phase->getDureeInitialeMinutes(), $formatted);
    }

    private function formatMinutesSecondes(int $totalSecondes): string
    {
        return sprintf('%02d:%02d', intdiv($totalSecondes, 60), $totalSecondes % 60);
    }

    private function badge(string $label, string $color, bool $large = false): string
    {
        return sprintf('<span class="badge%s" style="background-color:%s">%s</span>', $large ? ' badge-lg' : '', $color, $this->escape($label));
    }

    private function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
    }

    private function css(): string
    {
        return <<<CSS
            body { font-family: "DejaVu Sans", sans-serif; color: #1a1b1e; font-size: 12px; }
            h1 { font-size: 20px; margin: 0 0 16px; border-bottom: 2px solid #1a1b1e; padding-bottom: 8px; }
            h2 { font-size: 15px; margin: 24px 0 10px; }
            table.entete { width: 100%; margin-bottom: 16px; }
            table.entete td { padding: 3px 0; }
            table.entete td.label { width: 140px; color: #495057; font-weight: bold; }
            .resultat-global { background: #f1f3f5; border-radius: 4px; padding: 10px 14px; margin-bottom: 8px; }
            .resultat-global-label { font-weight: bold; margin-right: 10px; }
            .badge { display: inline-block; color: #fff; border-radius: 12px; padding: 2px 10px; font-size: 11px; font-weight: bold; }
            .badge-lg { font-size: 13px; padding: 4px 14px; }
            .ccp { border: 1px solid #dee2e6; border-radius: 4px; padding: 10px 14px; margin-bottom: 10px; page-break-inside: avoid; }
            table.ccp-header { width: 100%; margin-bottom: 6px; }
            .ccp-title { font-weight: bold; font-size: 13px; padding-right: 10px; }
            .ccp-badge { width: 1%; white-space: nowrap; vertical-align: top; text-align: right; }
            .commentaire { color: #495057; font-style: italic; margin: 4px 0 8px; }
            table.competences { width: 100%; border-collapse: collapse; }
            table.competences td { padding: 4px 6px; border-top: 1px solid #f1f3f5; }
            table.competences td.competence { width: 75%; }
            table.competences td.competence-commentaire { padding: 0 6px 6px; border-top: none; color: #495057; font-style: italic; font-size: 11px; }
            table.phases { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
            table.phases td { padding: 4px 6px; border-top: 1px solid #f1f3f5; }
            table.phases td:first-child { width: 40%; font-weight: bold; }
            .footer { margin-top: 24px; color: #868e96; font-size: 10px; }
            CSS;
    }
}
