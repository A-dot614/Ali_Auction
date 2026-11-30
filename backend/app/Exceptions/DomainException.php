<?php

namespace App\Exceptions;

use Exception;
use Throwable;

class DomainException extends Exception
{
    public function __construct(
        string $message,
        public readonly string $errorCode = 'DOMAIN_ERROR',
        public readonly int $statusCode = 409,
        public readonly array $details = [],
        ?Throwable $previous = null,
    ) {
        parent::__construct($message, $statusCode, $previous);
    }

    public static function unauthenticated(string $message, string $code = 'UNAUTHENTICATED'): self
    {
        return new self($message, $code, 401);
    }

    public static function forbidden(string $message, string $code = 'FORBIDDEN'): self
    {
        return new self($message, $code, 403);
    }

    public static function notFound(string $message = 'Resource not found.', string $code = 'NOT_FOUND'): self
    {
        return new self($message, $code, 404);
    }

    public static function conflict(string $message, string $code = 'CONFLICT'): self
    {
        return new self($message, $code, 409);
    }

    public static function unprocessable(string $message, string $code = 'UNPROCESSABLE', array $details = []): self
    {
        return new self($message, $code, 422, $details);
    }
}
