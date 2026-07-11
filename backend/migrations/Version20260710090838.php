<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260710090838 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE apprenant (id INT AUTO_INCREMENT NOT NULL, nom VARCHAR(100) NOT NULL, prenom VARCHAR(100) NOT NULL, email VARCHAR(180) NOT NULL, date_naissance DATE DEFAULT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE ccp (id INT AUTO_INCREMENT NOT NULL, code VARCHAR(50) NOT NULL, intitule VARCHAR(255) NOT NULL, titre_professionnel_id INT NOT NULL, INDEX IDX_AB05E533A2ACCDFE (titre_professionnel_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE competence (id INT AUTO_INCREMENT NOT NULL, intitule VARCHAR(255) NOT NULL, description LONGTEXT DEFAULT NULL, ccp_id INT NOT NULL, INDEX IDX_94D4687F130F6D74 (ccp_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE evaluation (id INT AUTO_INCREMENT NOT NULL, resultat VARCHAR(20) NOT NULL, commentaire LONGTEXT DEFAULT NULL, evaluated_at DATETIME NOT NULL, session_examen_id INT NOT NULL, apprenant_id INT NOT NULL, competence_id INT NOT NULL, evaluateur_id INT NOT NULL, INDEX IDX_1323A575462A2090 (session_examen_id), INDEX IDX_1323A575C5697D6D (apprenant_id), INDEX IDX_1323A57515761DAB (competence_id), INDEX IDX_1323A575231F139 (evaluateur_id), UNIQUE INDEX UNIQ_EVAL_SESSION_APPRENANT_COMPETENCE (session_examen_id, apprenant_id, competence_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE session_examen (id INT AUTO_INCREMENT NOT NULL, date_session DATETIME NOT NULL, lieu VARCHAR(255) DEFAULT NULL, statut VARCHAR(20) NOT NULL, titre_professionnel_id INT NOT NULL, INDEX IDX_3E2785B5A2ACCDFE (titre_professionnel_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE session_examen_jury (session_examen_id INT NOT NULL, user_id INT NOT NULL, INDEX IDX_30774A42462A2090 (session_examen_id), INDEX IDX_30774A42A76ED395 (user_id), PRIMARY KEY (session_examen_id, user_id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE session_examen_apprenant (session_examen_id INT NOT NULL, apprenant_id INT NOT NULL, INDEX IDX_C685570E462A2090 (session_examen_id), INDEX IDX_C685570EC5697D6D (apprenant_id), PRIMARY KEY (session_examen_id, apprenant_id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE titre_professionnel (id INT AUTO_INCREMENT NOT NULL, code VARCHAR(50) NOT NULL, intitule VARCHAR(255) NOT NULL, description LONGTEXT DEFAULT NULL, UNIQUE INDEX UNIQ_TITRE_CODE (code), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE `user` (id INT AUTO_INCREMENT NOT NULL, email VARCHAR(180) NOT NULL, roles JSON NOT NULL, password VARCHAR(255) NOT NULL, nom VARCHAR(100) NOT NULL, prenom VARCHAR(100) NOT NULL, UNIQUE INDEX UNIQ_USER_EMAIL (email), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE ccp ADD CONSTRAINT FK_AB05E533A2ACCDFE FOREIGN KEY (titre_professionnel_id) REFERENCES titre_professionnel (id)');
        $this->addSql('ALTER TABLE competence ADD CONSTRAINT FK_94D4687F130F6D74 FOREIGN KEY (ccp_id) REFERENCES ccp (id)');
        $this->addSql('ALTER TABLE evaluation ADD CONSTRAINT FK_1323A575462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id)');
        $this->addSql('ALTER TABLE evaluation ADD CONSTRAINT FK_1323A575C5697D6D FOREIGN KEY (apprenant_id) REFERENCES apprenant (id)');
        $this->addSql('ALTER TABLE evaluation ADD CONSTRAINT FK_1323A57515761DAB FOREIGN KEY (competence_id) REFERENCES competence (id)');
        $this->addSql('ALTER TABLE evaluation ADD CONSTRAINT FK_1323A575231F139 FOREIGN KEY (evaluateur_id) REFERENCES `user` (id)');
        $this->addSql('ALTER TABLE session_examen ADD CONSTRAINT FK_3E2785B5A2ACCDFE FOREIGN KEY (titre_professionnel_id) REFERENCES titre_professionnel (id)');
        $this->addSql('ALTER TABLE session_examen_jury ADD CONSTRAINT FK_30774A42462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE session_examen_jury ADD CONSTRAINT FK_30774A42A76ED395 FOREIGN KEY (user_id) REFERENCES `user` (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE session_examen_apprenant ADD CONSTRAINT FK_C685570E462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE session_examen_apprenant ADD CONSTRAINT FK_C685570EC5697D6D FOREIGN KEY (apprenant_id) REFERENCES apprenant (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE ccp DROP FOREIGN KEY FK_AB05E533A2ACCDFE');
        $this->addSql('ALTER TABLE competence DROP FOREIGN KEY FK_94D4687F130F6D74');
        $this->addSql('ALTER TABLE evaluation DROP FOREIGN KEY FK_1323A575462A2090');
        $this->addSql('ALTER TABLE evaluation DROP FOREIGN KEY FK_1323A575C5697D6D');
        $this->addSql('ALTER TABLE evaluation DROP FOREIGN KEY FK_1323A57515761DAB');
        $this->addSql('ALTER TABLE evaluation DROP FOREIGN KEY FK_1323A575231F139');
        $this->addSql('ALTER TABLE session_examen DROP FOREIGN KEY FK_3E2785B5A2ACCDFE');
        $this->addSql('ALTER TABLE session_examen_jury DROP FOREIGN KEY FK_30774A42462A2090');
        $this->addSql('ALTER TABLE session_examen_jury DROP FOREIGN KEY FK_30774A42A76ED395');
        $this->addSql('ALTER TABLE session_examen_apprenant DROP FOREIGN KEY FK_C685570E462A2090');
        $this->addSql('ALTER TABLE session_examen_apprenant DROP FOREIGN KEY FK_C685570EC5697D6D');
        $this->addSql('DROP TABLE apprenant');
        $this->addSql('DROP TABLE ccp');
        $this->addSql('DROP TABLE competence');
        $this->addSql('DROP TABLE evaluation');
        $this->addSql('DROP TABLE session_examen');
        $this->addSql('DROP TABLE session_examen_jury');
        $this->addSql('DROP TABLE session_examen_apprenant');
        $this->addSql('DROP TABLE titre_professionnel');
        $this->addSql('DROP TABLE `user`');
    }
}
