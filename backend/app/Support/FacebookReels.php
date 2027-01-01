<?php

namespace App\Support;

use App\Models\SiteContent;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class FacebookReels
{
    public const KEY = 'facebook_reels';

    public static function configured(): bool
    {
        return ctype_digit((string) config('services.facebook.page_id')) && filled(config('services.facebook.page_token'));
    }

    public function sync(ReelThumbnail $covers): int
    {
        if (! self::configured()) {
            throw new RuntimeException('Set FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN for LEADS Agri.');
        }
        $record = SiteContent::firstOrNew(['key' => self::KEY]);
        $known = collect($record->value ?? [])->keyBy('id');
        $page = config('services.facebook.page_id');
        $query = ['fields' => 'id,created_time,description,picture', 'limit' => 50];
        $feed = [];
        $attempts = 0;
        do {
            // Never follow a pagination URL carrying a token. Use the cursor
            // with the configured Page and keep credentials in the header.
            $response = Http::withToken(config('services.facebook.page_token'))
                ->withoutRedirecting()->connectTimeout(8)->timeout(20)
                ->get("https://graph.facebook.com/v27.0/{$page}/video_reels", $query);
            $items = $response->json('data');
            if (! $response->ok() || ! is_array($items)) {
                throw new RuntimeException('Facebook did not return reels. Check the Page ID and Page token permissions.');
            }
            foreach ($items as $item) {
                $id = (string) ($item['id'] ?? '');
                if (! ctype_digit($id) || isset($feed[$id])) {
                    continue;
                }
                $href = "https://www.facebook.com/reel/{$id}/";
                $filename = $known->get($id)['filename'] ?? null;
                // Bound each scheduled job. Missing covers are retried on the next pass.
                $retryKey = 'reel-cover-retry:'.$id;
                if (! $filename && $attempts < 12 && ! Cache::has($retryKey)) {
                    $attempts++;
                    $image = $covers->fetch($href, $item['picture'] ?? null);
                    if ($image) {
                        $filename = SiteMedia::storeImage($image['bytes'], $image['mime']);
                    } else {
                        Cache::put($retryKey, true, now()->addHour());
                    }
                }
                if ($filename) {
                    $title = Str::limit(Str::squish($item['description'] ?? ''), 100) ?: 'LEADS Agri reel';
                    $published = strtotime($item['created_time'] ?? '') ?: 0;
                    $feed[$id] = compact('id', 'href', 'title', 'filename', 'published');
                }
            }
            $cursor = $response->json('paging.cursors.after');
            if (! $response->json('paging.next')) {
                break;
            }
            if (! $cursor || $cursor === ($query['after'] ?? null)) {
                throw new RuntimeException('Facebook returned incomplete pagination. Keeping the previous feed.');
            }
            $query['after'] = $cursor;
        } while (true);

        // Replace only after a complete read. Removed reels then leave the
        // public feed without touching any of the manually curated stories.
        if (! $feed && $known->isNotEmpty()) {
            throw new RuntimeException('Empty Facebook response. Keeping the previous feed.');
        }
        $record->value = collect($feed)->sortByDesc('published')->values()->all();
        if ($record->isDirty('value')) {
            $record->revision = ($record->revision ?? 0) + 1;
            $record->save();
            AdminLive::signal();
        }

        return count($feed);
    }

    public static function published(?SiteContent $record): array
    {
        $feed = $record?->value ?? [];

        return array_map(fn ($reel) => [
            'href' => $reel['href'], 'title' => $reel['title'],
            'image' => url('/api/media/'.$reel['filename']),
            'imageKey' => 'facebookReel'.$reel['id'],
        ], $feed);
    }
}
