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
use App\Repository\ApprenantRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ApprenantRepository::class)]
#[ApiResource(
    operations: [
        new GetCollection(security: "is_granted('ROLE_USER')"),
        new Get(security: "is_granted('ROLE_USER')"),
        new Post(security: "is_granted('ROLE_ADMIN')"),
        new Patch(security: "is_granted('ROLE_ADMIN')"),
        new Delete(security: "is_granted('ROLE_ADMIN')"),
    ],
    normalizationContext: ['groups' => ['apprenant:read']],
    denormalizationContext: ['groups' => ['apprenant:write']],
)]
#[ApiFilter(SearchFilter::class, properties: ['nom' => 'partial', 'email' => 'partial'])]
class Apprenant
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['apprenant:read', 'session:read', 'evaluation:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 100)]
    #[Groups(['apprenant:read', 'apprenant:write', 'session:read', 'evaluation:read'])]
    #[Assert\NotBlank]
    private string $nom = '';

    #[ORM\Column(length: 100)]
    #[Groups(['apprenant:read', 'apprenant:write', 'session:read', 'evaluation:read'])]
    #[Assert\NotBlank]
    private string $prenom = '';

    #[ORM\Column(length: 180, nullable: true)]
    #[Groups(['apprenant:read', 'apprenant:write'])]
    #[Assert\Email]
    private ?string $email = null;

    #[ORM\Column(type: 'date_immutable', nullable: true)]
    #[Groups(['apprenant:read', 'apprenant:write'])]
    private ?\DateTimeImmutable $dateNaissance = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNom(): string
    {
        return $this->nom;
    }

    public function setNom(string $nom): static
    {
        $this->nom = $nom;

        return $this;
    }

    public function getPrenom(): string
    {
        return $this->prenom;
    }

    public function setPrenom(string $prenom): static
    {
        $this->prenom = $prenom;

        return $this;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(?string $email): static
    {
        $this->email = $email;

        return $this;
    }

    public function getDateNaissance(): ?\DateTimeImmutable
    {
        return $this->dateNaissance;
    }

    public function setDateNaissance(?\DateTimeImmutable $dateNaissance): static
    {
        $this->dateNaissance = $dateNaissance;

        return $this;
    }
}
