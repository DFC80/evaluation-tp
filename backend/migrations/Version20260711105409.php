<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260711105409 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE evaluation_phase (id INT AUTO_INCREMENT NOT NULL, phase VARCHAR(30) NOT NULL, started_at DATETIME NOT NULL, session_examen_id INT NOT NULL, apprenant_id INT NOT NULL, INDEX IDX_744AAB3A462A2090 (session_examen_id), INDEX IDX_744AAB3AC5697D6D (apprenant_id), UNIQUE INDEX UNIQ_EVALUATION_PHASE_SESSION_APPRENANT (session_examen_id, apprenant_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE evaluation_phase ADD CONSTRAINT FK_744AAB3A462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id)');
        $this->addSql('ALTER TABLE evaluation_phase ADD CONSTRAINT FK_744AAB3AC5697D6D FOREIGN KEY (apprenant_id) REFERENCES apprenant (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE evaluation_phase DROP FOREIGN KEY FK_744AAB3A462A2090');
        $this->addSql('ALTER TABLE evaluation_phase DROP FOREIGN KEY FK_744AAB3AC5697D6D');
        $this->addSql('DROP TABLE evaluation_phase');
    }
}
