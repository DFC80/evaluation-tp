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
use App\Repository\TitreProfessionnelRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: TitreProfessionnelRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_TITRE_CODE', columns: ['code'])]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Get(security: "is_granted('ROLE_USER')"),
        new Post(security: "is_granted('ROLE_ADMIN')"),
        new Patch(security: "is_granted('ROLE_ADMIN')"),
        new Delete(security: "is_granted('ROLE_ADMIN')"),
    ],
    normalizationContext: ['groups' => ['titre:read']],
    denormalizationContext: ['groups' => ['titre:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['code' => 'partial', 'intitule' => 'partial'])]
class TitreProfessionnel
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['titre:read', 'ccp:read', 'session:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 50)]
    #[Groups(['titre:read', 'titre:write', 'ccp:read', 'session:read'])]
    #[Assert\NotBlank]
    private string $code = '';

    #[ORM\Column(length: 255)]
    #[Groups(['titre:read', 'titre:write', 'ccp:read', 'session:read'])]
    #[Assert\NotBlank]
    private string $intitule = '';

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['titre:read', 'titre:write'])]
    private ?string $description = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['titre:read', 'titre:write'])]
    #[Assert\PositiveOrZero]
    private ?int $dureePresentationMinutes = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['titre:read', 'titre:write'])]
    #[Assert\PositiveOrZero]
    private ?int $dureeEntretienTechniqueMinutes = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['titre:read', 'titre:write'])]
    #[Assert\PositiveOrZero]
    private ?int $dureeEntretienFinalMinutes = null;

    #[ORM\Column]
    #[Groups(['titre:read', 'titre:write'])]
    private bool $actif = true;

    /** @var Collection<int, Ccp> */
    #[ORM\OneToMany(targetEntity: Ccp::class, mappedBy: 'titreProfessionnel', cascade: ['remove'], orphanRemoval: true)]
    private Collection $ccps;

    public function __construct()
    {
        $this->ccps = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCode(): string
    {
        return $this->code;
    }

    public function setCode(string $code): static
    {
        $this->code = $code;

        return $this;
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

    public function getDureePresentationMinutes(): ?int
    {
        return $this->dureePresentationMinutes;
    }

    public function setDureePresentationMinutes(?int $dureePresentationMinutes): static
    {
        $this->dureePresentationMinutes = $dureePresentationMinutes;

        return $this;
    }

    public function getDureeEntretienTechniqueMinutes(): ?int
    {
        return $this->dureeEntretienTechniqueMinutes;
    }

    public function setDureeEntretienTechniqueMinutes(?int $dureeEntretienTechniqueMinutes): static
    {
        $this->dureeEntretienTechniqueMinutes = $dureeEntretienTechniqueMinutes;

        return $this;
    }

    public function getDureeEntretienFinalMinutes(): ?int
    {
        return $this->dureeEntretienFinalMinutes;
    }

    public function setDureeEntretienFinalMinutes(?int $dureeEntretienFinalMinutes): static
    {
        $this->dureeEntretienFinalMinutes = $dureeEntretienFinalMinutes;

        return $this;
    }

    public function isActif(): bool
    {
        return $this->actif;
    }

    public function setActif(bool $actif): static
    {
        $this->actif = $actif;

        return $this;
    }

    /** @return Collection<int, Ccp> */
    public function getCcps(): Collection
    {
        return $this->ccps;
    }
}
