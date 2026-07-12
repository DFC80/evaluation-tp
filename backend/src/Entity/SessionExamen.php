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
use App\Enum\StatutSession;
use App\Repository\SessionExamenRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: SessionExamenRepository::class)]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Get(security: "is_granted('SESSION_ACCESS', object)"),
        new Post(security: "is_granted('ROLE_ADMIN')"),
        new Patch(security: "is_granted('ROLE_ADMIN')"),
        new Delete(security: "is_granted('ROLE_ADMIN')"),
    ],
    normalizationContext: ['groups' => ['session:read']],
    denormalizationContext: ['groups' => ['session:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['titreProfessionnel' => 'exact', 'jurys' => 'exact', 'apprenants' => 'exact'])]
class SessionExamen
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['session:read', 'evaluation:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: TitreProfessionnel::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['session:read', 'session:write'])]
    #[Assert\NotNull]
    private ?TitreProfessionnel $titreProfessionnel = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Groups(['session:read', 'session:write'])]
    #[Assert\NotNull]
    private ?\DateTimeImmutable $dateSession = null;

    #[ORM\ManyToOne(targetEntity: Lieu::class)]
    #[ORM\JoinColumn(nullable: true)]
    #[Groups(['session:read', 'session:write'])]
    private ?Lieu $lieu = null;

    #[ORM\Column(length: 20, enumType: StatutSession::class)]
    #[Groups(['session:read', 'session:write'])]
    private StatutSession $statut = StatutSession::PLANIFIEE;

    /** @var Collection<int, User> */
    #[ORM\ManyToMany(targetEntity: User::class)]
    #[ORM\JoinTable(name: 'session_examen_jury')]
    #[Groups(['session:read', 'session:write'])]
    private Collection $jurys;

    /** @var Collection<int, Apprenant> */
    #[ORM\ManyToMany(targetEntity: Apprenant::class)]
    #[ORM\JoinTable(name: 'session_examen_apprenant')]
    #[Groups(['session:read', 'session:write'])]
    private Collection $apprenants;

    public function __construct()
    {
        $this->jurys = new ArrayCollection();
        $this->apprenants = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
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

    public function getDateSession(): ?\DateTimeImmutable
    {
        return $this->dateSession;
    }

    public function setDateSession(?\DateTimeImmutable $dateSession): static
    {
        $this->dateSession = $dateSession;

        return $this;
    }

    public function getLieu(): ?Lieu
    {
        return $this->lieu;
    }

    public function setLieu(?Lieu $lieu): static
    {
        $this->lieu = $lieu;

        return $this;
    }

    public function getStatut(): StatutSession
    {
        return $this->statut;
    }

    public function setStatut(StatutSession $statut): static
    {
        $this->statut = $statut;

        return $this;
    }

    /** @return Collection<int, User> */
    public function getJurys(): Collection
    {
        return $this->jurys;
    }

    public function addJury(User $jury): static
    {
        if (!$this->jurys->contains($jury)) {
            $this->jurys->add($jury);
        }

        return $this;
    }

    public function removeJury(User $jury): static
    {
        $this->jurys->removeElement($jury);

        return $this;
    }

    /** @return Collection<int, Apprenant> */
    public function getApprenants(): Collection
    {
        return $this->apprenants;
    }

    public function addApprenant(Apprenant $apprenant): static
    {
        if (!$this->apprenants->contains($apprenant)) {
            $this->apprenants->add($apprenant);
        }

        return $this;
    }

    public function removeApprenant(Apprenant $apprenant): static
    {
        $this->apprenants->removeElement($apprenant);

        return $this;
    }
}
