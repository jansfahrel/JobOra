<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'phone')) {
                $table->string('phone')->nullable();
            }
            if (! Schema::hasColumn('users', 'headline')) {
                $table->string('headline')->nullable();
            }
            if (! Schema::hasColumn('users', 'location')) {
                $table->string('location')->nullable();
            }
            if (! Schema::hasColumn('users', 'role')) {
                $table->string('role')->default('seeker');
            }
            if (! Schema::hasColumn('users', 'default_cv_path')) {
                $table->string('default_cv_path')->nullable();
            }
            if (! Schema::hasColumn('users', 'default_cv_name')) {
                $table->string('default_cv_name')->nullable();
            }
        });

        Schema::table('job_listings', function (Blueprint $table) {
            if (! Schema::hasColumn('job_listings', 'category')) {
                $table->string('category')->default('it');
            }
            if (! Schema::hasColumn('job_listings', 'requires_cv')) {
                $table->boolean('requires_cv')->default(false);
            }
        });

        Schema::table('applications', function (Blueprint $table) {
            if (! Schema::hasColumn('applications', 'cv_path')) {
                $table->string('cv_path')->nullable();
            }
            if (! Schema::hasColumn('applications', 'cv_original_name')) {
                $table->string('cv_original_name')->nullable();
            }
            if (! Schema::hasColumn('applications', 'employer_last_read_at')) {
                $table->timestamp('employer_last_read_at')->nullable();
            }
            if (! Schema::hasColumn('applications', 'seeker_last_read_at')) {
                $table->timestamp('seeker_last_read_at')->nullable();
            }
        });

        if (! Schema::hasTable('saved_jobs')) {
            Schema::create('saved_jobs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->foreignId('job_listing_id')->constrained()->cascadeOnDelete();
                $table->timestamps();
                $table->unique(['user_id', 'job_listing_id']);
            });
        }

        if (! Schema::hasTable('application_messages')) {
            Schema::create('application_messages', function (Blueprint $table) {
                $table->id();
                $table->foreignId('application_id')->constrained()->cascadeOnDelete();
                $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
                $table->text('body');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('application_messages');
        Schema::dropIfExists('saved_jobs');

        Schema::table('applications', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('applications', 'cv_path') ? 'cv_path' : null,
                Schema::hasColumn('applications', 'cv_original_name') ? 'cv_original_name' : null,
                Schema::hasColumn('applications', 'employer_last_read_at') ? 'employer_last_read_at' : null,
                Schema::hasColumn('applications', 'seeker_last_read_at') ? 'seeker_last_read_at' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('job_listings', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('job_listings', 'category') ? 'category' : null,
                Schema::hasColumn('job_listings', 'requires_cv') ? 'requires_cv' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('users', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('users', 'phone') ? 'phone' : null,
                Schema::hasColumn('users', 'default_cv_path') ? 'default_cv_path' : null,
                Schema::hasColumn('users', 'default_cv_name') ? 'default_cv_name' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};