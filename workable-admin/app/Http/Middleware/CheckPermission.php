<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        if (!$user->relationLoaded('role')) {
            $user->load('role');
        }

        // Super Admin bypasses all permission checks
        if (optional($user->role)->name === 'Super Admin') {
            return $next($request);
        }

        $permissions = optional($user->role)->permissions ?? [];

        if (empty($permissions[$permission])) {
            return response()->json(['message' => 'Forbidden: you do not have the ' . $permission . ' permission'], 403);
        }

        return $next($request);
    }
}
