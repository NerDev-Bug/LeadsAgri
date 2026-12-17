<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\SiteMedia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MediaController extends Controller
{
    public function store(Request $request)
    {
        $file = $request->validate(['file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']])['file'];
        $filename = SiteMedia::store($file);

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
