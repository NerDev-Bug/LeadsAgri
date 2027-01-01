<?php

namespace Tests\Feature;

use App\Models\SiteContent;
use App\Models\User;
use App\Support\ProductCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SiteFocusTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['site.enabled' => true]);
        Sanctum::actingAs(User::factory()->create(['email' => config('admin.email'), 'is_admin' => true]));
    }

    public function test_both_indexes_hide_unrelated_saved_content_and_direct_writes_are_blocked(): void
    {
        $hidden = ['label' => 'OLD-CONTENT', 'to' => '/careers'];
        $news = ['label' => 'News', 'to' => '/news'];
        $records = [
            'tips' => [$hidden],
            'crops' => [$hidden],
            'hero' => ['slides' => [$news, $hidden]],
            'footer' => ['quickLinks' => [$hidden, $news], 'socials' => [['href' => 'https://digisaka.app/OLD-CONTENT']]],
            'builder' => ['layout' => ['news', 'tips', 'solutions', 'farmers']],
            'homepage' => ['tips' => $hidden, 'news' => ['title' => 'Current']],
            'studio' => [
                'header' => ['nav' => [$news, $hidden]],
                'pages' => [
                    'custom-hidden' => ['title' => 'OLD-CONTENT'],
                    'contact' => ['title' => 'OLD-CONTENT'],
                    'home' => ['fields' => ['digisakaTo' => 'OLD-CONTENT'], 'shapes' => [['blockId' => 'home-tips', 'text' => 'OLD-CONTENT']]],
                    'about' => ['title' => 'About', 'structure' => [
                        ['type' => 'carousel', 'id' => 'stories', 'props' => ['slides' => [
                            ['ctaLabel' => 'OLD-CONTENT', 'ctaTo' => '/contact-us', 'title' => 'Story'],
                            ['ctaLabel' => 'News', 'ctaTo' => '/news'],
                        ]]],
                        ['type' => 'tipsCatalog', 'id' => 'OLD-CONTENT'],
                    ]],
                    'productDetail' => ['fields' => ['buyTo' => '/OLD-CONTENT']],
                ],
                'textStyles' => ['block::home-tips::' => ['code' => 'OLD-CONTENT']],
            ],
            'products' => [[1 => 'OLD-CONTENT', 16 => '/hybrid-rice-seeds/old'], [1 => 'Rice', 16 => '/products/rice']],
        ];
        foreach ($records as $key => $value) {
            SiteContent::create(compact('key', 'value'));
        }
        $this->getJson('/api/content')->assertOk()->assertDontSee('OLD-CONTENT')
            ->assertJsonMissingPath('tips')->assertJsonMissingPath('crops')
            ->assertJsonPath('builder.layout', ['news', 'farmers'])
            ->assertJsonPath('studio.pages.about.title', 'About')
            ->assertJsonPath('studio.pages.about.structure.0.props.slides.0', ['title' => 'Story'])
            ->assertJsonPath('studio.pages.about.structure.0.props.slides.1.ctaTo', '/news')
            ->assertJsonPath('products.0.1', 'Rice');
        $this->getJson('/api/admin/content')->assertOk()->assertDontSee('OLD-CONTENT');
        $this->putJson('/api/admin/content/tips', ['value' => [$news]])->assertNotFound();
        $this->putJson('/api/admin/content/focus:studio', ['value' => [$news]])->assertNotFound();
    }

    public function test_focused_publishing_preserves_the_full_site_and_can_be_switched_back(): void
    {
        $original = ['layout' => ['hero', 'tips', 'news']];
        SiteContent::create(['key' => 'builder', 'value' => $original]);
        $this->putJson('/api/admin/content/builder', ['revision' => 1, 'value' => ['layout' => ['news', 'tips', 'hero']]])
            ->assertOk()->assertJsonPath('key', 'builder')->assertJsonPath('value.layout', ['news', 'hero']);
        $this->getJson('/api/content')->assertExactJson(['builder' => ['layout' => ['news', 'hero']], '_revisions' => ['builder' => 1]]);
        config(['site.enabled' => false]);
        $this->getJson('/api/content')->assertExactJson(['builder' => $original, '_revisions' => ['builder' => 1]]);
        $this->getJson('/api/admin/content')->assertOk()->assertJsonCount(1)->assertJsonPath('0.value', $original);
    }

    public function test_focused_stories_and_product_changes_survive_a_switch_while_news_and_dealers_are_shared(): void
    {
        $seed = array_replace(array_fill(0, 17, ''), [1 => 'Original seed', 16 => '/hybrid-rice-seeds/original']);
        $product = array_replace(array_fill(0, 17, ''), [1 => 'Example product', 16 => '/products/example']);
        ProductCatalog::import('products', [$seed]);
        SiteContent::create(['key' => 'products', 'value' => ProductCatalog::MARKER]);
        $story = [
            'farmerStory1' => '/leads/rice.webp',
            'farmerStory1Title' => 'A grower in Luzon',
            'farmerStory1Url' => 'https://www.facebook.com/leadsagri/videos/123/',
            'searchHelper' => 'View the catalog',
        ];
        $studio = [
            'pages' => [
                'home' => [
                    'fields' => [...$story, 'farmerStory2Url' => 'javascript:alert(1)', 'seedsCtaTo' => '/hybrid-rice-seeds'],
                    'structure' => [
                        ['type' => 'richText', 'id' => 'focus-new'],
                        ['type' => 'richText', 'id' => 'legacy-campaign'],
                    ],
                ],
                'about' => ['title' => 'Our company'],
            ],
        ];
        $this->putJson('/api/admin/content/studio', ['value' => $studio])->assertOk()
            ->assertJsonPath('value.pages.home.fields', $story)
            ->assertJsonCount(1, 'value.pages.home.structure')
            ->assertJsonPath('value.pages.home.structure.0.id', 'focus-new');
        $this->putJson('/api/admin/content/products', ['revision' => 1, 'value' => [$product, $seed]])->assertOk()
            ->assertJsonPath('value', [$product]);
        $this->putJson('/api/admin/content/dealers', ['value' => [['name' => 'Local dealer', 'id' => 'dealer-id']]])->assertOk();
        $this->putJson('/api/admin/content/news', ['value' => ['cards' => [['to' => '/news/new-story']], 'articles' => [['to' => '/news/new-story']]]])->assertOk();

        config(['site.enabled' => false]);
        $this->getJson('/api/content')->assertJsonMissingPath('studio')
            ->assertJsonPath('products', [$seed])
            ->assertJsonPath('news.cards.0.to', '/news/new-story')
            ->assertJsonPath('dealers.0.name', 'Local dealer');
        config(['site.enabled' => true]);
        $this->getJson('/api/content')->assertJsonPath('studio.pages.home.fields', $story)
            ->assertJsonPath('studio.pages.about.title', 'Our company')
            ->assertJsonPath('products', [$product]);
    }
}
