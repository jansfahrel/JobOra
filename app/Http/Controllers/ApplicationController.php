<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\JobListing;
use Illuminate\Http\Request;

class ApplicationController extends Controller
{
    public function store(Request $request, JobListing $job)
    {
        $data = $request->validate([
            'cover_letter' => ['nullable', 'string', 'max:2000'],
        ]);

        Application::firstOrCreate(
            [
                'job_listing_id' => $job->id,
                'user_id' => $request->user()->id,
            ],
            [
                'cover_letter' => $data['cover_letter'] ?? null,
                'status' => 'pending',
            ]
        );

        return back()->with('success', 'Lamaran berhasil dikirim!');
    }
}