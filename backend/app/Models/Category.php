<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Product;
use App\Models\Concerns\HasResponsiveImage;

class Category extends Model
{
    use HasResponsiveImage;

    protected $fillable = [
        'name', 
        'slug',
        'description',
        'image'
    ];

    protected $appends = ['image_url', 'image_variants'];

    protected $hidden = ['image'];

    public function products()
    {
        return $this->hasMany(Product::class, 'category_id');
    }
}
