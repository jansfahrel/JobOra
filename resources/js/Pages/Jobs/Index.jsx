import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import JobOraLayout from '@/Layouts/JobOraLayout';

const categoryItems = [
    {
        key: 'it',
        label: 'IT & Teknologi',
        icon: (
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        ),
    },
    {
        key: 'marketing',
        label: 'Marketing',
        icon: (
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 17l6-6 4 4 8-8" />
                <path d="M14 7h7v7" />
            </svg>
        ),
    },
    {
        key: 'design',
        label: 'Desain & Kreatif',
        icon: (
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <circle cx="9" cy="10" r="1" fill="currentColor" />
                <circle cx="15" cy="10" r="1" fill="currentColor" />
                <circle cx="12" cy="15" r="1" fill="currentColor" />
            </svg>
        ),
    },
    {
        key: 'other',
        label: 'Lainnya',
        icon: (
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="4" width="6" height="6" rx="1" />
                <rect x="14" y="4" width="6" height="6" rx="1" />
                <rect x="4" y="14" width="6" height="6" rx="1" />
                <rect x="14" y="14" width="6" height="6" rx="1" />
            </svg>
        ),
    },
];

const jobTypeLabels = {
    full_time: 'Full Time',
    part_time: 'Part Time',
    contract: 'Contract',
    remote: 'Remote',
};

const formatSalary = (min, max) => {
    if (!min && !max) return null;
    const fmt = (n) => `Rp${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)} jt`;
    if (min && max) return `${fmt(min)} – ${fmt(max)}`;
    if (min) return `Mulai ${fmt(min)}`;
    return `Hingga ${fmt(max)}`;
};

export default function Index({ jobs, savedJobIds = [], filters }) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters?.search ?? '');
    const [jobType, setJobType] = useState(filters?.job_type ?? '');
    const activeCategory = filters?.category ?? '';

    const applyFilters = (next = {}) => {
        router.get(
            '/jobs',
            {
                search: next.search ?? search,
                job_type: next.job_type ?? jobType,
                category: next.category ?? activeCategory,
            },
            { preserveState: true }
        );
    };

    const handleSave = (e, jobId) => {
        e.preventDefault();
        e.stopPropagation();
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/jobs/${jobId}/save`, {}, { preserveScroll: true });
    };

    const firstName = auth?.user?.name?.split(' ')[0];

    return (
        <>
            <Head title="JobOra — Temukan Lowongan Kerja" />
            <JobOraLayout>
                <div className="space-y-6">
                    <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                {firstName ? `Halo, ${firstName}` : 'Temukan Peluang Karier Berikutnya'}
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                Lamar dengan CV dan lanjutkan diskusi langsung bersama rekruter.
                            </p>
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                            {jobs.length} lowongan terbuka
                        </span>
                    </section>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                        }}
                        className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-2"
                    >
                        <div className="relative flex-1">
                            <svg
                                viewBox="0 0 24 24"
                                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-3.5-3.5" />
                            </svg>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari posisi, perusahaan, atau kota..."
                                className="w-full rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                            />
                        </div>

                        <select
                            value={jobType}
                            onChange={(e) => {
                                setJobType(e.target.value);
                                applyFilters({ job_type: e.target.value });
                            }}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:outline-none"
                        >
                            <option value="">Semua tipe</option>
                            <option value="full_time">Full Time</option>
                            <option value="part_time">Part Time</option>
                            <option value="contract">Contract</option>
                            <option value="remote">Remote</option>
                        </select>

                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 text-white px-5 py-2 text-sm font-medium hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                            Cari
                        </button>
                    </form>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        <button
                            type="button"
                            onClick={() => applyFilters({ category: '' })}
                            className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                !activeCategory
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                        >
                            Semua Kategori
                        </button>
                        {categoryItems.map((cat) => {
                            const selected = activeCategory === cat.key;
                            return (
                                <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() => applyFilters({ category: selected ? '' : cat.key })}
                                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                        selected
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                    }`}
                                >
                                    {cat.icon}
                                    <span>{cat.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <section className="space-y-3">
                        {jobs.length === 0 ? (
                            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
                                <p className="text-sm font-semibold text-slate-700">Tidak ada lowongan yang cocok</p>
                                <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau reset filter kategori.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                {jobs.map((job) => {
                                    const isSaved = savedJobIds.includes(job.id);
                                    const salary = formatSalary(job.salary_min, job.salary_max);

                                    return (
                                        <Link
                                            key={job.id}
                                            href={`/jobs/${job.id}`}
                                            className="group bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-500/70 transition-colors flex flex-col justify-between gap-4"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-start gap-3">
                                                        {job.company_logo_url ? (
                                                            <img
                                                                src={job.company_logo_url}
                                                                alt={job.company_name}
                                                                className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="w-11 h-11 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm shrink-0">
                                                                {job.company_name?.slice(0, 2)?.toUpperCase() || 'JO'}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <h2 className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                                                                {job.title}
                                                            </h2>
                                                            <p className="text-sm text-slate-600 truncate">{job.company_name}</p>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleSave(e, job.id)}
                                                        aria-label="Simpan lowongan"
                                                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                                            isSaved
                                                                ? 'border-blue-600 bg-blue-50 text-blue-600'
                                                                : 'border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        <svg
                                                            viewBox="0 0 24 24"
                                                            className="w-4 h-4"
                                                            fill={isSaved ? 'currentColor' : 'none'}
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                        >
                                                            <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z" />
                                                        </svg>
                                                    </button>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                                    <span className="font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                                                        {jobTypeLabels[job.job_type] ?? job.job_type}
                                                    </span>
                                                    <span className="text-slate-500 px-1.5">•</span>
                                                    <span className="text-slate-600">{job.location}</span>
                                                    {job.requires_cv && (
                                                        <span className="ml-auto font-medium bg-amber-50 text-amber-800 border border-amber-200/70 px-2 py-0.5 rounded-md">
                                                            Wajib CV
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                                <span className="font-semibold text-slate-900">
                                                    {salary ?? 'Gaji kompetitif'}
                                                </span>
                                                <span className="text-slate-500">
                                                    {job.applications_count ?? 0} pelamar
                                                </span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            </JobOraLayout>
        </>
    );
}