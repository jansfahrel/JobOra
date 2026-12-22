<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'google_id',
        'avatar_url',
        'avatar_path',
        'phone',
        'gender',
        'birth_year',
        'password',
        'role',
        'headline',
        'about',
        'location',
        'portfolio_url',
        'social_url',
        'default_cv_path',
        'default_cv_name',
        'educations',
        'experiences',
        'organizations',
        'skills',
        'certifications',
        'awards',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'birth_year' => 'integer',
            'educations' => 'array',
            'experiences' => 'array',
            'organizations' => 'array',
            'skills' => 'array',
            'certifications' => 'array',
            'awards' => 'array',
        ];
    }

    public function profileAvatarUrl(): ?string
    {
        if ($this->avatar_path) {
            return '/storage/' . ltrim($this->avatar_path, '/');
        }

        return $this->avatar_url;
    }

    public function jobListings()
    {
        return $this->hasMany(JobListing::class);
    }

    public function applications()
    {
        return $this->hasMany(Application::class);
    }

    public function savedJobs()
    {
        return $this->belongsToMany(JobListing::class, 'saved_jobs')->withTimestamps();
    }
}