<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\File\File;

class SiteMedia
{
    public static function store(File $file): string
    {
        $mime = $file->getMimeType();
        $extension = match ($mime) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            default => throw new \InvalidArgumentException('Unsupported site image format.'),
        };
        $filename = hash_file('sha256', $file->getPathname()).'.'.$extension;

        if (! DB::table('media')->where('filename', $filename)->exists()) {
            DB::table('media')->upsert([
                'filename' => $filename,
                'mime' => $mime,
                'content' => base64_encode($file->getContent()),
                'created_at' => now(),
                'updated_at' => now(),
            ], ['filename'], ['updated_at']);
        }

        return $filename;
    }
}
