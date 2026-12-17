<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use App\Support\SiteFocus;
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

    private function keys(): array
    {
        return config('site.enabled') ? array_intersect(self::KEYS, config('site.modules')) : self::KEYS;
    }

    private function records()
    {
        $keys = collect($this->keys());
        $records = SiteContent::whereIn('key', $keys->merge($keys->map(SiteFocus::storageKey(...))))
            ->get()->keyBy('key');

        return $keys->sort()->map(function ($key) use ($records) {
            $content = $records->get(SiteFocus::storageKey($key)) ?? $records->get($key);
            if (! $content) {
                return null;
            }

            return [
                'key' => $key,
                'value' => SiteFocus::visible($key, $content->value, $content->key !== SiteFocus::storageKey($key)),
                'updated_at' => $content->updated_at?->toIso8601String(),
            ];
        })->filter()->values();
    }

    public function publicIndex()
    {
        return $this->records()->pluck('value', 'key');
    }

    public function index()
    {
        return $this->records();
    }

    /**
     * Publish one content module.
     */
    public function update(Request $request, string $key)
    {
        abort_unless(in_array($key, $this->keys(), true), 404);

        $validated = $request->validate([
            'value' => ['required', 'array'],
        ]);

        $content = SiteContent::query()->updateOrCreate(
            ['key' => SiteFocus::storageKey($key)],
            ['value' => SiteFocus::visible($key, $validated['value'])],
        );

        return [
            'key' => $key,
            'value' => $content->value,
            'updated_at' => $content->updated_at?->toIso8601String(),
        ];
    }
}
