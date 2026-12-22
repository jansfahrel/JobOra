<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'about')) {
                $table->text('about')->nullable();
            }
            if (! Schema::hasColumn('users', 'gender')) {
                $table->string('gender', 30)->nullable();
            }
            if (! Schema::hasColumn('users', 'birth_year')) {
                $table->unsignedSmallInteger('birth_year')->nullable();
            }
            if (! Schema::hasColumn('users', 'portfolio_url')) {
                $table->string('portfolio_url')->nullable();
            }
            if (! Schema::hasColumn('users', 'social_url')) {
                $table->string('social_url')->nullable();
            }
            if (! Schema::hasColumn('users', 'experiences')) {
                $table->json('experiences')->nullable();
            }
            if (! Schema::hasColumn('users', 'organizations')) {
                $table->json('organizations')->nullable();
            }
            if (! Schema::hasColumn('users', 'awards')) {
                $table->json('awards')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('users', 'about') ? 'about' : null,
                Schema::hasColumn('users', 'gender') ? 'gender' : null,
                Schema::hasColumn('users', 'birth_year') ? 'birth_year' : null,
                Schema::hasColumn('users', 'portfolio_url') ? 'portfolio_url' : null,
                Schema::hasColumn('users', 'social_url') ? 'social_url' : null,
                Schema::hasColumn('users', 'experiences') ? 'experiences' : null,
                Schema::hasColumn('users', 'organizations') ? 'organizations' : null,
                Schema::hasColumn('users', 'awards') ? 'awards' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};