<?php

namespace Tests\Feature;

use App\Models\SiteContent;
use App\Models\User;
use App\Support\FacebookReels;
use App\Support\ReelThumbnail;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReelsTest extends TestCase
{
    use RefreshDatabase;

    private const THUMBNAIL = '/api/admin/reel-thumbnail';
    private const REELS = '/api/admin/content/reels';
    private const LINK = 'https://www.facebook.com/share/r/1A5QRQTXAH/';

    protected function setUp(): void
    {
        parent::setUp();
        config(['site.enabled' => false]);
        Http::preventStrayRequests();
    }

    private function admin(): void
    {
        Sanctum::actingAs(User::factory()->create(['email' => config('admin.email'), 'is_admin' => true]));
    }

    public function test_schedule_requires_page_access_and_runs_every_fifteen_minutes(): void
    {
        config(['services.facebook.page_id' => null, 'services.facebook.page_token' => null]);
        $event = collect(app(Schedule::class)->events())->first(fn ($event) => str_contains($event->command ?? '', 'leads:sync-reels'));
        $this->assertSame('*/15 * * * *', $event->expression);
        $this->assertFalse($event->filtersPass(app()));
        config(['services.facebook.page_id' => '123', 'services.facebook.page_token' => 'fixture-token']);
        $this->assertTrue($event->filtersPass(app()));
    }

    public function test_scheduled_import_paginates_and_publishes_new_uploads_first_without_redownloading(): void
    {
        config(['services.facebook.page_id' => '123', 'services.facebook.page_token' => 'fixture-token']);
        $older = ['id' => '701', 'created_time' => '2026-01-01T12:00:00Z', 'picture' => 'https://a.fbcdn.net/old.jpg'];
        $newer = ['id' => '702', 'created_time' => '2026-01-02T12:00:00Z', 'description' => 'A new story'];
        $next = ['next' => 'https://example.org/ignored', 'cursors' => ['after' => 'cursor2']];
        Http::fake([
            'https://graph.facebook.com/v27.0/123/video_reels*' => Http::sequence()
                ->push(['data' => [$older]])
                ->push(['data' => [$older], 'paging' => $next])
                ->push(['data' => [$newer, $older]]),
            'https://www.facebook.com/reel/701/' => Http::response('No metadata'),
            'https://www.facebook.com/reel/702/' => Http::response('<meta property="og:image" content="https://a.fbcdn.net/new.jpg">'),
            'https://a.fbcdn.net/old.jpg' => Http::response($this->png(360, 640)),
            'https://a.fbcdn.net/new.jpg' => Http::response($this->png(720, 1280)),
        ]);
        $this->artisan('leads:sync-reels')->assertSuccessful();
        $this->getJson('/api/content')->assertJsonCount(1, 'facebookReels');
        $this->artisan('leads:sync-reels')->assertSuccessful();
        $feed = $this->getJson('/api/content')->assertOk()->assertJsonCount(2, 'facebookReels')
            ->assertJsonPath('facebookReels.0.title', 'A new story')
            ->assertJsonPath('facebookReels.0.href', 'https://www.facebook.com/reel/702/')
            ->assertJsonPath('facebookReels.1.imageKey', 'facebookReel701');
        $this->assertSame($this->png(720, 1280), $this->get($feed->json('facebookReels.0.image'))->assertOk()->getContent());
        Http::assertSent(fn (Request $r) => $r->hasHeader('Authorization', 'Bearer fixture-token') && str_contains($r->url(), 'after=cursor2'));
        Http::assertSentCount(7);
        $this->assertDatabaseCount('media', 2);
    }

    public function test_page_error_does_not_replace_the_last_successful_feed(): void
    {
        config(['services.facebook.page_id' => '123', 'services.facebook.page_token' => 'fixture-token']);
        $saved = [['id' => '701', 'title' => 'Saved', 'href' => 'https://www.facebook.com/reel/701/', 'filename' => 'saved.jpg']];
        SiteContent::create(['key' => FacebookReels::KEY, 'value' => $saved]);
        Http::fake(['https://graph.facebook.com/*' => Http::response(['error' => ['code' => 190]], 400)]);
        try {
            app(FacebookReels::class)->sync(app(ReelThumbnail::class));
            $this->fail('Expected a failed import');
        } catch (\RuntimeException $error) {
            $this->assertStringContainsString('Facebook did not return reels', $error->getMessage());
        }
        $this->getJson('/api/content')->assertJsonPath('facebookReels.0.title', 'Saved');
    }

    private function png(int $width, int $height): string
    {
        $chunk = fn ($type, $data) => pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data));
        $rows = str_repeat("\0", $height * (1 + $width * 3));

        return "\x89PNG\r\n\x1a\n".$chunk('IHDR', pack('N2C5', $width, $height, 8, 2, 0, 0, 0))
            .$chunk('IDAT', gzcompress($rows)).$chunk('IEND', '');
    }

    public function test_only_admins_can_request_a_cover_or_publish_reels(): void
    {
        $this->postJson(self::THUMBNAIL)->assertUnauthorized();
        $this->patchJson(self::REELS)->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create());
        $this->postJson(self::THUMBNAIL)->assertForbidden();
        $this->patchJson(self::REELS)->assertForbidden();
    }

    public function test_share_link_uses_the_largest_real_cover_and_persists_it_once(): void
    {
        $this->admin();
        $hd = $this->png(720, 1280);
        Http::fake([
            self::LINK => Http::response('', 302, ['Location' => '/reel/123/?share=1']),
            'https://www.facebook.com/reel/123/?share=1' => Http::response(
                '<meta property="og:image" content="https://a.fbcdn.net/small.jpg">'
                .'<meta content="https://b.fbcdn.net/big.jpg?a=1&amp;b=2" property="og:image:secure_url">'
                .'<meta name="twitter:image" content="https://a.fbcdn.net/small.jpg">'
            ),
            'https://a.fbcdn.net/small.jpg' => Http::response($this->png(240, 426)),
            'https://b.fbcdn.net/big.jpg?a=1&b=2' => Http::response($hd),
        ]);
        $response = $this->postJson(self::THUMBNAIL, ['url' => self::LINK])->assertOk()
            ->assertJsonPath('width', 720)->assertJsonPath('height', 1280);
        $this->postJson(self::THUMBNAIL, ['url' => self::LINK])->assertExactJson($response->json());
        $this->assertDatabaseCount('media', 1);
        $this->assertSame($hd, $this->get($response->json('url'))->assertOk()->getContent());
        $this->assertDatabaseCount('site_contents', 0);
    }

    public function test_only_supported_video_links_and_cdn_images_are_requested(): void
    {
        $this->admin();
        foreach (['http://facebook.com/reel/123', 'https://example.org/reel/123', 'https://facebook.com/',
            'https://www.facebook.com@localhost/reel/12', 'https://www.facebook.com:8080/reel/123'] as $url) {
            $this->postJson(self::THUMBNAIL, compact('url'))->assertUnprocessable();
        }
        Http::assertNothingSent();
        Http::fake([
            self::LINK => Http::response('', 302, ['Location' => 'https://localhost/reel/1']),
            'https://www.instagram.com/reel/xyz/' => Http::response(
                '<meta property="og:image" content="https://s.cdninstagram.com/p.jpg">'
                .'<meta name="twitter:image" content="https://example.org/unrelated.jpg">'
            ),
            'https://s.cdninstagram.com/p.jpg' => Http::response('', 302, ['Location' => 'https://localhost/cover']),
            'https://facebook.com/reel/456' => Http::response('<meta property="og:image" content="https://b.fbcdn.net/fake.jpg">'),
            'https://b.fbcdn.net/fake.jpg' => Http::response('not a picture', 200, ['Content-Type' => 'image/jpeg']),
            'https://facebook.com/reel/789' => Http::response('<title>Sign in</title>'),
        ]);
        foreach ([self::LINK, 'https://www.instagram.com/reel/xyz/', 'https://facebook.com/reel/456', 'https://facebook.com/reel/789'] as $url) {
            $this->postJson(self::THUMBNAIL, compact('url'))->assertUnprocessable();
        }
        Http::assertSentCount(6);
        $this->assertDatabaseCount('media', 0);
    }

    public function test_reels_update_only_home_video_fields_and_detect_conflicts(): void
    {
        $this->admin();
        $value = ['pages' => ['home' => ['fields' => ['farmersCta' => 'More stories']], 'about' => ['title' => 'About']]];
        SiteContent::create(['key' => 'studio', 'value' => $value]);
        $fields = ['farmerStory1Url' => self::LINK, 'farmerStory1Title' => 'New reel', 'farmerStory1' => '/leads/test.jpg'];
        $this->patchJson(self::REELS, ['revision' => 1, 'fields' => $fields])->assertOk()->assertJsonPath('revision', 2);
        $this->patchJson(self::REELS, ['revision' => 1, 'fields' => ['farmerStory1Title' => 'Stale']])->assertConflict();
        foreach ([['other' => 'Unrelated'], ['farmerStory1Url' => 'javascript:alert(1)'], ['farmerStory1' => 'https://unrelated.example/img.jpg']] as $invalid) {
            $this->patchJson(self::REELS, ['revision' => 2, 'fields' => $invalid])->assertUnprocessable();
        }
        $value['pages']['home']['fields'] += $fields;
        $this->getJson('/api/content')->assertJsonPath('studio', $value)->assertJsonPath('_revisions.studio', 2);
        $this->assertDatabaseCount('content_archives', 0);
    }
}
