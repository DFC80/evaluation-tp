<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use App\Repository\CompetenceRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: CompetenceRepository::class)]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Get(security: "is_granted('ROLE_USER')"),
        new Post(security: "is_granted('ROLE_ADMIN')"),
        new Patch(security: "is_granted('ROLE_ADMIN')"),
        new Delete(security: "is_granted('ROLE_ADMIN')"),
    ],
    normalizationContext: ['groups' => ['competence:read']],
    denormalizationContext: ['groups' => ['competence:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['ccp' => 'exact'])]
class Competence
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['competence:read', 'evaluation:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Groups(['competence:read', 'competence:write', 'evaluation:read'])]
    #[Assert\NotBlank]
    private string $intitule = '';

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['competence:read', 'competence:write'])]
    private ?string $description = null;

    #[ORM\ManyToOne(targetEntity: Ccp::class, inversedBy: 'competences')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['competence:read', 'competence:write', 'evaluation:read'])]
    #[Assert\NotNull]
    private ?Ccp $ccp = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getIntitule(): string
    {
        return $this->intitule;
    }

    public function setIntitule(string $intitule): static
    {
        $this->intitule = $intitule;

        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): static
    {
        $this->description = $description;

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
