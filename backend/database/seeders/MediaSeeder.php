<?php

namespace Database\Seeders;

use App\Models\SiteContent;
use App\Support\SiteMedia;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Symfony\Component\HttpFoundation\File\File as Image;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $record = SiteContent::firstOrNew(['key' => 'media_paths']);
        $paths = $record->value ?? [];

        foreach ([
            '/leads/' => base_path('../frontend/public/leads'),
            '/uploads/content/' => public_path('uploads/content'),
        ] as $prefix => $directory) {
            if (! is_dir($directory)) {
                continue;
            }
            foreach (File::allFiles($directory) as $file) {
                if (! in_array(strtolower($file->getExtension()), ['jpg', 'jpeg', 'png', 'webp'], true)) {
                    continue;
                }
                $path = $prefix.str_replace('\\', '/', $file->getRelativePathname());
                $paths[$path] = SiteMedia::store(new Image($file->getPathname()));
            }
        }

        ksort($paths);
        $record->value = $paths;
        $record->save();
    }
}
