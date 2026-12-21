import { Head, Link, router } from '@inertiajs/react';
import JobOraLayout from '@/Layouts/JobOraLayout';

export default function EmployerJobs({ jobs }) {
    return (
        <>
            <Head title="Kelola Lowongan — JobOra" />
            <JobOraLayout title="Lowongan Saya">
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <Link
                            href="/jobs/create"
                            className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:bg-blue-700"
                        >
                            + Pasang Lowongan
                        </Link>
                    </div>

                    {jobs.length === 0 ? (
                        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                            Kamu belum memasang lowongan apa pun.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {jobs.map((job) => (
                                <div key={job.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                                            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                                                job.status === 'open'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}>
                                                {job.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-600">
                                            {job.company_name} • {job.location}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                                            {job.applications_count} pelamar
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => router.patch(`/jobs/${job.id}/status`, {}, { preserveScroll: true })}
                                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                        >
                                            {job.status === 'open' ? 'Tutup' : 'Buka'}
                                        </button>
                                        <Link
                                            href={`/jobs/${job.id}`}
                                            className="rounded-xl bg-blue-600 text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-blue-700"
                                        >
                                            Lihat Pelamar
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </JobOraLayout>
        </>
    );
}