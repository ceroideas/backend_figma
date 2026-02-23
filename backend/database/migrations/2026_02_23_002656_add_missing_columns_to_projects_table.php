<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->integer('default_year')->nullable();
            $table->string('line_color')->nullable();
            $table->string('default_growth')->nullable();
            $table->string('default_growth_percentage')->nullable();
        });

        Schema::table('nodes', function (Blueprint $table) {
            $table->integer('default_year')->nullable();
            $table->string('line_color')->nullable();
            $table->string('default_growth')->nullable();
            $table->string('default_growth_percentage')->nullable();
            $table->json('new_formula')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn(['default_year', 'line_color', 'default_growth', 'default_growth_percentage']);
        });

        Schema::table('nodes', function (Blueprint $table) {
            $table->dropColumn(['default_year', 'line_color', 'default_growth', 'default_growth_percentage', 'new_formula']);
        });
    }
};
