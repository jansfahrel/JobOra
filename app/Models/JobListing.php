<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class JobListing extends Model
{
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
        'status',
        'requires_cv',
        'screening_questions',
    ];

    protected $casts = [
        'requires_cv' => 'boolean',
        'screening_questions' => 'array',
    ];

    protected $appends = [
        'company_logo_url',
    ];

    public function getCompanyLogoUrlAttribute(): ?string
    {
        if (! $this->company_logo_path) {
            return null;
        }

        return Storage::disk('public')->url($this->company_logo_path);
    }

    public function employer()
    {
        return $this->belongsTo(User::class, 'user_id');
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