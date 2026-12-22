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
                'gender' => $user->gender,
                'birth_year' => $user->birth_year,
                'role' => $user->role,
                'headline' => $user->headline,
                'about' => $user->about,
                'location' => $user->location,
                'portfolio_url' => $user->portfolio_url,
                'social_url' => $user->social_url,
                'avatar_url' => $user->profileAvatarUrl(),
                'avatar_version' => $user->avatar_path ? md5($user->avatar_path) : null,
                'default_cv_name' => $user->default_cv_name,
                'educations' => $user->educations ?? [],
                'experiences' => $user->experiences ?? [],
                'organizations' => $user->organizations ?? [],
                'skills' => $user->skills ?? [],
                'certifications' => $user->certifications ?? [],
                'awards' => $user->awards ?? [],
            ],
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:40'],
            'gender' => ['nullable', 'string', 'max:30'],
            'birth_year' => ['nullable', 'integer', 'min:1950', 'max:2026'],
            'headline' => ['nullable', 'string', 'max:255'],
            'about' => ['nullable', 'string', 'max:4000'],
            'location' => ['nullable', 'string', 'max:255'],
            'portfolio_url' => ['nullable', 'string', 'max:500'],
            'social_url' => ['nullable', 'string', 'max:500'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'cv' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:5120'],
            'educations' => ['nullable', 'array'],
            'educations.*.school' => ['required_with:educations', 'string', 'max:255'],
            'educations.*.degree' => ['nullable', 'string', 'max:255'],
            'educations.*.period' => ['nullable', 'string', 'max:100'],
            'educations.*.note' => ['nullable', 'string', 'max:500'],
            'experiences' => ['nullable', 'array'],
            'experiences.*.role' => ['required_with:experiences', 'string', 'max:255'],
            'experiences.*.company' => ['nullable', 'string', 'max:255'],
            'experiences.*.period' => ['nullable', 'string', 'max:100'],
            'experiences.*.description' => ['nullable', 'string', 'max:1000'],
            'organizations' => ['nullable', 'array'],
            'organizations.*.name' => ['required_with:organizations', 'string', 'max:255'],
            'organizations.*.role' => ['nullable', 'string', 'max:255'],
            'organizations.*.period' => ['nullable', 'string', 'max:100'],
            'organizations.*.description' => ['nullable', 'string', 'max:1000'],
            'skills' => ['nullable', 'array'],
            'skills.*' => ['string', 'max:100'],
            'certifications' => ['nullable', 'array'],
            'certifications.*.name' => ['required_with:certifications', 'string', 'max:255'],
            'certifications.*.issuer' => ['nullable', 'string', 'max:255'],
            'certifications.*.year' => ['nullable', 'string', 'max:50'],
            'awards' => ['nullable', 'array'],
            'awards.*.title' => ['required_with:awards', 'string', 'max:255'],
            'awards.*.issuer' => ['nullable', 'string', 'max:255'],
            'awards.*.year' => ['nullable', 'string', 'max:50'],
        ]);

        $payload = [
            'name' => $data['name'],
            'phone' => $data['phone'] ?? null,
            'gender' => $data['gender'] ?? null,
            'birth_year' => $data['birth_year'] ?? null,
            'headline' => $data['headline'] ?? null,
            'about' => $data['about'] ?? null,
            'location' => $data['location'] ?? null,
            'portfolio_url' => $data['portfolio_url'] ?? null,
            'social_url' => $data['social_url'] ?? null,
            'educations' => collect($data['educations'] ?? [])->filter(fn ($i) => ! empty($i['school']))->values()->all(),
            'experiences' => collect($data['experiences'] ?? [])->filter(fn ($i) => ! empty($i['role']))->values()->all(),
            'organizations' => collect($data['organizations'] ?? [])->filter(fn ($i) => ! empty($i['name']))->values()->all(),
            'skills' => collect($data['skills'] ?? [])->map(fn ($s) => trim((string) $s))->filter()->unique()->values()->all(),
            'certifications' => collect($data['certifications'] ?? [])->filter(fn ($i) => ! empty($i['name']))->values()->all(),
            'awards' => collect($data['awards'] ?? [])->filter(fn ($i) => ! empty($i['title']))->values()->all(),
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