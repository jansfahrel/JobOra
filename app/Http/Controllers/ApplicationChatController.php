<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\ApplicationMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ApplicationChatController extends Controller
{
    private function authorizeParticipant(Request $request, Application $application): void
    {
        $user = $request->user();
        $isSeeker = $application->user_id === $user->id;
        $isEmployerOwner = $application->jobListing->user_id === $user->id;

        abort_unless($isSeeker || $isEmployerOwner, 403);
    }

    public function show(Request $request, Application $application)
    {
        $this->authorizeParticipant($request, $application);

        $user = $request->user();
        if ($application->user_id === $user->id) {
            $application->update(['seeker_last_read_at' => now()]);
        } else {
            $application->update(['employer_last_read_at' => now()]);
        }

        $application->load([
            'jobListing:id,title,company_name,location,user_id',
            'user:id,name,email,headline,phone',
        ]);

        $messages = ApplicationMessage::with('sender:id,name,role')
            ->where('application_id', $application->id)
            ->orderBy('created_at')
            ->get();

        return Inertia::render('Applications/Chat', [
            'application' => $application,
            'messages' => $messages,
        ]);
    }

    public function store(Request $request, Application $application)
    {
        $this->authorizeParticipant($request, $application);

        $data = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        ApplicationMessage::create([
            'application_id' => $application->id,
            'sender_id' => $request->user()->id,
            'body' => $data['body'],
        ]);

        return back();
    }

    public function downloadCv(Request $request, Application $application)
    {
        $this->authorizeParticipant($request, $application);

        abort_unless(
            $application->cv_path && Storage::disk('local')->exists($application->cv_path),
            404
        );

        return Storage::disk('local')->download(
            $application->cv_path,
            $application->cv_original_name ?? 'cv.pdf'
        );
    }
}