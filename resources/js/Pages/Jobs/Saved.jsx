import { Head, Link } from '@inertiajs/react';
import JobOraLayout from '@/Layouts/JobOraLayout';

export default function Saved({ jobs }) {
    return (
        <>
            <Head title="Favorit — JobOra" />
            <JobOraLayout title="Lowongan Favorit">
                {jobs.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                        Belum ada lowongan yang disimpan.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {jobs.map((job) => (
                            <Link
                                key={job.id}
                                href={`/jobs/${job.id}`}
                                className="block bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-300 transition shadow-sm"
                            >
                                <h2 className="font-bold text-slate-900">{job.title}</h2>
                                <p className="text-sm text-slate-600">{job.company_name} • {job.location}</p>
                            </Link>
                        ))}
                    </div>
                )}
            </JobOraLayout>
        </>
    );
}