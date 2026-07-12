<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260711095622 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE ccp_selection (id INT AUTO_INCREMENT NOT NULL, session_examen_id INT NOT NULL, apprenant_id INT NOT NULL, ccp_id INT NOT NULL, INDEX IDX_2510D9A5462A2090 (session_examen_id), INDEX IDX_2510D9A5C5697D6D (apprenant_id), INDEX IDX_2510D9A5130F6D74 (ccp_id), UNIQUE INDEX UNIQ_CCP_SELECTION_SESSION_APPRENANT_CCP (session_examen_id, apprenant_id, ccp_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE ccp_selection ADD CONSTRAINT FK_2510D9A5462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id)');
        $this->addSql('ALTER TABLE ccp_selection ADD CONSTRAINT FK_2510D9A5C5697D6D FOREIGN KEY (apprenant_id) REFERENCES apprenant (id)');
        $this->addSql('ALTER TABLE ccp_selection ADD CONSTRAINT FK_2510D9A5130F6D74 FOREIGN KEY (ccp_id) REFERENCES ccp (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE ccp_selection DROP FOREIGN KEY FK_2510D9A5462A2090');
        $this->addSql('ALTER TABLE ccp_selection DROP FOREIGN KEY FK_2510D9A5C5697D6D');
        $this->addSql('ALTER TABLE ccp_selection DROP FOREIGN KEY FK_2510D9A5130F6D74');
        $this->addSql('DROP TABLE ccp_selection');
    }
}
