<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'educations')) {
                $table->json('educations')->nullable();
            }
            if (! Schema::hasColumn('users', 'skills')) {
                $table->json('skills')->nullable();
            }
            if (! Schema::hasColumn('users', 'certifications')) {
                $table->json('certifications')->nullable();
            }
        });

        Schema::table('job_listings', function (Blueprint $table) {
            if (! Schema::hasColumn('job_listings', 'screening_questions')) {
                $table->json('screening_questions')->nullable();
            }
        });

        Schema::table('applications', function (Blueprint $table) {
            if (! Schema::hasColumn('applications', 'screening_answers')) {
                $table->json('screening_answers')->nullable();
            }
            if (! Schema::hasColumn('applications', 'profile_snapshot')) {
                $table->json('profile_snapshot')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('applications', 'screening_answers') ? 'screening_answers' : null,
                Schema::hasColumn('applications', 'profile_snapshot') ? 'profile_snapshot' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('job_listings', function (Blueprint $table) {
            if (Schema::hasColumn('job_listings', 'screening_questions')) {
                $table->dropColumn('screening_questions');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('users', 'educations') ? 'educations' : null,
                Schema::hasColumn('users', 'skills') ? 'skills' : null,
                Schema::hasColumn('users', 'certifications') ? 'certifications' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};