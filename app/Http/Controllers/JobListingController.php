<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\JobListing;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JobListingController extends Controller
{
    private function attachLogoUrl(JobListing $job): JobListing
    {
        if (! empty($job->company_logo_path)) {
            $job->setAttribute('company_logo_url', '/storage/' . ltrim($job->company_logo_path, '/'));
        } elseif ($job->relationLoaded('user') && $job->user) {
            $job->setAttribute('company_logo_url', $job->user->profileAvatarUrl());
        } else {
            $job->setAttribute('company_logo_url', null);
        }

        return $job;
    }

    public function index(Request $request)
    {
        $user = $request->user();

        $jobs = JobListing::query()
            ->with('user:id,name,avatar_path,avatar_url')
            ->where('status', 'open')
            ->withCount('applications')
            ->when($request->filled('search'), function ($q) use ($request) {
                $search = $request->string('search');
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('company_name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('job_type'), fn ($q) => $q->where('job_type', $request->string('job_type')))
            ->when($request->filled('category'), fn ($q) => $q->where('category', $request->string('category')))
            ->latest()
            ->get()
            ->map(fn (JobListing $job) => $this->attachLogoUrl($job));

        $savedJobIds = $user
            ? $user->savedJobs()->pluck('job_listings.id')->all()
            : [];

        return Inertia::render('Jobs/Index', [
            'jobs' => $jobs,
            'savedJobIds' => $savedJobIds,
            'filters' => [
                'search' => $request->string('search')->toString(),
                'job_type' => $request->string('job_type')->toString(),
                'category' => $request->string('category')->toString(),
            ],
        ]);
    }

    public function create(Request $request)
    {
        abort_unless($request->user()->role === 'employer', 403, 'Hanya employer yang dapat memasang lowongan.');

        return Inertia::render('Jobs/Create');
    }

    public function store(Request $request)
    {
        abort_unless($request->user()->role === 'employer', 403, 'Hanya employer yang dapat memasang lowongan.');

        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'company_name' => ['required', 'string', 'max:255'],
            'company_logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'location' => ['required', 'string', 'max:255'],
            'job_type' => ['required', 'in:full_time,part_time,contract,remote'],
            'category' => ['required', 'in:it,marketing,design,other'],
            'salary_min' => ['nullable', 'integer', 'min:0'],
            'salary_max' => ['nullable', 'integer', 'gte:salary_min'],
            'description' => ['required', 'string'],
            'requires_cv' => ['nullable', 'boolean'],
            'screening_questions' => ['nullable', 'array'],
            'screening_questions.*.id' => ['required_with:screening_questions', 'string', 'max:64'],
            'screening_questions.*.question' => ['required_with:screening_questions', 'string', 'max:500'],
            'screening_questions.*.type' => ['required_with:screening_questions', 'in:text,cv'],
            'screening_questions.*.required' => ['boolean'],
        ]);

        $questions = collect($data['screening_questions'] ?? [])
            ->filter(fn ($q) => ! empty(trim((string) ($q['question'] ?? ''))))
            ->map(fn ($q) => [
                'id' => $q['id'],
                'question' => trim($q['question']),
                'type' => $q['type'] ?? 'text',
                'required' => (bool) ($q['required'] ?? false),
            ])
            ->values()
            ->all();

        $requiresCvFromQuestions = collect($questions)->contains(
            fn ($q) => $q['type'] === 'cv' && $q['required']
        );

        $logoPath = $request->hasFile('company_logo')
            ? $request->file('company_logo')->store('company-logos', 'public')
            : null;

        JobListing::create([
            'user_id' => $request->user()->id,
            'title' => $data['title'],
            'company_name' => $data['company_name'],
            'company_logo_path' => $logoPath,
            'location' => $data['location'],
            'job_type' => $data['job_type'],
            'category' => $data['category'],
            'salary_min' => $data['salary_min'] ?? null,
            'salary_max' => $data['salary_max'] ?? null,
            'description' => $data['description'],
            'requires_cv' => $request->boolean('requires_cv') || $requiresCvFromQuestions,
            'screening_questions' => $questions,
            'status' => 'open',
        ]);

        return redirect()->route('employer.jobs');
    }

    public function show(Request $request, JobListing $job)
    {
        $job->load('user:id,name,avatar_path,avatar_url');
        $this->attachLogoUrl($job);

        $user = $request->user();
        $isOwner = $user && $user->role === 'employer' && $user->id === $job->user_id;

        $myApplication = null;
        if ($user && $user->role === 'seeker') {
            $myApplication = Application::where('job_listing_id', $job->id)
                ->where('user_id', $user->id)
                ->first();
        }

        $applications = $isOwner
            ? Application::with('user:id,name,email,headline,location,phone,avatar_path,avatar_url')
                ->withCount(['messages as unread_count' => function ($q) use ($user) {
                    $q->where('sender_id', '!=', $user->id);
                }])
                ->where('job_listing_id', $job->id)
                ->latest()
                ->get()
            : [];

        $isSaved = $user
            ? $user->savedJobs()->where('job_listings.id', $job->id)->exists()
            : false;

        return Inertia::render('Jobs/Show', [
            'job' => $job,
            'hasApplied' => (bool) $myApplication,
            'myApplication' => $myApplication,
            'isOwner' => $isOwner,
            'isSaved' => $isSaved,
            'applications' => $applications,
        ]);
    }

    public function toggleSave(Request $request, JobListing $job)
    {
        $request->user()->savedJobs()->toggle($job->id);

        return back();
    }

    public function savedJobs(Request $request)
    {
        $jobs = $request->user()
            ->savedJobs()
            ->with('user:id,name,avatar_path,avatar_url')
            ->withCount('applications')
            ->latest('saved_jobs.created_at')
            ->get()
            ->map(fn (JobListing $job) => $this->attachLogoUrl($job));

        return Inertia::render('Jobs/Saved', [
            'jobs' => $jobs,
        ]);
    }

    public function employerJobs(Request $request)
    {
        abort_unless($request->user()->role === 'employer', 403, 'Hanya employer yang dapat mengakses halaman ini.');

        $jobs = JobListing::with('user:id,name,avatar_path,avatar_url')
            ->where('user_id', $request->user()->id)
            ->withCount('applications')
            ->latest()
            ->get()
            ->map(fn (JobListing $job) => $this->attachLogoUrl($job));

        return Inertia::render('Employer/Jobs', [
            'jobs' => $jobs,
        ]);
    }

    public function toggleStatus(Request $request, JobListing $job)
    {
        abort_unless($request->user()->role === 'employer' && $request->user()->id === $job->user_id, 403);

        $job->update([
            'status' => $job->status === 'open' ? 'closed' : 'open',
        ]);

        return back();
    }
}