import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const jobTypeLabels = {
    full_time: 'Full Time',
    part_time: 'Part Time',
    contract: 'Contract',
    remote: 'Remote',
};

export default function Index({ jobs, filters }) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters?.search ?? '');
    const [jobType, setJobType] = useState(filters?.job_type ?? '');

    const handleFilter = (e) => {
        e.preventDefault();
        router.get('/jobs', { search, job_type: jobType }, { preserveState: true });
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <>
            <Head title="Jobora — Lowongan Kerja" />
            <div className="min-h-screen bg-slate-50 py-10 px-4">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">Jobora</h1>
                            <p className="text-sm text-slate-600">Cari dan temukan lowongan kerja</p>
                        </div>

                        <div className="flex items-center gap-2">
                            {auth?.user ? (
                                <>
                                    <span className="text-xs text-slate-600 mr-1">
                                        {auth.user.name} ({auth.user.role})
                                    </span>
                                    <Link
                                        href="/jobs/create"
                                        className="rounded-lg bg-slate-900 text-white px-3.5 py-2 text-sm font-medium hover:bg-slate-800"
                                    >
                                        Pasang Lowongan
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="rounded-lg border border-slate-300 bg-white text-slate-700 px-3.5 py-2 text-sm font-medium hover:bg-slate-100"
                                    >
                                        Keluar
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="rounded-lg border border-slate-300 bg-white text-slate-700 px-3.5 py-2 text-sm font-medium hover:bg-slate-100"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-slate-900 text-white px-3.5 py-2 text-sm font-medium hover:bg-slate-800"
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    <form onSubmit={handleFilter} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari posisi, perusahaan, atau lokasi..."
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        <select
                            value={jobType}
                            onChange={(e) => setJobType(e.target.value)}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                            <option value="">Semua tipe</option>
                            <option value="full_time">Full Time</option>
                            <option value="part_time">Part Time</option>
                            <option value="contract">Contract</option>
                            <option value="remote">Remote</option>
                        </select>
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800"
                        >
                            Cari
                        </button>
                    </form>

                    <div className="space-y-3">
                        {jobs.length === 0 ? (
                            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
                                Belum ada lowongan yang cocok.
                            </div>
                        ) : (
                            jobs.map((job) => (
                                <Link
                                    key={job.id}
                                    href={`/jobs/${job.id}`}
                                    className="block bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-400 transition space-y-2"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <h2 className="text-lg font-semibold text-slate-900">{job.title}</h2>
                                            <p className="text-sm text-slate-600">{job.company_name} • {job.location}</p>
                                        </div>
                                        <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
                                            {jobTypeLabels[job.job_type] ?? job.job_type}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-700 line-clamp-2">{job.description}</p>
                                    <p className="text-xs font-medium text-slate-900 pt-1">Lihat detail & lamar →</p>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}