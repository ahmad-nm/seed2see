<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Category;
use App\Models\Concerns\HasResponsiveImage;

class Product extends Model
{
    use HasResponsiveImage;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'price',
        'stock',
        'image',
        'carbon_score',
        'is_sustainable',
        'category_id'
    ];

    protected $appends = ['image_url', 'image_variants'];

    // Each product belongs to one category
    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
