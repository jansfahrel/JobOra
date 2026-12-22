<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JobListing extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'company_name',
        'company_logo_path',
        'location',
        'job_type',
        'category',
        'salary_min',
        'salary_max',
        'description',
        'requires_cv',
        'screening_questions',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'requires_cv' => 'boolean',
            'screening_questions' => 'array',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function applications()
    {
        return $this->hasMany(Application::class);
    }

    public function savedByUsers()
    {
        return $this->belongsToMany(User::class, 'saved_jobs')->withTimestamps();
    }
}