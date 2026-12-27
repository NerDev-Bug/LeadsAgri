<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('catalog', 32)->default('products');
            $table->dropUnique(['name_key']);
            $table->dropUnique(['path']);
            $table->unique(['catalog', 'path']);
            $table->unique(['catalog', 'name_key']);
        });
        Schema::create('studio_drafts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('scope', 32);
            $table->json('snapshot')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'scope']);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropUnique(['catalog', 'path']);
            $table->dropUnique(['catalog', 'name_key']);
            $table->unique('name_key');
            $table->unique('path');
            $table->dropColumn('catalog');
        });
        Schema::dropIfExists('studio_drafts');
    }
};
