<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\ChangePasswordRequest;
use App\Http\Requests\Api\V1\ForgotPasswordRequest;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Requests\Api\V1\RegisterRequest;
use App\Http\Requests\Api\V1\ResetPasswordRequest;
use App\Http\Resources\Api\V1\UserResource;
use App\Services\AuditService;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuthService $auth,
        private readonly AuditService $audit,
    ) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $result = $this->auth->register($request->validated());

        return ApiResponse::data(new UserResource($result['user']), ['token' => $result['token']], 201);
    }

    /**
     * Local development only: exposes the seeded demo logins so the login page
     * can offer one-click access. Always empty in production.
     *
     * @return JsonResponse
     */
    public function demoAccounts(): JsonResponse
    {
        if (app()->isProduction() || ! config('marketplace.demo_accounts')) {
            return ApiResponse::data([]);
        }

        return ApiResponse::data([
            ['label' => 'Administrator', 'role' => 'admin', 'email' => 'admin@example.test', 'password' => 'password'],
            ['label' => 'Seller', 'role' => 'seller', 'email' => 'seller@example.test', 'password' => 'password'],
            ['label' => 'Buyer', 'role' => 'buyer', 'email' => 'buyer@example.test', 'password' => 'password'],
        ]);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $data = $request->validated();
        $result = $this->auth->login($data['email'], $data['password'], $data['device_name'] ?? null);

        if (isset($result['mfa_required'])) {
            return ApiResponse::data([
                'mfa_required' => true,
                'challenge_token' => $result['challenge_token'],
                'message' => $result['message'],
            ]);
        }

        return ApiResponse::data(new UserResource($result['user']), ['token' => $result['token']]);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->auth->logout($request->user());

        return ApiResponse::message('Logged out successfully.');
    }

    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        $data = $request->validated();
        $this->auth->changePassword($request->user(), $data['current_password'], $data['password']);

        return ApiResponse::message('Password changed successfully.');
    }

    public function tokens(Request $request): JsonResponse
    {
        return ApiResponse::data($this->auth->tokens($request->user()));
    }

    public function revokeAllTokens(Request $request): JsonResponse
    {
        $this->auth->revokeAllTokens($request->user());

        return ApiResponse::message('All sessions revoked.');
    }

    public function verifyEmail(int $id, string $hash): JsonResponse
    {
        $user = $this->auth->verifyEmail($id, $hash);

        return ApiResponse::data(new UserResource($user));
    }

    public function resendVerification(Request $request): JsonResponse
    {
        $this->auth->resendVerification($request->user());

        return ApiResponse::message('Verification email sent.');
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $this->auth->sendPasswordResetLink($request->validated('email'));

        return ApiResponse::message('If the account exists, a password reset link has been sent.');
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $this->auth->resetPassword($request->validated());

        return ApiResponse::message('Password reset successfully.');
    }
}
