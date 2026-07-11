<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260710144205 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE ccp ADD duree_presentation_minutes INT DEFAULT NULL, ADD duree_entretien_technique_minutes INT DEFAULT NULL');
        $this->addSql('ALTER TABLE titre_professionnel ADD duree_presentation_minutes INT DEFAULT NULL, ADD duree_entretien_technique_minutes INT DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE ccp DROP duree_presentation_minutes, DROP duree_entretien_technique_minutes');
        $this->addSql('ALTER TABLE titre_professionnel DROP duree_presentation_minutes, DROP duree_entretien_technique_minutes');
    }
}
