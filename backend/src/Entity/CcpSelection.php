<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use App\Repository\CcpSelectionRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Marque un CCP comme faisant partie de ceux à présenter par un apprenant donné, pour une session donnée.
 * Géré par l'administrateur. En l'absence de sélection pour un couple (session, apprenant), tous les CCP
 * du titre sont considérés à présenter (comportement par défaut, rétrocompatible).
 */
#[ORM\Entity(repositoryClass: CcpSelectionRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_CCP_SELECTION_SESSION_APPRENANT_CCP', columns: ['session_examen_id', 'apprenant_id', 'ccp_id'])]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Post(security: "is_granted('ROLE_ADMIN')"),
        new Delete(security: "is_granted('ROLE_ADMIN')"),
    ],
    normalizationContext: ['groups' => ['ccp_selection:read']],
    denormalizationContext: ['groups' => ['ccp_selection:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['sessionExamen' => 'exact', 'apprenant' => 'exact', 'ccp' => 'exact'])]
class CcpSelection
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['ccp_selection:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: SessionExamen::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Groups(['ccp_selection:read', 'ccp_selection:write'])]
    #[Assert\NotNull]
    private ?SessionExamen $sessionExamen = null;

    #[ORM\ManyToOne(targetEntity: Apprenant::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['ccp_selection:read', 'ccp_selection:write'])]
    #[Assert\NotNull]
    private ?Apprenant $apprenant = null;

    #[ORM\ManyToOne(targetEntity: Ccp::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['ccp_selection:read', 'ccp_selection:write'])]
    #[Assert\NotNull]
    private ?Ccp $ccp = null;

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
}
