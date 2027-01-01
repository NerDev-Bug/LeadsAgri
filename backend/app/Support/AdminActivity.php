<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class AdminActivity
{
    public const MODULES = [
        'dashboard' => 'Dashboard', 'account' => 'Account', 'products' => 'Products',
        'news' => 'News', 'reels' => 'Real Farmers', 'dealers' => 'Dealers',
        'inbox' => 'Inbox', 'archive' => 'Archive', 'backups' => 'Backups',
        'builder' => 'Site builder', 'studio' => 'Site editor', 'hero' => 'Banners',
        'homepage' => 'Homepage', 'crops' => 'Crop solutions', 'tips' => 'Tips',
        'footer' => 'Footer', 'navigation' => 'Navigation', 'media' => 'Media', 'pages' => 'Pages',
    ];

    // The browser can describe local interactions only. Auth, publication and
    // other persistent operations are recorded by the server that performed them.
    public const INTERACTIONS = [
        'view' => ['view', 'Opened module'],
        'filter' => ['view', 'Changed search or filters'],
        'preview' => ['view', 'Opened site preview'],
        'input' => ['draft', 'Edited a field'],
        'select' => ['draft', 'Changed a selection'],
        'pin' => ['draft', 'Moved the branch pin'],
        'add' => ['draft', 'Added an item to the draft'],
        'remove' => ['draft', 'Removed an item from the draft'],
        'edit' => ['draft', 'Changed the draft'],
        'undo' => ['draft', 'Undid a change'],
        'redo' => ['draft', 'Redid a change'],
        'restore' => ['draft', 'Recovered a draft'],
        'discard' => ['draft', 'Discarded unpublished changes'],
    ];

    public static function record(?int $userId, string $category, string $module, string $action, ?string $detail = null): void
    {
        DB::table('admin_activities')->insert([
            'user_id' => $userId,
            'category' => $category,
            'module' => self::MODULES[Str::after($module, 'focus:')] ?? 'Admin',
            'action' => $action,
            'detail' => $detail ? Str::limit(Str::squish($detail), 245) : null,
            'created_at' => now('UTC'),
        ]);
        AdminLive::signal();
    }

    // Titles come only from published records. Never copy form values, contact
    // details, draft snapshots, authentication data or media URLs to this table.
    public static function changedRecords(int $user, string $key, array $old, array $new): void
    {
        if (! in_array($key, ['news', 'dealers'], true)) {
            return;
        }
        $news = $key === 'news';
        $id = $news ? 'to' : 'id';
        $previous = array_column($news ? ($old['cards'] ?? []) : $old, null, $id);
        $articles = array_column($old['articles'] ?? [], null, 'to');
        $nextArticles = array_column($new['articles'] ?? [], null, 'to');
        foreach ($news ? $new['cards'] : $new as $item) {
            $ref = $item[$id];
            $before = $previous[$ref] ?? null;
            if ($before == $item && (! $news || ($articles[$ref] ?? null) == ($nextArticles[$ref] ?? null))) {
                continue;
            }
            $label = $news ? ($item['title'] ?? 'Article') : $item['name'];
            $fields = [];
            if ($before && ! $news) {
                foreach (['name', 'address', 'region', 'province', 'city', 'phone', 'type', 'lat', 'lng'] as $field) {
                    if (($before[$field] ?? null) !== ($item[$field] ?? null)) {
                        $fields[] = in_array($field, ['lat', 'lng']) ? 'map pin' : $field;
                    }
                }
            }
            $detail = is_string($label) ? $label : null;
            if ($fields) {
                $detail .= ' · '.implode(', ', array_unique($fields));
            }
            self::record($user, 'publish', $key, ($before ? 'Updated ' : 'Added ').($news ? 'article' : 'dealer'), $detail);
        }
    }
}
