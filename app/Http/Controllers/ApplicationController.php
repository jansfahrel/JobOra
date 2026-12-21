<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\ApplicationMessage;
use App\Models\JobListing;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ApplicationController extends Controller
{
    public function store(Request $request, JobListing $job)
    {
        $user = $request->user();
        abort_unless($user->role === 'seeker', 403, 'Hanya pencari kerja yang dapat melamar.');

        $questions = $job->screening_questions ?? [];
        $requiredCvQuestion = collect($questions)->first(
            fn ($q) => ($q['type'] ?? 'text') === 'cv' && ! empty($q['required'])
        );

        $hasSavedCv = (bool) $user->default_cv_path;
        $needsUploadedCv = $requiredCvQuestion
            ? ! $hasSavedCv
            : ($job->requires_cv && ! $hasSavedCv);

        $rules = [
            'cover_letter' => ['nullable', 'string', 'max:2000'],
            'cv' => $needsUploadedCv
                ? ['required', 'file', 'mimes:pdf,doc,docx', 'max:5120']
                : ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:5120'],
            'answers' => ['nullable', 'array'],
        ];

        foreach ($questions as $q) {
            $qId = $q['id'];
            $qType = $q['type'] ?? 'text';
            $isReq = ! empty($q['required']);

            if ($qType === 'text') {
                $rules["answers.{$qId}"] = $isReq
                    ? ['required', 'string', 'max:1500']
                    : ['nullable', 'string', 'max:1500'];
            }
        }

        $data = $request->validate($rules);

        $existing = Application::where('job_listing_id', $job->id)
            ->where('user_id', $user->id)
            ->first();

        if ($existing) {
            return back();
        }

        $cvPath = null;
        $cvOriginalName = null;

        if ($request->hasFile('cv')) {
            $file = $request->file('cv');
            $cvOriginalName = $file->getClientOriginalName();
            $cvPath = $file->store("cvs/{$job->id}", 'local');
        } elseif ($hasSavedCv) {
            $cvPath = $user->default_cv_path;
            $cvOriginalName = $user->default_cv_name ?? 'cv.pdf';
        }

        $answers = [];
        foreach ($questions as $q) {
            $qId = $q['id'];
            $qType = $q['type'] ?? 'text';

            if ($qType === 'cv') {
                $answers[] = [
                    'question_id' => $qId,
                    'question' => $q['question'],
                    'type' => 'cv',
                    'cv_name' => $cvOriginalName,
                    'has_cv' => (bool) $cvPath,
                ];
            } else {
                $answers[] = [
                    'question_id' => $qId,
                    'question' => $q['question'],
                    'type' => 'text',
                    'answer' => $data['answers'][$qId] ?? '',
                ];
            }
        }

        $application = Application::create([
            'job_listing_id' => $job->id,
            'user_id' => $user->id,
            'cover_letter' => $data['cover_letter'] ?? null,
            'cv_path' => $cvPath,
            'cv_original_name' => $cvOriginalName,
            'screening_answers' => $answers,
            'profile_snapshot' => [
                'headline' => $user->headline,
                'location' => $user->location,
                'phone' => $user->phone,
                'educations' => $user->educations ?? [],
                'skills' => $user->skills ?? [],
                'certifications' => $user->certifications ?? [],
            ],
            'status' => 'pending',
            'seeker_last_read_at' => now(),
        ]);

        if (! empty($data['cover_letter'])) {
            ApplicationMessage::create([
                'application_id' => $application->id,
                'sender_id' => $user->id,
                'body' => $data['cover_letter'],
            ]);
        }

        return back()->with('success', 'Lamaran berhasil dikirim!');
    }

    public function myApplications(Request $request)
    {
        abort_unless($request->user()->role === 'seeker', 403, 'Hanya pencari kerja yang dapat melihat riwayat lamaran.');

        $applications = Application::with('jobListing:id,title,company_name,location,job_type,category,status')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return Inertia::render('Seeker/Applications', [
            'applications' => $applications,
        ]);
    }

    public function updateStatus(Request $request, Application $application)
    {
        $job = $application->jobListing;

        abort_unless(
            $request->user()->role === 'employer' && $request->user()->id === $job->user_id,
            403,
            'Kamu tidak berhak mengubah status lamaran ini.'
        );

        $data = $request->validate([
            'status' => ['required', 'in:pending,reviewed,accepted,rejected'],
        ]);

        $application->update(['status' => $data['status']]);

        return back()->with('success', 'Status pelamar diperbarui.');
    }
}