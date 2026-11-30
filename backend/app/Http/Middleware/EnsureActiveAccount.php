<?php

namespace App\Http\Middleware;

use App\Exceptions\DomainException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveAccount
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Only explicitly closed/suspended accounts lose access. Newly
        // registered users remain `pending_verification` until they confirm
        // their email, but must still be able to load their account and use
        // the resend/verification flow.
        if ($user !== null && in_array($user->status, ['closed', 'suspended'], true)) {
            $request->user()?->currentAccessToken()?->delete();

            throw DomainException::forbidden('This account is not active.', 'ACCOUNT_NOT_ACTIVE');
        }

        return $next($request);
    }
}
