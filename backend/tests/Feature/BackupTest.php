<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;
use PDO;
use Tests\TestCase;
use ZipArchive;

class BackupTest extends TestCase
{
    use DatabaseMigrations;

    public function test_only_superadmins_can_list_create_or_download_backups(): void
    {
        $endpoint = '/api/admin/backups';
        $this->getJson($endpoint)->assertUnauthorized();
        $this->postJson($endpoint)->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(['email' => config('admin.email'), 'is_admin' => true]));
        $this->getJson($endpoint)->assertForbidden();
        $this->postJson($endpoint)->assertForbidden();
        $this->getJson($endpoint.'/leads-20261217-235959-111111111111.zip')->assertForbidden();
    }

    public function test_a_backup_requires_a_key_and_can_be_opened_as_an_independent_database(): void
    {
        $directory = storage_path('framework/testing/backup-'.bin2hex(random_bytes(12)));
        $secret = bin2hex(random_bytes(32));
        config(['backups.directory' => $directory, 'backups.password' => $secret]);
        $owner = User::factory()->create(['email' => config('admin.super_email'), 'is_admin' => true, 'is_superadmin' => true]);
        Sanctum::actingAs($owner);
        $endpoint = '/api/admin/backups';

        try {
            $this->getJson($endpoint)->assertExactJson([]);
            $result = $this->postJson($endpoint)->assertCreated();
            $name = $result->json('name');
            $this->assertGreaterThan(0, $result->json('bytes'));
            $this->getJson($endpoint)->assertJsonCount(1)->assertJsonPath('0.name', $name);
            $this->get($endpoint.'/'.$name)->assertDownload($name);
            $this->get($endpoint.'/.lock')->assertNotFound();
            $this->get($endpoint.'/leads.sql')->assertNotFound();

            $zip = new ZipArchive;
            $this->assertTrue($zip->open($directory.'/'.$name, ZipArchive::RDONLY));
            $this->assertSame(ZipArchive::EM_AES_256, $zip->statIndex(0)['encryption_method']);
            $this->assertFalse(@$zip->getStream('leads.sqlite'));
            $zip->setPassword($secret);
            $this->assertTrue($zip->extractTo($directory, 'leads.sqlite'));
            $zip->close();
            $db = new PDO('sqlite:'.$directory.'/leads.sqlite');
            $this->assertSame($owner->email, $db->query('select email from users')->fetchColumn());
            $this->assertSame('ok', $db->query('pragma integrity_check')->fetchColumn());
        } finally {
            unset($db, $zip);
            File::deleteDirectory($directory);
        }
    }
}
