<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\AdminActivity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class InboxController extends Controller
{
    private const STATUSES = ['unread', 'in_progress', 'resolved'];

    private function adminLabels()
    {
        return DB::table('users')->where('is_admin', true)
            ->selectRaw("CASE WHEN is_superadmin THEN 'SuperAdmin' ELSE 'Admin' END AS label");
    }

    private function counts(): array
    {
        $inquiries = DB::table('inquiries')->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');
        $total = DB::table('subscriptions')->count();
        $inactive = DB::table('subscriptions')->whereNotNull('unsubscribed_at')->count();

        return [
            'unread' => $inquiries['unread'] ?? 0,
            'in_progress' => $inquiries['in_progress'] ?? 0,
            'resolved' => $inquiries['resolved'] ?? 0,
            'due' => DB::table('inquiries')->where('status', '!=', 'resolved')
                ->where('follow_up_on', '<=', now('Asia/Manila')->toDateString())->count(),
            'active' => $total - $inactive,
            'unsubscribed' => $inactive,
        ];
    }

    public function summary()
    {
        abort_if(config('site.enabled'), 404);

        return response()->json($this->counts())->header('Cache-Control', 'private, no-store');
    }

    public function index(Request $request, string $type)
    {
        abort_if(config('site.enabled') || ! in_array($type, ['inquiries', 'subscriptions'], true), 404);
        $inquiries = $type === 'inquiries';
        $input = $request->validate([
            'search' => 'nullable|string|max:150',
            'status' => ['nullable', Rule::in($inquiries ? [...self::STATUSES, 'due', 'mine'] : ['active', 'unsubscribed'])],
            'page' => 'sometimes|integer|min:1',
            'opened' => 'sometimes|integer|min:1',
        ]);
        $query = DB::table($type);
        $opened = null;
        $status = $input['status'] ?? null;
        if ($inquiries) {
            $query->select('inquiries.*')->selectSub(
                $this->adminLabels()->whereColumn('users.id', 'inquiries.assigned_to'), 'assignee'
            );
            // A selected conversation may move outside the current page or filter.
            if (isset($input['opened'])) {
                $opened = (clone $query)->where('id', $input['opened'])->first();
            }
            if ($status === 'due') {
                $query->where('status', '!=', 'resolved')->where('follow_up_on', '<=', now('Asia/Manila')->toDateString())
                    ->orderBy('follow_up_on');
            } elseif ($status === 'mine') {
                $query->where('assigned_to', $request->user()->id);
            } elseif ($status) {
                $query->where('status', $status);
            }
            if (! $status || $status === 'mine') {
                $query->orderByRaw("CASE WHEN status = 'resolved' THEN 3 WHEN follow_up_on <= ? THEN 0 WHEN status = 'unread' THEN 1 ELSE 2 END",
                    [now('Asia/Manila')->toDateString()]);
            }
        } elseif ($status) {
            $status === 'active' ? $query->whereNull('unsubscribed_at') : $query->whereNotNull('unsubscribed_at');
        }
        $search = trim($input['search'] ?? '');
        if ($search !== '') {
            $fields = $inquiries ? ['email', 'name', 'mobile', 'topic', 'message', 'city', 'province'] : ['email'];
            $query->where(function ($q) use ($fields, $search) {
                foreach ($fields as $field) {
                    $q->orWhere($field, 'like', '%'.$search.'%');
                }
            });
        }
        $result = $query->latest('id')->paginate(25);

        return response()->json([
            'data' => $result->items(), 'total' => $result->total(), 'last_page' => $result->lastPage(),
            'counts' => $this->counts(), 'opened' => $opened,
        ])->header('Cache-Control', 'private, no-store');
    }

    public function handleInquiry(Request $request, int $id)
    {
        abort_if(config('site.enabled'), 404);
        $starting = $request->input('action') === 'start';
        $data = $request->validate($starting ? ['version' => 'required|integer|min:1'] : [
            'version' => 'required|integer|min:1',
            'status' => ['required', Rule::in(self::STATUSES)],
            'staff_note' => 'present|nullable|string|max:3000',
            'follow_up_on' => 'present|nullable|date_format:Y-m-d',
            'assignment' => 'required|in:keep,me,clear',
        ]);
        $actor = $request->user()->id;
        $updated = DB::transaction(function () use ($id, $actor, $data, $starting) {
            $item = DB::table('inquiries')->where('id', $id)->lockForUpdate()->first();
            abort_unless($item, 404);
            abort_if((int) $item->version !== (int) $data['version'], 409, 'This inquiry changed. Reopen it to see the latest update.');
            if ($starting && $item->status !== 'unread') {
                return $item;
            }
            $update = $starting ? [
                'status' => 'in_progress',
                'staff_note' => $item->staff_note,
                'assigned_to' => $item->assigned_to,
                'follow_up_on' => $item->follow_up_on,
            ] : [
                'status' => $data['status'],
                'staff_note' => $data['staff_note'],
                'follow_up_on' => $data['status'] === 'resolved' ? null : $data['follow_up_on'],
                'assigned_to' => match ($data['assignment']) {
                    'me' => $actor,
                    'clear' => null,
                    default => $item->assigned_to,
                },
            ];
            // Saving a note, assignment or follow-up from the preview also starts work.
            if ($item->status === 'unread' && $update['status'] === 'unread'
                && ($update['staff_note'] !== $item->staff_note || $update['assigned_to'] !== $item->assigned_to
                    || $update['follow_up_on'] !== $item->follow_up_on)) {
                $update['status'] = 'in_progress';
            }
            if ($item->status !== 'in_progress' && $update['status'] === 'in_progress') {
                if (($data['assignment'] ?? 'keep') === 'keep') {
                    $update['assigned_to'] ??= $actor;
                }
                $update['follow_up_on'] ??= now('Asia/Manila')->addDay()->toDateString();
            }
            if ($item->status !== 'unread' && $update['status'] === 'unread') {
                $update['assigned_to'] = null;
                $update['follow_up_on'] = null;
            }
            $changes = [];
            if ($update['status'] !== $item->status) {
                $changes[] = str_replace('_', ' ', $update['status']);
            }
            if ($update['staff_note'] !== $item->staff_note) {
                $changes[] = 'internal note';
            }
            if ($update['follow_up_on'] !== $item->follow_up_on) {
                $changes[] = 'follow-up date';
            }
            if ($update['assigned_to'] !== $item->assigned_to) {
                $changes[] = $update['assigned_to'] ? 'assigned to self' : 'unassigned';
            }
            if ($changes) {
                $update += ['updated_at' => now(), 'version' => $item->version + 1];
                DB::table('inquiries')->where('id', $id)->update($update);
                AdminActivity::record($actor, 'inbox', 'inbox', ($starting ? 'Started inquiry #' : 'Updated inquiry #').$id, implode(', ', $changes));
            }

            return (object) array_replace((array) $item, $update);
        });

        if ($starting) {
            $updated->assignee = $updated->assigned_to ? $this->adminLabels()->where('id', $updated->assigned_to)->first()?->label : null;

            return response()->json($updated);
        }

        return response()->noContent();
    }

    public function unsubscribe(Request $request, int $id)
    {
        abort_if(config('site.enabled'), 404);
        $request->validate(['confirmed' => 'accepted']);
        DB::transaction(function () use ($id, $request) {
            $changed = DB::table('subscriptions')->where('id', $id)->whereNull('unsubscribed_at')
                ->update(['unsubscribed_at' => now(), 'updated_at' => now()]);
            abort_unless($changed, 409, 'Subscription status changed. Refresh the list.');
            AdminActivity::record($request->user()->id, 'inbox', 'inbox', 'Unsubscribed contact #'.$id);
        });

        return response()->noContent();
    }
}
