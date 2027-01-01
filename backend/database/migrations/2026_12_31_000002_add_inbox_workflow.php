<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inquiries', function (Blueprint $table) {
            $table->string('status', 24)->default('unread')->index();
            $table->text('staff_note')->nullable();
            $table->date('follow_up_on')->nullable()->index();
            $table->unsignedBigInteger('assigned_to')->nullable()->index();
            $table->unsignedInteger('version')->default(1);
        });
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->timestamp('unsubscribed_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::table('subscriptions', function (Blueprint $table) {
            $table->dropColumn('unsubscribed_at');
        });
        Schema::table('inquiries', function (Blueprint $table) {
            $table->dropColumn(['status', 'staff_note', 'follow_up_on', 'assigned_to', 'version']);
        });
    }
};
