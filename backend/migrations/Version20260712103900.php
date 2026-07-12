<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260712103900 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add ON DELETE CASCADE on session_examen_id foreign keys (ccp_selection, evaluation, evaluation_phase, validation_ccp) so deleting a SessionExamen no longer fails on FK constraint violations.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE ccp_selection DROP FOREIGN KEY `FK_2510D9A5462A2090`');
        $this->addSql('ALTER TABLE ccp_selection ADD CONSTRAINT FK_2510D9A5462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE evaluation DROP FOREIGN KEY `FK_1323A575462A2090`');
        $this->addSql('ALTER TABLE evaluation ADD CONSTRAINT FK_1323A575462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE evaluation_phase DROP FOREIGN KEY `FK_744AAB3A462A2090`');
        $this->addSql('ALTER TABLE evaluation_phase ADD CONSTRAINT FK_744AAB3A462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE validation_ccp DROP FOREIGN KEY `FK_AB18FB1C462A2090`');
        $this->addSql('ALTER TABLE validation_ccp ADD CONSTRAINT FK_AB18FB1C462A2090 FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE ccp_selection DROP FOREIGN KEY FK_2510D9A5462A2090');
        $this->addSql('ALTER TABLE ccp_selection ADD CONSTRAINT `FK_2510D9A5462A2090` FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE evaluation DROP FOREIGN KEY FK_1323A575462A2090');
        $this->addSql('ALTER TABLE evaluation ADD CONSTRAINT `FK_1323A575462A2090` FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE evaluation_phase DROP FOREIGN KEY FK_744AAB3A462A2090');
        $this->addSql('ALTER TABLE evaluation_phase ADD CONSTRAINT `FK_744AAB3A462A2090` FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
        $this->addSql('ALTER TABLE validation_ccp DROP FOREIGN KEY FK_AB18FB1C462A2090');
        $this->addSql('ALTER TABLE validation_ccp ADD CONSTRAINT `FK_AB18FB1C462A2090` FOREIGN KEY (session_examen_id) REFERENCES session_examen (id) ON UPDATE NO ACTION ON DELETE NO ACTION');
    }
}
