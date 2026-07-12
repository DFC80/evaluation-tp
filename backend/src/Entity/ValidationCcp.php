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
use App\Repository\ValidationCcpRepository;
use App\State\ValidationCcpProcessor;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Décision manuelle du jury sur l'acquisition d'un CCP par un apprenant, pour une session donnée.
 * Ce résultat n'est jamais déduit automatiquement des évaluations de compétences : c'est une saisie du jury.
 */
#[ORM\Entity(repositoryClass: ValidationCcpRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_VALIDATION_SESSION_APPRENANT_CCP', columns: ['session_examen_id', 'apprenant_id', 'ccp_id'])]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Get(security: "is_granted('SESSION_ACCESS', object.getSessionExamen())"),
        new Post(
            securityPostDenormalize: "is_granted('SESSION_ACCESS', object.getSessionExamen())",
            processor: ValidationCcpProcessor::class,
        ),
        new Patch(
            security: "is_granted('SESSION_ACCESS', object.getSessionExamen())",
            processor: ValidationCcpProcessor::class,
        ),
    ],
    normalizationContext: ['groups' => ['validation_ccp:read']],
    denormalizationContext: ['groups' => ['validation_ccp:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['sessionExamen' => 'exact', 'apprenant' => 'exact', 'ccp' => 'exact'])]
class ValidationCcp
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['validation_ccp:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: SessionExamen::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Groups(['validation_ccp:read', 'validation_ccp:write'])]
    #[Assert\NotNull]
    private ?SessionExamen $sessionExamen = null;

    #[ORM\ManyToOne(targetEntity: Apprenant::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['validation_ccp:read', 'validation_ccp:write'])]
    #[Assert\NotNull]
    private ?Apprenant $apprenant = null;

    #[ORM\ManyToOne(targetEntity: Ccp::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['validation_ccp:read', 'validation_ccp:write'])]
    #[Assert\NotNull]
    private ?Ccp $ccp = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['validation_ccp:read'])]
    private ?User $evaluateur = null;

    #[ORM\Column(length: 20, enumType: ResultatEvaluation::class)]
    #[Groups(['validation_ccp:read', 'validation_ccp:write'])]
    #[Assert\NotNull]
    private ResultatEvaluation $resultat = ResultatEvaluation::NON_EVALUE;

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['validation_ccp:read', 'validation_ccp:write'])]
    private ?string $commentaire = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Groups(['validation_ccp:read'])]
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

    public function getCcp(): ?Ccp
    {
        return $this->ccp;
    }

    public function setCcp(?Ccp $ccp): static
    {
        $this->ccp = $ccp;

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
