<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentArchive;
use App\Models\SiteContent;
use App\Support\ContentHistory;
use App\Support\FacebookReels;
use App\Support\ProductCatalog;
use App\Support\SiteFocus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class ContentController extends Controller
{
    public const KEYS = ['builder', 'studio', 'hero', 'homepage', 'crops', 'tips', 'news', 'products', 'dealers', 'footer'];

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
            $value = $content->value;
            $extra = [];
            if ($key === 'products' && $value === ProductCatalog::MARKER) {
                $products = ProductCatalog::active($content->key)
                    ->filter(fn ($product) => ! config('site.enabled') || str_starts_with($product->path, '/products/'));
                $value = $products->pluck('details')->all();
                $extra['cropNotes'] = $products->pluck('crop_notes', 'path');
            }

            return [
                'key' => $key,
                'value' => SiteFocus::visible($key, $value, $content->key !== SiteFocus::storageKey($key)),
                'updated_at' => $content->updated_at?->toIso8601String(),
                'revision' => $content->revision,
                ...$extra,
            ];
        })->filter()->values();
    }

    public function publicIndex()
    {
        $records = $this->records();
        $data = $records->pluck('value', 'key');
        $data['_revisions'] = $records->pluck('revision', 'key');
        if ($reels = FacebookReels::published()) {
            $data['facebookReels'] = $reels;
        }
        $products = $records->firstWhere('key', 'products');
        if (isset($products['cropNotes'])) {
            $data['cropNotes'] = $products['cropNotes'];
            $references = SiteContent::where('key', 'references')->first()?->value;
            if ($references) {
                $active = $products['cropNotes']->pluck('original')->flip();
                foreach ($references['stages'] as &$rows) {
                    foreach ($rows as &$row) {
                        $names = explode(' + ', $row[2] ?? '');
                        if (array_diff($names, $active->keys()->all())) {
                            $row = [$row[0], $row[1], null];
                        }
                        if (config('site.enabled')) {
                            $row = [$row[0], null, $row[2]];
                        }
                    }
                }
                if (config('site.enabled')) {
                    unset($references['assets']);
                }
                $data['references'] = $references;
            }
        }

        return $data;
    }

    public function index()
    {
        return $this->records();
    }

    public function update(Request $request, string $key)
    {
        abort_unless(in_array($key, $this->keys(), true), 404);

        return $this->publish($request, [$key => $request->all()])->first();
    }

    public function batch(Request $request)
    {
        $data = $request->validate(['entries' => 'required|array', 'entries.*' => 'array']);

        return $this->publish($request, $data['entries']);
    }

    public function reels(Request $request)
    {
        $rules = [];
        foreach (range(1, 5) as $index) {
            $key = 'farmerStory'.$index;
            $rules[$key.'Title'] = ['string', 'max:200'];
            $rules[$key.'Url'] = ['sometimes', 'required', 'string', 'url:https', 'max:2048'];
            $rules[$key] = ['string', 'max:2048', 'regex:~^(?:/leads/|https?://[^/]+/api/media/)~D'];
        }
        $data = $request->validate([
            'revision' => 'sometimes|integer',
            'fields' => 'required|array:'.implode(',', array_keys($rules)),
            ...collect($rules)->mapWithKeys(fn ($rule, $key) => ['fields.'.$key => $rule])->all(),
        ]);

        // Merge into the stored record, never a client copy of unrelated pages.
        // The normal publish transaction checks the revision again under lock.
        $record = $this->records()->firstWhere('key', 'studio');
        $value = $record['value'] ?? [];
        $value['pages']['home']['fields'] = array_replace($value['pages']['home']['fields'] ?? [], $data['fields']);

        return $this->publish($request, ['studio' => [
            'value' => $value, 'revision' => $data['revision'] ?? 0,
        ]])->first();
    }

    private function publish(Request $request, array $entries)
    {
        foreach ($entries as $key => $entry) {
            abort_unless(in_array($key, $this->keys(), true), 404);
            $rules = match ($key) {
                'products' => [
                    'value' => 'present|array|list', 'value.*' => 'array|list|size:17',
                    'value.*.*' => 'nullable|string', 'value.*.1' => 'required|string|max:255',
                    'value.*.16' => ['required', 'string', 'max:255', 'regex:~^/(products|hybrid-rice-seeds)/[a-z0-9_-]+$~D'],
                    'originalPaths' => 'sometimes|array|list', 'originalPaths.*' => 'nullable|string',
                    'notes' => 'sometimes|array|list', 'notes.*' => 'array|list', 'notes.*.*' => 'array|list|size:7',
                    'notes.*.*.*' => 'nullable|string',
                ],
                'dealers' => ['value' => 'present|array|list', 'value.*.name' => 'required|string', 'value.*.id' => 'required|string|distinct:strict'],
                'tips', 'crops' => ['value' => 'present|array|list', 'value.*.to' => 'required|string|distinct', 'value.*.title' => 'required|string'],
                'news' => ['value.cards' => 'present|array|list', 'value.cards.*.to' => ['required', 'distinct', 'regex:~^/news/[\w-]+$~D'],
                    'value.articles' => 'present|array|list', 'value.articles.*.to' => 'required|string|distinct'],
                'hero' => ['value.slides' => 'required|array|list', 'value.slides.*.id' => 'required|string|distinct:strict'],
                'studio' => ['value.pages' => 'required|array', 'value.pages.*' => 'array', 'value.pages.*.structure' => 'sometimes|array|list',
                    'value.pages.*.structure.*.id' => 'required|string', 'value.pages.*.shapes.*.id' => 'required|string'],
                'builder' => ['value.layout' => 'present|array|list', 'value.layout.*' => 'string|distinct'],
                'footer' => ['value.quickLinks' => 'present|array|list', 'value.socials' => 'present|array|list'],
                default => [],
            };
            Validator::make($entry, $rules + ['value' => 'required|array', 'revision' => 'sometimes|integer'])->validate();
            if ($key === 'news') {
                $cards = array_column($entry['value']['cards'], 'to');
                $articles = array_column($entry['value']['articles'], 'to');
                if (array_diff($cards, $articles) || array_diff($articles, $cards)) {
                    throw ValidationException::withMessages(['value' => 'Each news card needs a matching article.']);
                }
            }
        }

        return DB::transaction(function () use ($entries, $request) {
            $modules = SiteContent::orderBy('id')->lockForUpdate()->get()->keyBy('key');
            $user = $request->user()->id;
            $history = new ContentHistory($modules, $user);
            $changes = [];
            foreach ($entries as $key => $entry) {
                $scope = SiteFocus::storageKey($key);
                $module = $modules->get($scope) ?? new SiteContent(['key' => $scope]);
                $source = $modules->get($scope) ?? $modules->get($key);
                if ($source && ($entry['revision'] ?? null) !== $source->revision) {
                    abort(409, 'This content has changed. Reload before publishing.');
                }
                $value = SiteFocus::visible($key, $entry['value']);
                if ($key === 'products') {
                    if ($source && $source->value !== ProductCatalog::MARKER) {
                        abort(409, 'Import the existing catalog before publishing.');
                    }
                    if (! $module->exists && $source) {
                        foreach (ProductCatalog::active($source->key) as $product) {
                            if (str_starts_with($product->path, '/products/')) {
                                $product->replicate()->fill(['catalog' => $scope])->save();
                            }
                        }
                    }
                    ProductCatalog::publish($scope, $value, $entry['originalPaths'] ?? [], $user, $entry['notes'] ?? []);
                    $value = ProductCatalog::MARKER;
                } else {
                    $old = $source ? SiteFocus::visible($key, $source->value, ! $module->exists) : [];
                    $history->capture($key, $old, $value);
                }
                $changes[] = [$module, $value];
            }
            foreach ($changes as [$module, $value]) {
                $history->save($module, $value);
            }

            return $this->records()->whereIn('key', array_keys($entries))->values();
        }, 3);
    }

    public function archives()
    {
        return ContentArchive::whereIn('module', array_map(SiteFocus::storageKey(...), $this->keys()))
            ->latest('id')->get(['id', 'module', 'kind', 'label', 'created_at']);
    }

    public function restore(Request $request, int $id)
    {
        return $this->resolve($request, $id, false);
    }

    public function destroy(Request $request, int $id)
    {
        abort_unless($request->user()->is_superadmin, 403, 'Only a superadmin can permanently delete an archived item.');
        $request->validate(['confirmation' => 'required|string|in:DELETE']);

        return $this->resolve($request, $id, true);
    }

    private function resolve(Request $request, int $id, bool $permanent)
    {
        DB::transaction(function () use ($request, $id, $permanent) {
            $modules = SiteContent::orderBy('id')->lockForUpdate()->get()->keyBy('key');
            $entry = ContentArchive::whereIn('module', array_map(SiteFocus::storageKey(...), $this->keys()))
                ->lockForUpdate()->findOrFail($id);
            (new ContentHistory($modules, $request->user()->id))->resolve($entry, $permanent);
        }, 3);

        return response()->noContent();
    }
}
