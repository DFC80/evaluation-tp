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
use App\Repository\CcpRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: CcpRepository::class)]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Get(security: "is_granted('ROLE_USER')"),
        new Post(security: "is_granted('ROLE_ADMIN')"),
        new Patch(security: "is_granted('ROLE_ADMIN')"),
        new Delete(security: "is_granted('ROLE_ADMIN')"),
    ],
    normalizationContext: ['groups' => ['ccp:read']],
    denormalizationContext: ['groups' => ['ccp:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['titreProfessionnel' => 'exact'])]
class Ccp
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['ccp:read', 'competence:read', 'session:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 50)]
    #[Groups(['ccp:read', 'ccp:write', 'competence:read'])]
    #[Assert\NotBlank]
    private string $code = '';

    #[ORM\Column(length: 255)]
    #[Groups(['ccp:read', 'ccp:write', 'competence:read', 'session:read'])]
    #[Assert\NotBlank]
    private string $intitule = '';

    #[ORM\ManyToOne(targetEntity: TitreProfessionnel::class, inversedBy: 'ccps')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['ccp:read', 'ccp:write'])]
    #[Assert\NotNull]
    private ?TitreProfessionnel $titreProfessionnel = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['ccp:read', 'ccp:write'])]
    #[Assert\PositiveOrZero]
    private ?int $dureePresentationMinutes = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['ccp:read', 'ccp:write'])]
    #[Assert\PositiveOrZero]
    private ?int $dureeEntretienTechniqueMinutes = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['ccp:read', 'ccp:write'])]
    #[Assert\PositiveOrZero]
    private ?int $dureeEntretienFinalMinutes = null;

    /** @var Collection<int, Competence> */
    #[ORM\OneToMany(targetEntity: Competence::class, mappedBy: 'ccp', cascade: ['remove'], orphanRemoval: true)]
    private Collection $competences;

    public function __construct()
    {
        $this->competences = new ArrayCollection();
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

    public function getTitreProfessionnel(): ?TitreProfessionnel
    {
        return $this->titreProfessionnel;
    }

    public function setTitreProfessionnel(?TitreProfessionnel $titreProfessionnel): static
    {
        $this->titreProfessionnel = $titreProfessionnel;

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

    /** @return Collection<int, Competence> */
    public function getCompetences(): Collection
    {
        return $this->competences;
    }
}
