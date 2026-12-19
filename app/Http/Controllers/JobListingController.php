<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\JobListing;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JobListingController extends Controller
{
    public function index(Request $request)
    {
        $jobs = JobListing::query()
            ->where('status', 'open')
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search');
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('company_name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('job_type'), function ($q) use ($request) {
                $q->where('job_type', $request->string('job_type'));
            })
            ->latest()
            ->get();

        return Inertia::render('Jobs/Index', [
            'jobs' => $jobs,
            'filters' => [
                'search' => $request->string('search')->toString(),
                'job_type' => $request->string('job_type')->toString(),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Jobs/Create');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'company_name' => ['required', 'string', 'max:255'],
            'location' => ['required', 'string', 'max:255'],
            'job_type' => ['required', 'in:full_time,part_time,contract,remote'],
            'salary_min' => ['nullable', 'integer', 'min:0'],
            'salary_max' => ['nullable', 'integer', 'gte:salary_min'],
            'description' => ['required', 'string'],
        ]);

        JobListing::create([
            ...$data,
            'user_id' => $request->user()->id,
            'status' => 'open',
        ]);

        return redirect()->route('jobs.index');
    }

    public function show(Request $request, JobListing $job)
    {
        $hasApplied = $request->user()
            ? Application::where('job_listing_id', $job->id)
                ->where('user_id', $request->user()->id)
                ->exists()
            : false;

        return Inertia::render('Jobs/Show', [
            'job' => $job,
            'hasApplied' => $hasApplied,
        ]);
    }
}