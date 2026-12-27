<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->boolean('is_superadmin')->default(false));
        Schema::table('site_contents', fn (Blueprint $table) => $table->unsignedBigInteger('revision')->default(1));
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('name_key')->unique();
            $table->string('path')->unique();
            $table->json('details');
            $table->json('crop_notes');
            $table->unsignedInteger('position');
            $table->timestamp('archived_at')->nullable()->index();
            $table->timestamps();
        });
        Schema::create('content_archives', function (Blueprint $table) {
            $table->id();
            $table->string('module');
            $table->string('kind');
            $table->text('label');
            $table->json('payload');
            $table->foreignId('archived_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            foreach (['name', 'email', 'mobile', 'province', 'city', 'topic'] as $field) {
                $table->string($field);
            }
            $table->text('message');
            $table->timestamp('consented_at');
            $table->timestamps();
        });
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->timestamps();
        });
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('filename')->unique();
            $table->string('mime');
            $table->longText('content');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['media', 'subscriptions', 'inquiries', 'content_archives', 'products'] as $name) {
            Schema::dropIfExists($name);
        }
        Schema::table('site_contents', fn (Blueprint $table) => $table->dropColumn('revision'));
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('is_superadmin'));
    }
};
