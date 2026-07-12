<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use App\Enum\ResultatEvaluation;
use App\Repository\EvaluationRepository;
use App\State\EvaluationProcessor;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: EvaluationRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_EVAL_SESSION_APPRENANT_COMPETENCE', columns: ['session_examen_id', 'apprenant_id', 'competence_id'])]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Get(security: "is_granted('SESSION_ACCESS', object.getSessionExamen())"),
        new Post(
            securityPostDenormalize: "is_granted('SESSION_ACCESS', object.getSessionExamen())",
            processor: EvaluationProcessor::class,
        ),
        new Patch(
            security: "is_granted('SESSION_ACCESS', object.getSessionExamen())",
            processor: EvaluationProcessor::class,
        ),
    ],
    normalizationContext: ['groups' => ['evaluation:read']],
    denormalizationContext: ['groups' => ['evaluation:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['sessionExamen' => 'exact', 'apprenant' => 'exact', 'competence' => 'exact'])]
class Evaluation
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['evaluation:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: SessionExamen::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Groups(['evaluation:read', 'evaluation:write'])]
    #[Assert\NotNull]
    private ?SessionExamen $sessionExamen = null;

    #[ORM\ManyToOne(targetEntity: Apprenant::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['evaluation:read', 'evaluation:write'])]
    #[Assert\NotNull]
    private ?Apprenant $apprenant = null;

    #[ORM\ManyToOne(targetEntity: Competence::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['evaluation:read', 'evaluation:write'])]
    #[Assert\NotNull]
    private ?Competence $competence = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['evaluation:read'])]
    private ?User $evaluateur = null;

    #[ORM\Column(length: 20, enumType: ResultatEvaluation::class)]
    #[Groups(['evaluation:read', 'evaluation:write'])]
    #[Assert\NotNull]
    private ResultatEvaluation $resultat = ResultatEvaluation::NON_EVALUE;

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['evaluation:read', 'evaluation:write'])]
    private ?string $commentaire = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Groups(['evaluation:read'])]
    private ?\DateTimeImmutable $evaluatedAt = null;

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

    public function getCompetence(): ?Competence
    {
        return $this->competence;
    }

    public function setCompetence(?Competence $competence): static
    {
        $this->competence = $competence;

        return $this;
    }

    public function getEvaluateur(): ?User
    {
        return $this->evaluateur;
    }

    public function setEvaluateur(?User $evaluateur): static
    {
        $this->evaluateur = $evaluateur;

        return $this;
    }

    public function getResultat(): ResultatEvaluation
    {
        return $this->resultat;
    }

    public function setResultat(ResultatEvaluation $resultat): static
    {
        $this->resultat = $resultat;

        return $this;
    }

    public function getCommentaire(): ?string
    {
        return $this->commentaire;
    }

    public function setCommentaire(?string $commentaire): static
    {
        $this->commentaire = $commentaire;

        return $this;
    }

    public function getEvaluatedAt(): ?\DateTimeImmutable
    {
        return $this->evaluatedAt;
    }

    public function setEvaluatedAt(?\DateTimeImmutable $evaluatedAt): static
    {
        $this->evaluatedAt = $evaluatedAt;

        return $this;
    }
}
