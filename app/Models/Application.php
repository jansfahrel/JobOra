<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    protected $fillable = [
        'job_listing_id',
        'user_id',
        'cover_letter',
        'cv_path',
        'cv_original_name',
        'screening_answers',
        'profile_snapshot',
        'status',
        'employer_last_read_at',
        'seeker_last_read_at',
    ];

    protected $casts = [
        'employer_last_read_at' => 'datetime',
        'seeker_last_read_at' => 'datetime',
        'screening_answers' => 'array',
        'profile_snapshot' => 'array',
    ];

    public function jobListing()
    {
        return $this->belongsTo(JobListing::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function messages()
    {
        return $this->hasMany(ApplicationMessage::class);
    }
}