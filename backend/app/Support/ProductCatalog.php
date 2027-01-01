<?php

namespace App\Support;

use App\Models\ContentArchive;
use App\Models\Product;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ProductCatalog
{
    public const MARKER = ['catalog' => true];

    public static function active(string $catalog)
    {
        return Product::where('catalog', $catalog)->whereNull('archived_at')->orderBy('position')->orderBy('id')->get();
    }

    // Only the one-time spreadsheet import may combine records. Keep all varying
    // agronomic fields together with the crop they apply to.
    public static function import(string $catalog, array $rows): void
    {
        $groups = [];
        foreach ($rows as $row) {
            $key = Str::slug($row[1]);
            $base = $groups[$key]['details'] ?? null;
            if ($base) {
                if (array_slice($base, 1, 9) !== array_slice($row, 1, 9)) {
                    throw new \RuntimeException("Review conflicting product data for {$row[1]}.");
                }
                $groups[$key]['crop_notes']['crops'][] = [$row[0], ...array_slice($row, 10, 6)];

                continue;
            }
            $groups[$key] = [
                'catalog' => $catalog, 'name' => $row[1], 'name_key' => $key, 'path' => $row[16],
                'details' => $row, 'crop_notes' => ['original' => $row[1], 'crops' => []],
                'position' => count($groups),
            ];
        }
        foreach ($groups as $product) {
            Product::create($product);
        }
    }

    // Called inside the publisher's transaction with a lock on the module.
    public static function publish(string $catalog, array $rows, array $originalPaths, int $user, array $notes = []): void
    {
        $existing = Product::where('catalog', $catalog)->lockForUpdate()->get();
        $byPath = $existing->keyBy('path');
        $byName = $existing->keyBy('name_key');
        $seen = $names = $paths = [];
        foreach ($existing as $item) {
            foreach ($item->crop_notes['crops'] as $crop) {
                $paths[$item->path.'-'.Str::slug($crop[0])] = $item->path;
            }
        }
        foreach ($rows as $i => $row) {
            $name = Str::squish($row[1]);
            $key = Str::slug($name);
            $path = $row[16];
            $original = $originalPaths[$i] ?? $path;
            if ($original === '') {
                $original = "new:$i";
            }
            $product = $byPath->get($original);
            if ($key === '' || strlen($key) > 255 || isset($names[$key]) || isset($paths[$path]) || isset($seen[$original])) {
                throw ValidationException::withMessages(['value' => "Use a unique product name and link for “{$name}”."]);
            }
            foreach ([$product, $byName->get($key), $byPath->get($path)] as $match) {
                if ($match?->archived_at) {
                    throw ValidationException::withMessages(['value' => "“{$match->name}” is archived. Restore it in the archive."]);
                }
                if ($match && $match->path !== $original) {
                    throw ValidationException::withMessages(['value' => "“{$name}” conflicts with an existing product name or link."]);
                }
            }
            $row[1] = $name;
            $names[$key] = $seen[$original] = true;
            $paths[$path] = $original;
            $product ??= new Product(['catalog' => $catalog, 'crop_notes' => ['original' => $name, 'crops' => []]]);
            $guide = $product->crop_notes;
            if (isset($notes[$i])) {
                if (array_column($notes[$i], 0) !== array_column($guide['crops'], 0)) {
                    throw ValidationException::withMessages(['value' => 'Crop assignments changed. Reload the product before editing its notes.']);
                }
                $guide['crops'] = $notes[$i];
            }
            foreach ($guide['crops'] as $crop) {
                $alias = $path.'-'.Str::slug($crop[0]);
                if (Str::slug($crop[0]) === Str::slug($row[0]) ||
                    (isset($paths[$alias]) && $paths[$alias] !== $original) || $byPath->has($alias)) {
                    throw ValidationException::withMessages(['value' => "A crop or link is already in use for “{$name}”."]);
                }
                $paths[$alias] = $original;
            }
            $oldRows = array_map(fn ($cell) => $cell ?? '', $product->details ?? []);
            $changed = $oldRows !== array_map(fn ($cell) => $cell ?? '', $row) || $guide != $product->crop_notes;
            if ($changed) {
                AdminActivity::record($user, 'publish', $catalog, $product->exists ? 'Updated product' : 'Added product', $name);
            }
            $product->crop_notes = $guide;
            $product->fill(['name' => $name, 'name_key' => $key, 'path' => $path, 'details' => $row, 'position' => $i])->save();
        }
        foreach ($byPath as $path => $product) {
            if (! $product->archived_at && ! isset($seen[$path])) {
                $product->update(['archived_at' => now()]);
                ContentArchive::create([
                    'module' => $catalog, 'kind' => 'Product', 'label' => $product->name,
                    'payload' => ['product_id' => $product->id], 'archived_by' => $user,
                ]);
            }
        }
    }
}
