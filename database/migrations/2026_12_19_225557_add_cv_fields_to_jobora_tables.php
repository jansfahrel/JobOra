<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->boolean('requires_cv')->default(false)->after('status');
        });

        Schema::table('applications', function (Blueprint $table) {
            $table->string('cv_path')->nullable()->after('cover_letter');
            $table->string('cv_original_name')->nullable()->after('cv_path');
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->dropColumn(['cv_path', 'cv_original_name']);
        });

        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropColumn('requires_cv');
        });
    }
};