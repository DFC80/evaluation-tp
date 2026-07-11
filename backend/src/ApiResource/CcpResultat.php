<?php

namespace App\ApiResource;

final class CcpResultat
{
    public function __construct(
        public readonly int $id,
        public readonly string $code,
        public readonly string $intitule,
        public readonly string $resultat,
    ) {
    }
}
