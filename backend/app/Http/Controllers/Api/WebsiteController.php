<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use App\Support\SiteFocus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class WebsiteController extends Controller
{
    public function inquire(Request $request)
    {
        abort_if(config('site.enabled'), 404);
        $studio = SiteContent::where('key', 'studio')->firstOrFail();
        $topics = array_map('trim', explode('|', data_get($studio->value, 'pages.contact.fields.topics', '')));
        $data = $request->validate([
            'name' => 'required|string|max:150',
            'email' => 'required|email|max:254',
            'mobile' => ['required', 'string', 'regex:/^[0-9+() .-]{7,30}$/'],
            'province' => 'required|string|max:150',
            'city' => 'required|string|max:150',
            'topic' => ['required', 'string', 'max:255', Rule::in($topics)],
            'message' => 'required|string|max:5000',
            'consent' => 'accepted',
        ]);
        unset($data['consent']);
        DB::table('inquiries')->insert($data + ['consented_at' => now(), 'created_at' => now(), 'updated_at' => now()]);

        return response()->noContent();
    }

    public function subscribe(Request $request)
    {
        abort_if(config('site.enabled'), 404);
        $email = strtolower($request->validate(['email' => 'required|email|max:254'])['email']);
        DB::table('subscriptions')->upsert([
            'email' => $email, 'created_at' => now(), 'updated_at' => now(),
        ], ['email'], ['updated_at']);

        return response()->noContent();
    }

    public function inbox(Request $request, string $type)
    {
        abort_if(config('site.enabled') || ! in_array($type, ['inquiries', 'subscriptions'], true), 404);

        return response()->json(DB::table($type)->latest('id')->paginate(25))->header('Cache-Control', 'private, no-store');
    }

    public function draft(Request $request)
    {
        $key = ['user_id' => $request->user()->id, 'scope' => SiteFocus::storageKey('studio')];
        if ($request->isMethod('GET')) {
            $data = DB::table('studio_drafts')->where($key)->value('snapshot');

            return response()->json(['copy' => $data ? json_decode($data) : null])->header('Cache-Control', 'private, no-store');
        }

        $copy = $request->validate([
            'copy' => 'present|nullable|array:state,baseline,view,savedAt',
            'copy.state' => 'required_with:copy|json|max:2000000',
            'copy.baseline' => 'required_with:copy|json|max:2000000',
            'copy.view' => 'required_with:copy|string|max:255',
            'copy.savedAt' => 'required_with:copy|integer',
        ])['copy'];
        DB::table('studio_drafts')->upsert($key + [
            'snapshot' => $copy ? json_encode($copy, JSON_THROW_ON_ERROR) : null,
            'created_at' => now(), 'updated_at' => now(),
        ], ['user_id', 'scope'], ['snapshot', 'updated_at']);

        return response()->noContent();
    }
}
