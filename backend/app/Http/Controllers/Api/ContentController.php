<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    /**
     * Keys that may be published by the admin app.
     *
     * @var list<string>
     */
    public const KEYS = [
        'builder',
        'studio',
        'hero',
        'homepage',
        'crops',
        'tips',
        'news',
        'products',
        'dealers',
        'footer',
    ];

    /**
     * Public content overrides consumed by the Nuxt site.
     */
    public function publicIndex()
    {
        return SiteContent::query()
            ->get()
            ->mapWithKeys(fn (SiteContent $content) => [$content->key => $content->value]);
    }

    /**
     * Admin listing with revision metadata.
     */
    public function index()
    {
        return SiteContent::query()
            ->orderBy('key')
            ->get()
            ->map(fn (SiteContent $content) => [
                'key' => $content->key,
                'value' => $content->value,
                'updated_at' => $content->updated_at?->toIso8601String(),
            ]);
    }

    /**
     * Publish one content module.
     */
    public function update(Request $request, string $key)
    {
        abort_unless(in_array($key, self::KEYS, true), 404);

        $validated = $request->validate([
            'value' => ['required', 'array'],
        ]);

        $content = SiteContent::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $validated['value']],
        );

        return [
            'key' => $content->key,
            'value' => $content->value,
            'updated_at' => $content->updated_at?->toIso8601String(),
        ];
    }
}
