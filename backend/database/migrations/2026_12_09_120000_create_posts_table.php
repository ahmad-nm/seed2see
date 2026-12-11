<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();

            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->longText('body');                 // Markdown
            $table->string('image')->nullable();      // cover image path on the public disk
            $table->text('tags')->nullable();         // JSON array, e.g. ["herbs","beginner"]
            $table->unsignedSmallInteger('reading_minutes')->default(1);

            // null = draft, past = published, future = scheduled
            $table->timestamp('published_at')->nullable()->index();

            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();

            $table->timestamps();
        });

        // Products mentioned in a guide ("Shop this guide")
        Schema::create('post_product', function (Blueprint $table) {
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->primary(['post_id', 'product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('post_product');
        Schema::dropIfExists('posts');
    }
};
