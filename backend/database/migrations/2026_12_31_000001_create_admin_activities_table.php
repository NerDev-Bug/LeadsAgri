<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_activities', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('category', 24);
            $table->string('module', 48);
            $table->string('action', 96);
            $table->string('detail', 255)->nullable();
            $table->dateTime('created_at');
            $table->index(['user_id', 'id']);
            $table->index(['category', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_activities');
    }
};
