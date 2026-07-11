<?php

namespace App\Controller;

use App\Repository\ApprenantRepository;
use App\Repository\SessionExamenRepository;
use App\Service\EvaluationPdfGenerator;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;

final class EvaluationPdfController extends AbstractController
{
    public function __construct(
        private readonly SessionExamenRepository $sessionExamenRepository,
        private readonly ApprenantRepository $apprenantRepository,
        private readonly EvaluationPdfGenerator $pdfGenerator,
    ) {
    }

    #[Route(
        '/api/session_examens/{sessionId}/apprenants/{apprenantId}/export-pdf',
        name: 'evaluation_pdf_export',
        methods: ['GET'],
    )]
    public function __invoke(int $sessionId, int $apprenantId): Response
    {
        $session = $this->sessionExamenRepository->find($sessionId);
        if (null === $session) {
            throw new NotFoundHttpException('Session non trouvée.');
        }

        $this->denyAccessUnlessGranted('SESSION_ACCESS', $session);

        $apprenant = $this->apprenantRepository->find($apprenantId);
        if (null === $apprenant || !$session->getApprenants()->contains($apprenant)) {
            throw new NotFoundHttpException('Apprenant non trouvé pour cette session.');
        }

        $pdf = $this->pdfGenerator->generate($session, $apprenant);
        $filename = sprintf('evaluation-%s-%s.pdf', $apprenant->getNom(), $apprenant->getPrenom());

        return new Response($pdf, Response::HTTP_OK, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => sprintf('attachment; filename="%s"', $this->sanitizeFilename($filename)),
        ]);
    }

    private function sanitizeFilename(string $filename): string
    {
        return preg_replace('/[^A-Za-z0-9._-]/', '_', $filename) ?? 'evaluation.pdf';
    }
}
