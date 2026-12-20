<?php

namespace App\Support;

use App\Models\ContentArchive;
use App\Models\Product;
use App\Models\SiteContent;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class ContentHistory
{
    public function __construct(private Collection $modules, private int $user) {}

    private function store(string $module, string $kind, string $label, array $payload): void
    {
        ContentArchive::create(compact('module', 'kind', 'label', 'payload') + ['archived_by' => $this->user]);
    }

    private function removed(array $old, array $new, string $field): iterable
    {
        $keys = array_column($new, $field);
        foreach ($old as $index => $item) {
            if (! in_array($item[$field] ?? null, $keys, true)) {
                yield $index => $item;
            }
        }
    }

    public function capture(string $key, array $old, array $new): void
    {
        $module = SiteFocus::storageKey($key);
        $lists = match ($key) {
            'dealers' => [['Dealer', '', 'id']],
            'hero' => [['Banner', 'slides', 'id']],
            'news' => [['News article', 'cards', 'to']],
            'tips' => [['Tip', '', 'to']],
            'crops' => [['Crop', '', 'to']],
            'footer' => [['Footer link', 'quickLinks', 'to'], ['Social link', 'socials', 'href']],
            'studio' => [['Menu link', 'header.nav', 'to']],
            default => [],
        };
        foreach ($lists as [$kind, $path, $field]) {
            $before = $path ? data_get($old, $path, []) : $old;
            $after = $path ? data_get($new, $path, []) : $new;
            foreach ($this->removed($before, $after, $field) as $index => $item) {
                $payload = compact('path', 'field', 'index', 'item');
                if ($key === 'news') {
                    $payload['article'] = collect($old['articles'] ?? [])->firstWhere('to', $item['to']);
                }
                $this->store($module, $kind, $item['name'] ?? $item['title'] ?? $item['label'] ?? $kind, $payload);
            }
        }
        if ($key !== 'studio') {
            return;
        }

        foreach ($old['pages'] ?? [] as $pageKey => $page) {
            $current = $new['pages'][$pageKey] ?? null;
            if (! $current) {
                if (empty($page['custom'])) {
                    throw ValidationException::withMessages(['value' => 'Built-in pages must remain in the site.']);
                }
                $styles = $this->styles($old, array_column($page['structure'], 'id'));
                $this->store($module, 'Page', $page['title'], compact('pageKey', 'page', 'styles'));

                continue;
            }
            $removedBlocks = [];
            foreach (['structure' => 'Block', 'shapes' => 'Shape', 'blocks' => 'Story'] as $section => $kind) {
                foreach ($this->removed($page[$section] ?? [], $current[$section] ?? [], 'id') as $index => $item) {
                    if ($section === 'shapes' && in_array($item['blockId'], $removedBlocks, true)) {
                        continue;
                    }
                    $payload = compact('pageKey', 'section', 'index', 'item');
                    if ($section === 'structure') {
                        $removedBlocks[] = $item['id'];
                        $payload['styles'] = $this->styles($old, [$item['id']]);
                        $payload['shapes'] = array_values(array_filter($page['shapes'] ?? [], fn ($s) => $s['blockId'] === $item['id']));
                        if ($pageKey === 'home') {
                            $layout = $this->modules->get(SiteFocus::storageKey('builder'))?->value['layout'] ?? [];
                            $payload['position'] = array_search($item['id'], $layout, true);
                        }
                    }
                    $label = $item['title'] ?? $item['props']['title'] ?? $item['type'] ?? $item['kind'] ?? $kind;
                    $this->store($module, $kind, ucfirst($pageKey).' · '.$label, $payload);
                }
            }
            $blocks = collect($current['structure'] ?? [])->keyBy('id');
            foreach ($page['structure'] ?? [] as $block) {
                $next = $blocks->get($block['id']);
                if (! $next || ! in_array($block['type'], ['carousel', 'autoLayout'], true)) {
                    continue;
                }
                $blockId = $block['id'];
                foreach ($this->removed($block['props']['slides'] ?? [], $next['props']['slides'] ?? [], 'id') as $index => $item) {
                    $kind = $block['type'] === 'carousel' ? 'Slide' : 'Card';
                    $this->store($module, $kind, ($item['title'] ?? '') ?: $kind, compact('pageKey', 'blockId', 'index', 'item'));
                }
            }
        }
    }

    private function styles(array $studio, array $ids): array
    {
        return Arr::where($studio['textStyles'] ?? [], fn ($style, $key) => str_starts_with($key, 'block::') && in_array(explode('::', $key)[1], $ids, true));
    }

    private function insert(array &$list, array $payload, string $field = 'id'): void
    {
        $item = $payload['item'];
        abort_if(isset($item[$field]) && in_array($item[$field], array_column($list, $field), true), 409,
            'This item is already in use. Review the current page before restoring it.');
        array_splice($list, $payload['index'], 0, [$item]);
    }

    public function resolve(ContentArchive $entry, bool $permanent): void
    {
        $module = $this->modules->get($entry->module);
        abort_unless($module, 404);
        $payload = $entry->payload;
        $value = $module->value;
        if ($entry->kind === 'Product') {
            $product = Product::where('catalog', $entry->module)->whereNotNull('archived_at')
                ->lockForUpdate()->findOrFail($payload['product_id']);
            if ($permanent) {
                $product->delete();
            } else {
                $product->update(['archived_at' => null]);
            }
        } elseif (! $permanent) {
            if ($entry->kind === 'Page') {
                abort_if(isset($value['pages'][$payload['pageKey']]) ||
                    in_array($payload['page']['route'], array_column($value['pages'], 'route'), true), 409,
                    'Another page uses this address.');
                $value['pages'][$payload['pageKey']] = $payload['page'];
            } elseif (isset($payload['pageKey'])) {
                $pageKey = $payload['pageKey'];
                abort_unless(isset($value['pages'][$pageKey]), 409, 'Restore the parent page first.');
                $page = &$value['pages'][$pageKey];
                if (in_array($entry->kind, ['Slide', 'Card'], true)) {
                    $i = array_search($payload['blockId'], array_column($page['structure'], 'id'), true);
                    abort_if($i === false, 409, 'Restore the parent block first.');
                    $this->insert($page['structure'][$i]['props']['slides'], $payload);
                } else {
                    if ($entry->kind === 'Shape') {
                        $block = $payload['item']['blockId'];
                        abort_unless(in_array($block, array_column($page['structure'], 'id'), true)
                            || ($pageKey === 'home' && str_starts_with($block, 'home-')), 409, 'Restore the parent block first.');
                    }
                    $this->insert($page[$payload['section']], $payload);
                    foreach ($payload['shapes'] ?? [] as $shape) {
                        $this->insert($page['shapes'], ['item' => $shape, 'index' => count($page['shapes'])]);
                    }
                    if (is_int($payload['position'] ?? null)) {
                        $builder = $this->modules[SiteFocus::storageKey('builder')];
                        $layout = $builder->value['layout'];
                        if (! in_array($payload['item']['id'], $layout, true)) {
                            array_splice($layout, $payload['position'], 0, [$payload['item']['id']]);
                            $this->save($builder, ['layout' => $layout]);
                        }
                    }
                }
            } else {
                $path = $payload['path'];
                $list = $path ? data_get($value, $path, []) : $value;
                $this->insert($list, $payload, $payload['field']);
                if ($path) {
                    data_set($value, $path, $list);
                } else {
                    $value = $list;
                }
                if (isset($payload['article'])) {
                    $value['articles'][] = $payload['article'];
                }
            }
            if (! empty($payload['styles'])) {
                $value['textStyles'] = ($value['textStyles'] ?? []) + $payload['styles'];
            }
        }
        if (! $permanent) {
            $this->save($module, $value);
        }
        $entry->delete();
    }

    public function save(SiteContent $module, array $value): void
    {
        $module->value = $value;
        $module->revision = ($module->revision ?? 0) + 1;
        $module->save();
    }
}
