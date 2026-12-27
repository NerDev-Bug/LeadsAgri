<?php

namespace Database\Seeders;

use App\Models\SiteContent;
use App\Support\ProductCatalog;
use App\Support\SiteFocus;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;

class SiteContentSeeder extends Seeder
{
    public function run(): void
    {
        $json = Process::path(base_path('../frontend'))->run(['node', 'scripts/seed-content.mjs'])->throw()->output();
        $defaults = json_decode($json, true, flags: JSON_THROW_ON_ERROR);

        DB::transaction(function () use ($defaults) {
            foreach ($defaults as $key => $value) {
                $record = SiteContent::firstOrNew(['key' => $key]);
                $value = $record->value ?? $value;
                if ($key === 'products' && $value !== ProductCatalog::MARKER) {
                    ProductCatalog::import($key, $value);
                    $value = ProductCatalog::MARKER;
                }
                $record->value = $this->assignIds($key, $value);
                $record->save();

                $scope = SiteFocus::storageKey($key);
                if ($scope === $key || ! in_array($key, config('site.modules'), true)) {
                    continue;
                }
                $focused = SiteContent::firstOrNew(['key' => $scope]);
                // The focused catalog inherits products until first edited.
                if ($key === 'products') {
                    if ($focused->exists && $focused->value !== ProductCatalog::MARKER) {
                        ProductCatalog::import($scope, $focused->value);
                        $focused->update(['value' => ProductCatalog::MARKER]);
                    }

                    continue;
                }
                if ($focused->exists) {
                    $focused->update(['value' => $this->assignIds($key, $focused->value)]);

                    continue;
                }
                $filtered = SiteFocus::visible($key, $record->value, true);
                if ($key === 'studio') {
                    $filtered['header']['nav'] = array_slice(config('site.menu'), 0, -1);
                    $filtered['pages']['home']['fields'] += [
                        'searchHelper' => 'Browse all products', 'popularLabel' => 'Popular searches:',
                        'popular' => 'Rice, Corn, Upland Vegetables',
                    ];
                } elseif ($key === 'footer') {
                    $filtered['quickLinks'] = config('site.menu');
                } elseif ($key === 'homepage') {
                    $filtered['searchPlaceholder'] = 'Search by product or crop';
                }
                $focused->value = $filtered;
                $focused->save();
            }
        });
    }

    private function assignIds(string $key, array $value): array
    {
        $identify = fn ($item) => $item + ['id' => (string) Str::uuid()];
        if ($key === 'dealers') {
            return array_map($identify, $value);
        }
        if ($key === 'hero') {
            $value['slides'] = array_map($identify, $value['slides']);
        }
        if ($key === 'studio') {
            foreach ($value['pages'] as &$page) {
                $page['blocks'] = array_map($identify, $page['blocks'] ?? []);
            }
        }

        return $value;
    }
}
