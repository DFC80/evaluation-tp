<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use App\Enum\PhaseEvaluation;
use App\Repository\EvaluationPhaseRepository;
use App\State\EvaluationPhaseProcessor;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Historique des phases de l'évaluation orale d'un apprenant (présentation, entretien technique,
 * entretien final), partagé entre tous les jurys de la session. Chaque changement de phase crée
 * une nouvelle ligne et clôt la précédente (endedAt renseigné), en enregistrant le calcul entre
 * sa durée initiale configurée et le temps restant (négatif en cas de dépassement) à cet instant.
 * La phase en cours est la ligne dont endedAt est encore null.
 */
#[ORM\Entity(repositoryClass: EvaluationPhaseRepository::class)]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Post(
            securityPostDenormalize: "is_granted('SESSION_ACCESS', object.getSessionExamen())",
            processor: EvaluationPhaseProcessor::class,
        ),
    ],
    normalizationContext: ['groups' => ['evaluation_phase:read']],
    denormalizationContext: ['groups' => ['evaluation_phase:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['sessionExamen' => 'exact', 'apprenant' => 'exact'])]
class EvaluationPhase
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['evaluation_phase:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: SessionExamen::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Groups(['evaluation_phase:read', 'evaluation_phase:write'])]
    #[Assert\NotNull]
    private ?SessionExamen $sessionExamen = null;

    #[ORM\ManyToOne(targetEntity: Apprenant::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['evaluation_phase:read', 'evaluation_phase:write'])]
    #[Assert\NotNull]
    private ?Apprenant $apprenant = null;

    #[ORM\Column(length: 30, enumType: PhaseEvaluation::class)]
    #[Groups(['evaluation_phase:read', 'evaluation_phase:write'])]
    #[Assert\NotNull]
    private ?PhaseEvaluation $phase = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Groups(['evaluation_phase:read'])]
    private ?\DateTimeImmutable $startedAt = null;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    #[Groups(['evaluation_phase:read'])]
    private ?\DateTimeImmutable $endedAt = null;

    /** Durée configurée pour cette phase au moment où elle a démarré (snapshot, en minutes). */
    #[ORM\Column(nullable: true)]
    #[Groups(['evaluation_phase:read'])]
    private ?int $dureeInitialeMinutes = null;

    /** Temps restant (négatif si dépassement) au moment où le jury a quitté cette phase, en secondes. */
    #[ORM\Column(nullable: true)]
    #[Groups(['evaluation_phase:read'])]
    private ?int $dureeRestanteSecondes = null;

    /** Renseigné pendant que le chronomètre est en pause ; null quand il tourne. */
    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    #[Groups(['evaluation_phase:read'])]
    private ?\DateTimeImmutable $pausedAt = null;

    /** Cumul du temps déjà passé en pause sur cette phase (hors pause en cours), en secondes. */
    #[ORM\Column]
    #[Groups(['evaluation_phase:read'])]
    private int $dureePauseSecondes = 0;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSessionExamen(): ?SessionExamen
    {
        return $this->sessionExamen;
    }

    public function setSessionExamen(?SessionExamen $sessionExamen): static
    {
        $this->sessionExamen = $sessionExamen;

        return $this;
    }

    public function getApprenant(): ?Apprenant
    {
        return $this->apprenant;
    }

    public function setApprenant(?Apprenant $apprenant): static
    {
        $this->apprenant = $apprenant;

        return $this;
    }

    public function getPhase(): ?PhaseEvaluation
    {
        return $this->phase;
    }

    public function setPhase(?PhaseEvaluation $phase): static
    {
        $this->phase = $phase;

        return $this;
    }

    public function getStartedAt(): ?\DateTimeImmutable
    {
        return $this->startedAt;
    }

    public function setStartedAt(?\DateTimeImmutable $startedAt): static
    {
        $this->startedAt = $startedAt;

        return $this;
    }

    public function getEndedAt(): ?\DateTimeImmutable
    {
        return $this->endedAt;
    }

    public function setEndedAt(?\DateTimeImmutable $endedAt): static
    {
        $this->endedAt = $endedAt;

        return $this;
    }

    public function getDureeInitialeMinutes(): ?int
    {
        return $this->dureeInitialeMinutes;
    }

    public function setDureeInitialeMinutes(?int $dureeInitialeMinutes): static
    {
        $this->dureeInitialeMinutes = $dureeInitialeMinutes;

        return $this;
    }

    public function getDureeRestanteSecondes(): ?int
    {
        return $this->dureeRestanteSecondes;
    }

    public function setDureeRestanteSecondes(?int $dureeRestanteSecondes): static
    {
        $this->dureeRestanteSecondes = $dureeRestanteSecondes;

        return $this;
    }

    public function getPausedAt(): ?\DateTimeImmutable
    {
        return $this->pausedAt;
    }

    public function setPausedAt(?\DateTimeImmutable $pausedAt): static
    {
        $this->pausedAt = $pausedAt;

        return $this;
    }

    public function getDureePauseSecondes(): int
    {
        return $this->dureePauseSecondes;
    }

    public function setDureePauseSecondes(int $dureePauseSecondes): static
    {
        $this->dureePauseSecondes = $dureePauseSecondes;

        return $this;
    }
}
