<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260711111946 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('DROP INDEX UNIQ_EVALUATION_PHASE_SESSION_APPRENANT ON evaluation_phase');
        $this->addSql('ALTER TABLE evaluation_phase ADD ended_at DATETIME DEFAULT NULL, ADD duree_initiale_minutes INT DEFAULT NULL, ADD duree_restante_secondes INT DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE evaluation_phase DROP ended_at, DROP duree_initiale_minutes, DROP duree_restante_secondes');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_EVALUATION_PHASE_SESSION_APPRENANT ON evaluation_phase (session_examen_id, apprenant_id)');
    }
}
