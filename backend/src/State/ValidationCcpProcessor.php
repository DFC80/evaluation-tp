<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\User;
use App\Entity\ValidationCcp;
use Symfony\Bundle\SecurityBundle\Security;

/**
 * @implements ProcessorInterface<ValidationCcp, ValidationCcp>
 */
final class ValidationCcpProcessor implements ProcessorInterface
{
    public function __construct(
        private readonly ProcessorInterface $persistProcessor,
        private readonly Security $security,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        if ($data instanceof ValidationCcp) {
            $user = $this->security->getUser();
            if ($user instanceof User) {
                $data->setEvaluateur($user);
            }
            $data->setEvaluatedAt(new \DateTimeImmutable());
        }

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}
