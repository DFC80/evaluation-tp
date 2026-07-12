<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260711173349 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE lieu (id INT AUTO_INCREMENT NOT NULL, nom VARCHAR(255) NOT NULL, UNIQUE INDEX UNIQ_LIEU_NOM (nom), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');

        // Préserve les lieux déjà saisis en texte libre : chaque valeur distincte devient une ligne
        // de la table de référence, puis les sessions existantes sont raccrochées à la bonne ligne.
        $this->addSql("INSERT INTO lieu (nom) SELECT DISTINCT lieu FROM session_examen WHERE lieu IS NOT NULL AND lieu <> ''");
        $this->addSql('ALTER TABLE session_examen ADD lieu_id INT DEFAULT NULL');
        $this->addSql('UPDATE session_examen se INNER JOIN lieu l ON l.nom = se.lieu SET se.lieu_id = l.id');
        $this->addSql('ALTER TABLE session_examen DROP lieu');

        $this->addSql('ALTER TABLE session_examen ADD CONSTRAINT FK_3E2785B56AB213CC FOREIGN KEY (lieu_id) REFERENCES lieu (id)');
        $this->addSql('CREATE INDEX IDX_3E2785B56AB213CC ON session_examen (lieu_id)');
        $this->addSql('ALTER TABLE titre_professionnel CHANGE actif actif TINYINT NOT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE session_examen ADD lieu VARCHAR(255) DEFAULT NULL');
        $this->addSql('UPDATE session_examen se INNER JOIN lieu l ON l.id = se.lieu_id SET se.lieu = l.nom');

        $this->addSql('ALTER TABLE session_examen DROP FOREIGN KEY FK_3E2785B56AB213CC');
        $this->addSql('DROP INDEX IDX_3E2785B56AB213CC ON session_examen');
        $this->addSql('ALTER TABLE session_examen DROP lieu_id');
        $this->addSql('DROP TABLE lieu');
        $this->addSql('ALTER TABLE titre_professionnel CHANGE actif actif TINYINT DEFAULT 1 NOT NULL');
    }
}
