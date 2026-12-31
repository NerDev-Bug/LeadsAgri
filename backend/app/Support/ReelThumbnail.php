<?php

namespace App\Support;

use DOMDocument;
use GuzzleHttp\Psr7\Uri;
use GuzzleHttp\Psr7\UriResolver;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use LengthException;

class ReelThumbnail
{
    private const MAX_IMAGE = 5 * 1024 * 1024;

    public static function supported(string $url): bool
    {
        if (! self::secure($url)) {
            return false;
        }
        $host = strtolower(parse_url($url, PHP_URL_HOST));
        $path = parse_url($url, PHP_URL_PATH) ?? '';
        if (in_array($host, ['instagram.com', 'www.instagram.com'], true)) {
            return (bool) preg_match('~^/(?:[\w.]+/)?reels?/[\w-]+/?$~D', $path);
        }
        if ($host === 'fb.watch') {
            return (bool) preg_match('~^/[\w-]+/?$~D', $path);
        }
        if (! in_array($host, ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com'], true)) {
            return false;
        }
        if (in_array($path, ['/watch', '/watch/', '/video.php'], true)) {
            parse_str(parse_url($url, PHP_URL_QUERY) ?? '', $params);

            return is_string($params['v'] ?? null) && ctype_digit($params['v']);
        }

        return (bool) preg_match('~^/(?:share/[rv]/[\w-]+|reels?/\d+|(?:[\w.]+/)?videos/(?:[\w-]+/)?\d+)/?$~D', $path);
    }

    private static function secure(string $url): bool
    {
        $parts = parse_url($url);

        return filter_var($url, FILTER_VALIDATE_URL) && ($parts['scheme'] ?? '') === 'https'
            && ! isset($parts['user']) && ! isset($parts['pass']) && ! isset($parts['port'])
            && ! str_contains($url, '\\');
    }

    private static function imageUrl(string $url): bool
    {
        return self::secure($url)
            && preg_match('/^[a-z0-9.-]+\.(fbcdn\.net|cdninstagram\.com)$/iD', parse_url($url, PHP_URL_HOST))
            && ! str_starts_with(parse_url($url, PHP_URL_PATH) ?? '', '/rsrc.php');
    }

    // A share link can redirect several times. Check each new URL before sending
    // a request, including redirects from the image CDN.
    private function download(string $url, bool $image, float $deadline): ?string
    {
        $limit = $image ? self::MAX_IMAGE : 3 * 1024 * 1024;
        for ($hop = 0; $hop <= 4; $hop++) {
            $remaining = $deadline - microtime(true);
            if ($remaining < 1 || ! ($image ? self::imageUrl($url) : self::supported($url))) {
                return null;
            }
            try {
                $response = Http::withoutRedirecting()->connectTimeout(8)->timeout(min(11, $remaining))
                    ->withUserAgent('LEADSAgri/1.0 (reel preview)')
                    ->withOptions(['progress' => static function ($total, $received) use ($limit) {
                        if (max($total, $received) > $limit) {
                            throw new LengthException('Preview exceeds the size limit.');
                        }
                    }])->get($url);
                $location = $response->header('Location');
                if ($response->redirect() && $location) {
                    $url = (string) UriResolver::resolve(new Uri($url), new Uri($location));

                    continue;
                }
                if (! $response->ok() || strlen($response->body()) > $limit) {
                    return null;
                }

                return $response->body();
            } catch (ConnectionException|LengthException|\InvalidArgumentException $error) {
                return null;
            }
        }

        return null;
    }

    public function fetch(string $url, ?string $picture = null): ?array
    {
        $deadline = microtime(true) + 24;
        $html = $this->download($url, false, $deadline);
        $document = new DOMDocument;
        @$document->loadHTML($html ?: '<html></html>', LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
        $covers = [];
        foreach ($document->getElementsByTagName('meta') as $tag) {
            $name = strtolower($tag->getAttribute('property') ?: $tag->getAttribute('name'));
            $src = trim($tag->getAttribute('content'));
            if (in_array($name, ['og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image', 'twitter:image:src'], true)
                && self::imageUrl($src)) {
                $covers[$src] = true;
            }
        }
        if ($picture && self::imageUrl($picture)) {
            $covers[$picture] = true;
        }
        $best = null;
        foreach (array_slice(array_keys($covers), 0, 4) as $src) {
            $bytes = $this->download($src, true, $deadline);
            $size = $bytes ? @getimagesizefromstring($bytes) : false;
            if (! $size || ! in_array($size['mime'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
                continue;
            }
            [$width, $height] = $size;
            if (min($width, $height) < 120 || $width * $height > 25000000) {
                continue;
            }
            if (! $best || $width * $height > $best['width'] * $best['height']) {
                $best = compact('width', 'height', 'bytes') + ['mime' => $size['mime']];
            }
        }

        return $best;
    }
}
