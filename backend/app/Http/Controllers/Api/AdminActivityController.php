<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\AdminActivity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminActivityController extends Controller
{
    private const PAGE_SIZE = 5;

    public function index(Request $request)
    {
        $filters = $request->validate([
            'scope' => 'sometimes|in:mine,team',
            'category' => 'sometimes|in:account,draft,publish,archive,tools,view,failed,inbox',
            'before' => 'sometimes|integer|min:1',
        ]);
        $team = ($filters['scope'] ?? 'mine') === 'team';
        abort_if($team && ! $request->user()->is_superadmin, 403);

        $rows = DB::table('admin_activities as a')
            ->leftJoin('users as u', 'u.id', '=', 'a.user_id')
            ->select('a.id', 'a.category', 'a.module', 'a.action', 'a.detail', 'a.created_at',
                'u.is_admin', 'u.is_superadmin')
            ->when(! $team, fn ($q) => $q->where('a.user_id', $request->user()->id))
            ->when($filters['category'] ?? null, fn ($q, $category) => $q->where('a.category', $category))
            ->when($filters['before'] ?? null, fn ($q, $id) => $q->where('a.id', '<', $id))
            ->orderByDesc('a.id')->limit(self::PAGE_SIZE + 1)->get();

        $data = $rows->take(self::PAGE_SIZE)->map(function ($row) {
            $row->actor = $row->is_admin ? ($row->is_superadmin ? 'SuperAdmin' : 'Admin') : null;
            unset($row->is_admin, $row->is_superadmin);
            $row->created_at = str_replace(' ', 'T', $row->created_at).'Z';
            return $row;
        });

        return response()->json(['data' => $data, 'next' => $rows->count() > self::PAGE_SIZE ? $data->last()->id : null])
            ->header('Cache-Control', 'private, no-store');
    }

    public function interactions(Request $request)
    {
        $input = $request->validate([
            'events' => 'required|array|list|max:30',
            'events.*' => 'array:module,action',
            'events.*.module' => ['required', Rule::in(array_keys(AdminActivity::MODULES))],
            'events.*.action' => ['required', Rule::in(array_keys(AdminActivity::INTERACTIONS))],
        ]);
        $user = $request->user()->id;
        DB::transaction(function () use ($input, $user) {
            foreach ($input['events'] as $event) {
                [$category, $action] = AdminActivity::INTERACTIONS[$event['action']];
                AdminActivity::record($user, $category, $event['module'], $action);
            }
        });

        return response()->noContent();
    }
}
