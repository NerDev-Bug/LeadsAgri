<?php

namespace App\Support;

use Illuminate\Support\Arr;

class SiteFocus
{
    // Mixed modules also contain the original site layout, links and seed rows.
    // Keep those originals intact while the limited site is being edited.
    public static function storageKey(string $key): string
    {
        return config('site.enabled') && ! in_array($key, ['news', 'dealers'], true)
            ? 'focus:'.$key
            : $key;
    }

    public static function visible(string $key, array $value, bool $inherited = false): array
    {
        if (! config('site.enabled')) {
            return $value;
        }

        return match ($key) {
            'builder' => ['layout' => array_values(array_filter($value['layout'] ?? [], fn ($id) =>
                in_array($id, config('site.home'), true) || str_starts_with($id, 'focus-')))],
            'homepage' => Arr::only($value, $inherited
                ? ['farmers', 'dealer', 'news']
                : ['searchPlaceholder', 'farmers', 'dealer', 'news']),
            'hero' => ['slides' => self::links($value['slides'] ?? [])],
            'products' => array_values(array_filter($value, fn ($row) =>
                preg_match('~^/products/[\w-]+$~D', $row[16] ?? ''))),
            'footer' => [
                ...Arr::only($value, ['about']),
                'socials' => array_values(array_filter($value['socials'] ?? [], fn ($link) => self::external($link['href'] ?? ''))),
                'quickLinks' => self::links($value['quickLinks'] ?? []),
            ],
            'news' => [
                'cards' => self::links($value['cards'] ?? []),
                'articles' => self::links($value['articles'] ?? []),
            ],
            'studio' => self::studio($value, $inherited),
            'dealers' => $value,
            default => [],
        };
    }

    private static function destination(string $to): bool
    {
        return in_array($to, array_column(config('site.menu'), 'to'), true)
            || preg_match('~^/(products|news)/[\w-]+$~D', $to);
    }

    private static function links(array $links): array
    {
        return array_values(array_filter($links, fn ($link) => self::destination($link['to'] ?? '')));
    }

    private static function external(string $url): bool
    {
        return filter_var($url, FILTER_VALIDATE_URL)
            && parse_url($url, PHP_URL_SCHEME) === 'https'
            && ! preg_match('/(^|\.)digisaka\.app$/i', parse_url($url, PHP_URL_HOST) ?? '');
    }

    // Page fields, block properties and nested carousel slides all carry links.
    // Leave missing fields out so the renderer can use the active page defaults.
    private static function pageLinks(array $data): array
    {
        foreach ($data as $name => $value) {
            if (is_array($value)) {
                $data[$name] = self::pageLinks($value);
            } elseif (is_string($name) && is_string($value) && $value !== '') {
                if (str_ends_with($name, 'To') && ! self::destination($value)) {
                    unset($data[$name], $data[substr($name, 0, -2).'Label']);
                } elseif (str_ends_with($name, 'Url') && ! self::destination($value) && ! self::external($value)) {
                    unset($data[$name]);
                }
            }
        }

        return $data;
    }

    private static function studio(array $value, bool $inherited): array
    {
        $result = Arr::only($value, ['theme', 'header', 'footer', 'pages', 'textStyles']);
        $result['theme'] = Arr::except($value['theme'] ?? [], ['seedBand', 'tipsBand', 'digisakaBand']);
        $result['footer'] = Arr::only($value['footer'] ?? [], ['quickLinksLabel', 'connectLabel']);
        $result['header']['nav'] = self::links($value['header']['nav'] ?? []);
        if (($value['header']['ctaTo'] ?? '') !== '/where-to-buy') {
            unset($result['header']['ctaTo'], $result['header']['ctaLabel']);
        }
        $result['pages'] = [];
        $ids = [];
        foreach (Arr::only($value['pages'] ?? [], config('site.pages')) as $key => $page) {
            if (! empty($page['custom'])) {
                continue;
            }
            unset($page['route']);
            if (isset($page['structure'])) {
                $page['structure'] = array_values(array_filter($page['structure'], function ($block) use ($key) {
                    return in_array($block['type'] ?? '', config('site.blocks'), true)
                        && ($key !== 'home' || str_starts_with($block['id'] ?? '', 'focus-'));
                }));
            }
            $blockIds = array_column($page['structure'] ?? [], 'id');
            if ($key === 'home') {
                $blockIds = array_merge($blockIds, array_map(fn ($id) => 'home-'.$id, config('site.home')));
                $page['fields'] = array_filter($page['fields'] ?? [], fn ($name) =>
                    preg_match('/^(farmerStory[1-5](Title|Url)?|farmersCta(Url)?|map|dealer(Select|Choose|ChooseTo|CtaTo)|viewAllNews(To)?|popular(Label)?|searchHelper|noSuggestions)$/D', $name),
                    ARRAY_FILTER_USE_KEY);
                if ($inherited) {
                    unset($page['fields']['searchHelper'], $page['fields']['popular'], $page['fields']['popularLabel']);
                }
            }
            $page['shapes'] = array_values(array_filter($page['shapes'] ?? [], fn ($shape) =>
                in_array($shape['blockId'] ?? '', $blockIds, true)));
            $ids = array_merge($ids, $blockIds);
            $result['pages'][$key] = self::pageLinks($page);
        }
        $result['textStyles'] = array_filter($value['textStyles'] ?? [], function ($name) use ($ids) {
            $parts = explode('::', $name);

            return in_array($parts[1] ?? '', $parts[0] === 'global' ? ['header', 'footer'] : $ids, true);
        }, ARRAY_FILTER_USE_KEY);

        return $result;
    }
}
