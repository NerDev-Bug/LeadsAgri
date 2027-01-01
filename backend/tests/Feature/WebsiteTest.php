<?php

namespace Tests\Feature;

use App\Models\ContentArchive;
use App\Models\Product;
use App\Models\SiteContent;
use App\Models\User;
use Database\Seeders\SiteContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class WebsiteTest extends TestCase
{
    use RefreshDatabase;

    private User $editor;

    protected function setUp(): void
    {
        parent::setUp();
        config(['site.enabled' => false]);
        $this->editor = User::factory()->create(['email' => config('admin.email'), 'is_admin' => true]);
    }

    private function admin(bool $super = false): void
    {
        Sanctum::actingAs($super
            ? User::factory()->create(['email' => config('admin.super_email'), 'is_admin' => true, 'is_superadmin' => true])
            : $this->editor);
    }

    private function product(string $name, string $slug): array
    {
        return array_replace(array_fill(0, 17, ''), [0 => 'Rice', 1 => $name, 16 => '/products/'.$slug]);
    }

    public function test_seed_is_repeatable_and_crops_survive_consolidation_and_publishing(): void
    {
        $this->seed(SiteContentSeeder::class);
        $this->seed(SiteContentSeeder::class);
        $response = $this->getJson('/api/content')->assertOk()->assertJsonCount(46, 'products')
            ->assertJsonCount(868, 'dealers')->assertJsonCount(5, 'hero.slides')->assertJsonCount(6, 'crops');
        $this->assertDatabaseCount('products', 46);
        $this->assertSame(49, Product::all()->sum(fn ($p) => count($p->crop_notes['crops'])));
        $this->admin();
        $data = $response->json();
        $entries = [];
        foreach (['builder', 'studio', 'homepage', 'footer', 'news', 'dealers', 'hero', 'products', 'crops', 'tips'] as $key) {
            $entries[$key] = ['revision' => $data['_revisions'][$key], 'value' => $data[$key]];
        }
        $this->putJson('/api/admin/content', compact('entries'))->assertOk()->assertJsonCount(10);
        $this->assertDatabaseCount('content_archives', 0);
        $this->putJson('/api/admin/content/products', ['revision' => 2, 'value' => []])->assertOk();
        $this->seed(SiteContentSeeder::class);
        $this->getJson('/api/content')->assertJsonCount(0, 'products')->assertJsonCount(0, 'cropNotes');
        $this->assertDatabaseCount('content_archives', 46);
    }

    public function test_products_are_unique_and_only_superadmins_can_purge_archives(): void
    {
        $this->getJson('/api/admin/archives')->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/admin/archives')->assertForbidden();
        $this->admin();
        $url = '/api/admin/content/products';
        $row = $this->product('Sample Product', 'sample');
        $this->putJson($url, ['value' => [$row, $this->product('  SAMPLE  product ', 'different')]])->assertUnprocessable();
        $this->putJson($url, ['value' => [$row, $this->product('Other', 'sample')]])->assertUnprocessable();
        $this->assertDatabaseCount('products', 0);
        $this->putJson($url, ['value' => [$row]])->assertOk();
        $this->putJson($url, ['value' => [], 'revision' => 1])->assertOk();
        $this->putJson($url, ['value' => [$row], 'revision' => 1])->assertConflict();
        $this->putJson($url, ['value' => [$row], 'revision' => 2])->assertUnprocessable();
        $this->getJson('/api/content')->assertJsonCount(0, 'products')->assertDontSee('Sample Product');
        $id = $this->getJson('/api/admin/archives')->assertJsonMissingPath('0.payload')->json('0.id');
        $this->deleteJson("/api/admin/archives/$id", ['confirmation' => 'DELETE'])->assertForbidden();
        $this->postJson("/api/admin/archives/$id/restore")->assertNoContent();
        $this->getJson('/api/content')->assertJsonPath('products.0.1', 'Sample Product');
        $this->putJson($url, ['revision' => 3, 'value' => []])->assertOk();
        $this->admin(true);
        $id = ContentArchive::sole()->id;
        $this->deleteJson("/api/admin/archives/$id")->assertUnprocessable();
        $this->deleteJson("/api/admin/archives/$id", ['confirmation' => 'DELETE'])->assertNoContent();
        $this->assertDatabaseCount('products', 0);
        $this->assertDatabaseCount('content_archives', 0);
    }

    public function test_restoring_a_dealer_or_article_keeps_intervening_edits_and_the_article_body(): void
    {
        $this->admin();
        $url = '/api/admin/content/dealers';
        $this->putJson($url, ['value' => [['name' => 'Farm', 'id' => '1'], ['name' => 'Store', 'id' => '2']]])->assertOk();
        $this->putJson($url, ['value' => [['name' => 'Updated', 'id' => '2']], 'revision' => 1])->assertOk();
        $news = ['cards' => [['title' => 'Story', 'to' => '/news/story']], 'articles' => [['to' => '/news/story', 'body' => 'Text']]];
        $this->putJson('/api/admin/content/news', ['value' => $news])->assertOk();
        $this->putJson('/api/admin/content/news', ['value' => ['cards' => [], 'articles' => []], 'revision' => 1])->assertOk();
        $this->getJson('/api/content')->assertDontSee('Farm')->assertDontSee('Text');
        foreach (ContentArchive::all() as $entry) {
            $this->postJson("/api/admin/archives/{$entry->id}/restore")->assertNoContent();
        }
        $this->getJson('/api/content')->assertJsonPath('dealers.0.name', 'Farm')
            ->assertJsonPath('dealers.1.name', 'Updated')->assertJsonPath('news.articles.0.body', 'Text');
    }

    public function test_block_restore_includes_layout_styles_and_shapes_and_conflicts_roll_back(): void
    {
        $this->admin();
        $studio = ['pages' => ['home' => ['structure' => [['id' => 'a', 'type' => 'richText']],
            'shapes' => [['blockId' => 'a', 'id' => 's']]]], 'textStyles' => ['block::a::' => ['color' => 'green']]];
        SiteContent::create(['key' => 'studio', 'value' => $studio]);
        SiteContent::create(['key' => 'builder', 'value' => ['layout' => ['a', 'hero']]]);
        $entries = [
            'studio' => ['value' => ['pages' => ['home' => ['structure' => [], 'shapes' => []]]], 'revision' => 1],
            'builder' => ['value' => ['layout' => ['hero']], 'revision' => 2],
        ];
        $this->putJson('/api/admin/content', compact('entries'))->assertConflict();
        $this->assertDatabaseCount('content_archives', 0);
        $entries['builder']['revision'] = 1;
        $this->putJson('/api/admin/content', compact('entries'))->assertOk();
        $id = ContentArchive::sole()->id;
        $this->postJson("/api/admin/archives/$id/restore")->assertNoContent();
        $this->getJson('/api/content')->assertJsonPath('studio', $studio)->assertJsonPath('builder.layout', ['a', 'hero']);
    }

    public function test_public_forms_store_data_once_and_private_drafts_and_uploads_are_isolated(): void
    {
        SiteContent::create(['key' => 'studio', 'value' => ['pages' => ['contact' => ['fields' => ['topics' => 'Dealers | Product']]]]]);
        $data = ['email' => 'visitor@example.com', 'mobile' => '09123456789', 'province' => 'Cebu', 'name' => 'Test Visitor',
            'city' => 'Cebu', 'topic' => 'Product', 'message' => 'Private message'];
        $this->postJson('/api/inquiries', $data)->assertUnprocessable();
        $this->postJson('/api/inquiries', $data + ['consent' => 'on'])->assertNoContent();
        foreach (['visitor@example.com', 'VISITOR@example.com'] as $email) {
            $this->postJson('/api/subscriptions', compact('email'))->assertNoContent();
        }
        $this->assertDatabaseCount('subscriptions', 1);
        $this->getJson('/api/admin/inbox/inquiries')->assertUnauthorized();
        $this->admin();
        $this->getJson('/api/admin/inbox/inquiries')->assertJsonPath('data.0.message', 'Private message');
        $copy = ['state' => '{"private":"editor"}', 'baseline' => '{}', 'view' => 'home', 'savedAt' => 123];
        $this->putJson('/api/admin/draft', compact('copy'))->assertNoContent();
        $this->getJson('/api/admin/draft')->assertJsonPath('copy', $copy);
        $this->admin(true);
        $this->getJson('/api/admin/draft')->assertJsonPath('copy', null);
        $this->getJson('/api/content')->assertDontSee('visitor@example.com')->assertDontSee('private');
        $bytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
        $file = UploadedFile::fake()->createWithContent('image.png', $bytes);
        $path = $this->postJson('/api/admin/media', compact('file'))->assertOk()->json('url');
        $this->assertSame($bytes, $this->get($path)->assertOk()->getContent());
        $this->postJson('/api/admin/media', compact('file'))->assertOk()->assertJsonPath('url', $path);
        $this->assertDatabaseCount('media', 1);
        $this->getJson('/api/admin/media')->assertOk()->assertExactJson([[
            'name' => 'image.png', 'url' => $path, 'uploaded' => true, 'mime' => 'image/png',
        ]]);
        $this->getJson('/api/content')->assertDontSee('image.png');
        config(['site.enabled' => true]);
        $this->getJson('/api/admin/media')->assertNotFound();
    }

    public function test_media_inventory_requires_an_administrator(): void
    {
        $this->getJson('/api/admin/media')->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(['is_admin' => false]));
        $this->getJson('/api/admin/media')->assertForbidden();
    }
}
