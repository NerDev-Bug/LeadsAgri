<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\AdminActivity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        abort_unless($request->hasSession(), 419);
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:254'],
            'password' => ['required', 'string', 'max:256'],
        ]);
        $credentials['email'] = strtolower($credentials['email']);
        $guard = Auth::guard('web');
        $valid = $guard->validate($credentials);
        $user = $guard->getLastAttempted();
        if (! $valid || ! $user?->matchesAdminRole()) {
            AdminActivity::record($user?->is_admin ? $user->id : null, 'failed', 'account', 'Failed sign-in attempt');
            throw ValidationException::withMessages(['email' => 'Check your email address and password.']);
        }

        $request->session()->forget('admin_setup');
        if ($user->must_change_password) {
            return $this->beginSetup($request, $user);
        }
        $guard->getProvider()->rehashPasswordIfRequired($user, $credentials);

        return $this->signIn($request, $user);
    }

    private function beginSetup(Request $request, User $user)
    {
        // Never authenticate a temporary password. A public installation also requires mailbox access.
        $local = app()->isLocal() && in_array($request->ip(), ['127.0.0.1', '::1'], true)
            && in_array($request->getHost(), ['localhost', '127.0.0.1', '[::1]'], true);
        $setup = ['id' => $user->id, 'expires' => now()->addMinutes(10)->timestamp, 'email_code' => ! $local];
        if (! $local) {
            abort_if(in_array(config('mail.default'), ['array', 'log', 'failover', 'roundrobin'], true), 503,
                'Account verification email is not configured.');
            abort_unless(RateLimiter::attempt('admin-setup-mail:'.$user->id, 1, fn () => true, 60), 429);
            $code = (string) random_int(10000000, 99999999);
            $setup['code_hash'] = Hash::make($code);
            Mail::raw("Your Leads Agri administrator setup code is {$code}. It expires in 10 minutes. Do not share this code.",
                fn ($message) => $message->to($user->email)->subject('Verify your Leads Agri administrator account'));
        }

        $request->session()->regenerate(true);
        $request->session()->put('admin_setup', $setup);

        return response()->json(['setup_required' => true, 'email_code' => ! $local], 202)
            ->header('Cache-Control', 'no-store');
    }

    public function activate(Request $request)
    {
        abort_unless($request->hasSession(), 419);
        $setup = $request->session()->get('admin_setup');
        abort_if(! $setup || $setup['expires'] <= now()->timestamp, 410, 'Sign in again to restart setup.');
        $data = $request->validate([
            'password' => ['required', 'string', 'confirmed', 'min:15', 'max:72'],
            'code' => [$setup['email_code'] ? 'required' : 'nullable', 'digits:8'],
        ]);
        if (strlen($data['password']) > 72) {
            throw ValidationException::withMessages(['password' => 'Use a password of up to 72 bytes.']);
        }
        if ($setup['email_code']) {
            $key = 'admin-setup-verify:'.$setup['id'];
            abort_if(RateLimiter::tooManyAttempts($key, 5), 429);
            if (! Hash::check((string) $data['code'], $setup['code_hash'])) {
                RateLimiter::hit($key, 600);
                AdminActivity::record($setup['id'], 'failed', 'account', 'Failed account verification');
                throw ValidationException::withMessages(['code' => 'Check the verification code.']);
            }
        } else {
            abort_unless(app()->isLocal() && in_array($request->ip(), ['127.0.0.1', '::1'], true), 403);
        }

        $user = DB::transaction(function () use ($setup, $data) {
            $user = User::lockForUpdate()->findOrFail($setup['id']);
            abort_unless($user->matchesAdminRole() && $user->must_change_password, 409);
            if (Hash::check($data['password'], $user->password)) {
                throw ValidationException::withMessages(['password' => 'Choose a new password.']);
            }
            $user->password = Hash::make($data['password']);
            $user->must_change_password = false;
            $user->remember_token = null;
            if ($setup['email_code']) {
                $user->email_verified_at = now();
            }
            $user->save();
            AdminActivity::record($user->id, 'account', 'account', 'Completed first sign-in setup');

            return $user;
        });

        $request->session()->forget('admin_setup');

        return $this->signIn($request, $user);
    }

    private function signIn(Request $request, User $user)
    {
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return response()->json($user)->header('Cache-Control', 'private, no-store');
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
