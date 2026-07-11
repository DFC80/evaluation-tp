<?php

namespace App\DataFixtures;

use App\Entity\Apprenant;
use App\Entity\Ccp;
use App\Entity\Competence;
use App\Entity\SessionExamen;
use App\Entity\TitreProfessionnel;
use App\Entity\User;
use App\Enum\StatutSession;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class AppFixtures extends Fixture
{
    public function __construct(private readonly UserPasswordHasherInterface $passwordHasher)
    {
    }

    public function load(ObjectManager $manager): void
    {
        $admin = $this->createUser($manager, 'admin@evaluation-tp.fr', 'admin1234', ['ROLE_ADMIN'], 'Dupont', 'Alice');
        $jury1 = $this->createUser($manager, 'jury1@evaluation-tp.fr', 'jury12345', ['ROLE_JURY'], 'Martin', 'Bruno');
        $jury2 = $this->createUser($manager, 'jury2@evaluation-tp.fr', 'jury12345', ['ROLE_JURY'], 'Petit', 'Claire');

        $titre = new TitreProfessionnel();
        $titre->setCode('TP-01319');
        $titre->setIntitule('Développeur web et web mobile');
        $titre->setDescription("Titre professionnel de niveau 5 (RNCP31114) préparant à la conception et au développement d'applications web et web mobile.");
        $manager->persist($titre);

        $ccp1 = $this->createCcp($manager, $titre, 'CCP1', "Développer la partie front-end d'une application web ou web mobile en intégrant les recommandations de sécurité", [
            'Maquetter des interfaces utilisateur web ou web mobile',
            'Réaliser des interfaces utilisateur web statiques adaptables et accessibles',
            'Développer une interface utilisateur web dynamique',
        ]);

        $ccp2 = $this->createCcp($manager, $titre, 'CCP2', "Développer la partie back-end d'une application web ou web mobile en intégrant les recommandations de sécurité", [
            'Mettre en place une base de données relationnelle',
            'Développer des composants d\'accès aux données SQL et NoSQL',
            'Développer des composants métier côté serveur',
        ]);

        $ccp3 = $this->createCcp($manager, $titre, 'CCP3', "Elaborer et mettre en œuvre des composants dans une application logicielle sécurisée en s'appuyant sur une méthode agile", [
            "Elaborer le cahier des charges d'un projet",
            'Développer une application multicouche répartie',
            "Mettre en œuvre une démarche de qualification et de sécurisation d'une application web/mobile",
        ]);

        $apprenant1 = $this->createApprenant($manager, 'Nguyen', 'Léa', 'lea.nguyen@example.fr');
        $apprenant2 = $this->createApprenant($manager, 'Diallo', 'Karim', 'karim.diallo@example.fr');
        $apprenant3 = $this->createApprenant($manager, 'Rousseau', 'Emma', 'emma.rousseau@example.fr');

        $session = new SessionExamen();
        $session->setTitreProfessionnel($titre);
        $session->setDateSession(new \DateTimeImmutable('+7 days'));
        $session->setLieu('Centre AFPA Lyon');
        $session->setStatut(StatutSession::PLANIFIEE);
        $session->addJury($jury1);
        $session->addJury($jury2);
        $session->addApprenant($apprenant1);
        $session->addApprenant($apprenant2);
        $session->addApprenant($apprenant3);
        $manager->persist($session);

        $manager->flush();
    }

    private function createUser(ObjectManager $manager, string $email, string $plainPassword, array $roles, string $nom, string $prenom): User
    {
        $user = new User();
        $user->setEmail($email);
        $user->setRoles($roles);
        $user->setNom($nom);
        $user->setPrenom($prenom);
        $user->setPassword($this->passwordHasher->hashPassword($user, $plainPassword));
        $manager->persist($user);

        return $user;
    }

    /**
     * @param string[] $competenceLabels
     */
    private function createCcp(ObjectManager $manager, TitreProfessionnel $titre, string $code, string $intitule, array $competenceLabels): Ccp
    {
        $ccp = new Ccp();
        $ccp->setCode($code);
        $ccp->setIntitule($intitule);
        $ccp->setTitreProfessionnel($titre);
        $manager->persist($ccp);

        foreach ($competenceLabels as $label) {
            $competence = new Competence();
            $competence->setIntitule($label);
            $competence->setCcp($ccp);
            $manager->persist($competence);
        }

        return $ccp;
    }

    private function createApprenant(ObjectManager $manager, string $nom, string $prenom, string $email): Apprenant
    {
        $apprenant = new Apprenant();
        $apprenant->setNom($nom);
        $apprenant->setPrenom($prenom);
        $apprenant->setEmail($email);
        $manager->persist($apprenant);

        return $apprenant;
    }
}
