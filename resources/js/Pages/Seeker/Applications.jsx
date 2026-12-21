import { Head, Link } from '@inertiajs/react';
import JobOraLayout from '@/Layouts/JobOraLayout';

const statusColors = {
    pending: 'bg-amber-100 text-amber-800',
    reviewed: 'bg-blue-100 text-blue-800',
    accepted: 'bg-emerald-100 text-emerald-800',
    rejected: 'bg-red-100 text-red-800',
};

export default function MyApplications({ applications }) {
    return (
        <>
            <Head title="Lamaran Saya — JobOra" />
            <JobOraLayout title="Lamaran Saya">
                {applications.length === 0 ? (
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                        Kamu belum mengirim lamaran apa pun.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {applications.map((app) => (
                            <div key={app.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                                <div>
                                    <Link href={`/jobs/${app.job_listing?.id}`} className="text-lg font-bold text-slate-900 hover:underline">
                                        {app.job_listing?.title}
                                    </Link>
                                    <p className="text-sm text-slate-600">
                                        {app.job_listing?.company_name} • {app.job_listing?.location}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Dikirim {new Date(app.created_at).toLocaleDateString('id-ID')}
                                        {app.cv_original_name ? ` • CV: ${app.cv_original_name}` : ''}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColors[app.status] ?? 'bg-slate-100 text-slate-700'}`}>
                                        {app.status}
                                    </span>
                                    <Link
                                        href={`/applications/${app.id}/chat`}
                                        className="rounded-xl bg-blue-600 text-white px-3.5 py-2 text-xs font-semibold hover:bg-blue-700"
                                    >
                                        Buka Chat
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </JobOraLayout>
        </>
    );
}