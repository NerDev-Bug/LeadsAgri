<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use App\Support\ReelThumbnail;
use App\Support\SiteMedia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MediaController extends Controller
{
    public function reelThumbnail(Request $request, ReelThumbnail $thumbnails)
    {
        $url = $request->validate(['url' => 'required|string|max:2048'])['url'];
        if (! ReelThumbnail::supported($url)) {
            throw ValidationException::withMessages(['url' => 'Use a public Facebook video or Instagram reel link.']);
        }
        $image = $thumbnails->fetch($url);
        if (! $image) {
            throw ValidationException::withMessages(['url' => 'No public thumbnail was available. Retry or choose an image.']);
        }
        $filename = SiteMedia::storeImage($image['bytes'], $image['mime']);

        return ['url' => url('/api/media/'.$filename), 'width' => $image['width'], 'height' => $image['height']];
    }

    public function index()
    {
        // The limited site must never enumerate the full site's images.
        abort_if(config('site.enabled'), 404);
        $names = SiteContent::where('key', 'media_names')->first()?->value ?? [];
        $paths = array_flip(SiteContent::where('key', 'media_paths')->first()?->value ?? []);

        return DB::table('media')->latest('created_at')->orderBy('filename')
            ->get(['filename', 'mime', 'created_at'])
            ->map(function ($image) use ($names, $paths) {
                $file = $image->filename;
                $path = $paths[$file] ?? '';
                $bundled = str_starts_with($path, '/leads/') && ! isset($names[$file]);

                return [
                    'name' => $names[$file] ?? ($path ? basename($path) : substr($file, 0, 12).'.'.pathinfo($file, PATHINFO_EXTENSION)),
                    'url' => $bundled ? $path : url('/api/media/'.$file),
                    'uploaded' => ! $bundled,
                    'mime' => $image->mime,
                ];
            });
    }

    public function store(Request $request)
    {
        $file = $request->validate(['file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']])['file'];
        $filename = SiteMedia::store($file);
        if (! config('site.enabled')) {
            // Keep display names private and independent of immutable media URLs.
            DB::transaction(function () use ($file, $filename) {
                SiteContent::firstOrCreate(['key' => 'media_names'], ['value' => []]);
                $record = SiteContent::where('key', 'media_names')->lockForUpdate()->firstOrFail();
                $names = $record->value;
                $names[$filename] ??= mb_substr($file->getClientOriginalName(), 0, 255);
                $record->update(['value' => $names]);
            }, 3);
        }

        return ['url' => url('/api/media/'.$filename)];
    }

    public function show(string $filename)
    {
        $image = DB::table('media')->where('filename', $filename)->first();
        abort_unless($image, 404);

        return response(base64_decode($image->content), 200, [
            'Content-Type' => $image->mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }
}
