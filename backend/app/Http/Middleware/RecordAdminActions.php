<?php

namespace App\Http\Middleware;

use App\Support\AdminActivity;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RecordAdminActions
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        $route = $request->route();
        $event = match ($request->method().' '.$route->uri()) {
            'GET api/admin/inbox/{type}' => ['view', 'inbox', $route->parameter('type') === 'inquiries' ? 'Viewed inquiries' : 'Viewed subscriptions'],
            'GET api/admin/archives' => ['view', 'archive', 'Viewed archived items'],
            'GET api/admin/media' => ['view', 'media', 'Viewed media library'],
            'GET api/admin/backups' => ['view', 'backups', 'Viewed backups'],
            'POST api/admin/backups' => ['tools', 'backups', 'Created a database backup'],
            'GET api/admin/backups/{name}' => ['tools', 'backups', 'Downloaded a backup'],
            'POST api/admin/media' => ['tools', 'media', 'Uploaded an image'],
            'POST api/admin/reel-thumbnail' => ['tools', 'reels', 'Retrieved a reel thumbnail'],
            'PUT api/admin/draft' => ['draft', 'studio', $request->input('copy') === null ? 'Cleared saved draft' : 'Saved a draft'],
            default => null,
        };

        $user = $request->user()->id;
        // Background reads keep a previously opened view up to date.
        $sync = $request->isMethod('GET') && $request->query('sync') === '1' && ($event[0] ?? null) === 'view';
        if ($response->isSuccessful() && $event && ! $sync) {
            AdminActivity::record($user, ...$event);
        } elseif ($response->getStatusCode() >= 400 && ! $request->is('api/admin/activity')) {
            $module = $event[1] ?? match ($route->getActionMethod()) {
                'reels' => 'reels',
                'update' => $route->parameter('key'),
                'batch' => 'builder',
                'handleInquiry', 'unsubscribe', 'summary' => 'inbox',
                'restore', 'destroy' => 'archive',
                default => 'dashboard',
            };
            $action = match ($route->getActionMethod()) {
                'update', 'batch', 'reels' => 'Publish failed',
                'restore' => 'Restore failed',
                'destroy' => 'Permanent deletion failed',
                default => 'Request failed',
            };
            AdminActivity::record($user, 'failed', $module, $action, 'HTTP '.$response->getStatusCode());
        }

        return $response;
    }
}
