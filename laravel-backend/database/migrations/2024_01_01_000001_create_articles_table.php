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
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->longText('content');
            $table->text('excerpt')->nullable();
            $table->string('url')->unique();
            $table->string('author')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamp('scraped_at')->useCurrent();
            $table->boolean('is_updated')->default(false);
            $table->foreignId('original_article_id')->nullable()->constrained('articles')->onDelete('set null');
            $table->json('references')->nullable();
            $table->enum('status', ['original', 'processing', 'updated', 'error'])->default('original');
            $table->timestamps();
            
            $table->index('status');
            $table->index('is_updated');
            $table->index('scraped_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};
