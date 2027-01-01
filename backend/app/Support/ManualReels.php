<?php

namespace App\Support;

use App\Models\SiteContent;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Kept separately so a Facebook sync or a site builder publish cannot erase manual entries.
final class ManualReels
{
    public const KEY = 'manual_reels';

    public static function rules(bool $publishing): array
    {
        return [
            'manualRevision' => [$publishing ? 'required' : 'sometimes', 'integer', 'min:0'],
            'manualReels' => ['sometimes', 'array', 'list'],
            'manualReels.*' => ['array:imageKey,href,title,image'],
            'manualReels.*.imageKey' => ['required', 'distinct:strict', 'regex:/^manualReel-[a-f0-9-]{36}$/D'],
            'manualReels.*.title' => ['present', 'nullable', 'string', 'max:200'],
            'manualReels.*.href' => ['required', 'string', 'max:2048', 'distinct:strict'],
            'manualReels.*.image' => ['required', 'string', 'max:2048'],
        ];
    }

    public static function published(): ?array
    {
        $record = SiteContent::where('key', self::KEY)->first();
        if (! $record) {
            return null;
        }

        return [
            'revision' => $record->revision,
            'items' => array_map(function ($item) {
                if (str_starts_with($item['image'], '/api/media/')) {
                    $item['image'] = url($item['image']);
                }

                return $item;
            }, $record->value),
        ];
    }

    public static function publish(array $items, int $revision, int $user): array
    {
        $files = [];
        foreach ($items as $index => $item) {
            $number = $index + 1;
            if (! ReelThumbnail::supported($item['href'])) {
                throw ValidationException::withMessages(["manualReels.$index.href" => "Use a public Facebook or Instagram reel link for reel $number."]);
            }
            $items[$index]['title'] = $item['title'] ?? '';
            $image = $item['image'];
            if (str_starts_with($image, '/leads/') && ! str_contains($image, '..') && ! str_contains($image, '\\')) {
                continue;
            }
            $filename = basename($image);
            if (! preg_match('/^[a-f0-9]{64}\.(jpg|png|webp)$/D', $filename) || $image !== url('/api/media/'.$filename)) {
                throw ValidationException::withMessages(["manualReels.$index.image" => "Upload or choose a cover for reel $number."]);
            }
            $files[] = $filename;
            $items[$index]['image'] = '/api/media/'.$filename;
        }
        if ($files && DB::table('media')->whereIn('filename', $files)->count() !== count(array_unique($files))) {
            throw ValidationException::withMessages(['manualReels' => 'A cover is no longer available. Upload it again.']);
        }

        $record = SiteContent::where('key', self::KEY)->lockForUpdate()->first() ?? new SiteContent(['key' => self::KEY]);
        abort_if(($record->revision ?? 0) !== $revision, 409, 'The reel list has changed. Reload before publishing.');
        $previous = array_column($record->value ?? [], 'imageKey');
        $current = array_column($items, 'imageKey');
        $record->value = $items;
        $record->revision = $revision + 1;
        $record->save();

        $added = count(array_diff($current, $previous));
        $removed = count(array_diff($previous, $current));
        AdminActivity::record($user, 'publish', 'reels', 'Published manual reels', "$added added, $removed removed, ".count($items).' total');

        return self::published();
    }
}
