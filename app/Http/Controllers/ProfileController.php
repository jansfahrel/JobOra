<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProfileController extends Controller
{
    public function edit(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Profile/Edit', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
                'headline' => $user->headline,
                'location' => $user->location,
                'avatar_url' => $user->avatar_url,
                'default_cv_name' => $user->default_cv_name,
                'educations' => $user->educations ?? [],
                'skills' => $user->skills ?? [],
                'certifications' => $user->certifications ?? [],
            ],
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:40'],
            'headline' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'cv' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:5120'],
            'educations' => ['nullable', 'array'],
            'educations.*.school' => ['required_with:educations', 'string', 'max:255'],
            'educations.*.degree' => ['nullable', 'string', 'max:255'],
            'educations.*.year' => ['nullable', 'string', 'max:50'],
            'skills' => ['nullable', 'array'],
            'skills.*' => ['string', 'max:100'],
            'certifications' => ['nullable', 'array'],
            'certifications.*.name' => ['required_with:certifications', 'string', 'max:255'],
            'certifications.*.issuer' => ['nullable', 'string', 'max:255'],
            'certifications.*.year' => ['nullable', 'string', 'max:50'],
        ]);

        $educations = collect($data['educations'] ?? [])
            ->filter(fn ($item) => ! empty($item['school']))
            ->values()
            ->all();

        $skills = collect($data['skills'] ?? [])
            ->map(fn ($s) => trim((string) $s))
            ->filter()
            ->unique()
            ->values()
            ->all();

        $certifications = collect($data['certifications'] ?? [])
            ->filter(fn ($item) => ! empty($item['name']))
            ->values()
            ->all();

        $payload = [
            'name' => $data['name'],
            'phone' => $data['phone'] ?? null,
            'headline' => $data['headline'] ?? null,
            'location' => $data['location'] ?? null,
            'educations' => $educations,
            'skills' => $skills,
            'certifications' => $certifications,
        ];

        if ($request->hasFile('avatar')) {
            if ($user->avatar_path && Storage::disk('public')->exists($user->avatar_path)) {
                Storage::disk('public')->delete($user->avatar_path);
            }
            $payload['avatar_path'] = $request->file('avatar')->store("avatars/{$user->id}", 'public');
        }

        if ($request->hasFile('cv')) {
            $file = $request->file('cv');
            $payload['default_cv_name'] = $file->getClientOriginalName();
            $payload['default_cv_path'] = $file->store("profile-cvs/{$user->id}", 'local');
        }

        $user->update($payload);

        return back()->with('success', 'Profil diperbarui.');
    }
}