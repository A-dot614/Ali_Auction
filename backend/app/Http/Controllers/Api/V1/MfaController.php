<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserResource;
use App\Services\MfaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MfaController extends Controller
{
    public function __construct(private readonly MfaService $mfa) {}

    public function show(Request $request): JsonResponse
    {
        return ApiResponse::data($this->mfa->status($request->user()));
    }

    public function enroll(Request $request): JsonResponse
    {
        return ApiResponse::data($this->mfa->enroll($request->user()));
    }

    public function confirm(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'regex:/^\d{6}$/'],
        ]);

        return ApiResponse::data($this->mfa->confirm($request->user(), $data['code']));
    }

    public function disable(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:64'],
        ]);

        $this->mfa->disable($request->user(), $data['code']);

        return ApiResponse::message('Multi-factor authentication disabled.');
    }

    public function recoveryCodes(Request $request): JsonResponse
    {
        return ApiResponse::data([
            'recovery_codes' => $this->mfa->regenerateRecoveryCodes($request->user()),
        ]);
    }

    public function verify(Request $request): JsonResponse
    {
        $data = $request->validate([
            'challenge_token' => ['required', 'string', 'max:128'],
            'code' => ['required', 'string', 'max:64'],
        ]);

        $result = $this->mfa->verifyChallenge($data['challenge_token'], $data['code']);

        return ApiResponse::data(new UserResource($result['user']), ['token' => $result['token']]);
    }
}
