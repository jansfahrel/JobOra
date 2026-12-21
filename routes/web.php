<?php

use App\Http\Controllers\ApplicationChatController;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\JobListingController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('jobs.index'));
Route::get('/jobs', [JobListingController::class, 'index'])->name('jobs.index');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);

    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    // Profil & CV default
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::post('/profile', [ProfileController::class, 'update'])->name('profile.update');

    // Favorit
    Route::post('/jobs/{job}/save', [JobListingController::class, 'toggleSave'])->name('jobs.save');
    Route::get('/saved-jobs', [JobListingController::class, 'savedJobs'])->name('jobs.saved');

    // Employer
    Route::get('/employer/jobs', [JobListingController::class, 'employerJobs'])->name('employer.jobs');
    Route::get('/jobs/create', [JobListingController::class, 'create'])->name('jobs.create');
    Route::post('/jobs', [JobListingController::class, 'store'])->name('jobs.store');
    Route::patch('/jobs/{job}/status', [JobListingController::class, 'toggleStatus'])->name('jobs.status');
    Route::patch('/applications/{application}/status', [ApplicationController::class, 'updateStatus'])->name('applications.updateStatus');

    // Seeker
    Route::get('/my-applications', [ApplicationController::class, 'myApplications'])->name('seeker.applications');
    Route::post('/jobs/{job}/apply', [ApplicationController::class, 'store'])->name('jobs.apply');

    // Chat & CV
    Route::get('/applications/{application}/chat', [ApplicationChatController::class, 'show'])->name('applications.chat');
    Route::post('/applications/{application}/messages', [ApplicationChatController::class, 'store'])->name('applications.messages.store');
    Route::get('/applications/{application}/cv', [ApplicationChatController::class, 'downloadCv'])->name('applications.cv');
});

Route::get('/jobs/{job}', [JobListingController::class, 'show'])->name('jobs.show');