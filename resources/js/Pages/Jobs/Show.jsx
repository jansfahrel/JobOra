import { Head, Link, useForm, usePage } from '@inertiajs/react';

const jobTypeLabels = {
    full_time: 'Full Time',
    part_time: 'Part Time',
    contract: 'Contract',
    remote: 'Remote',
};

const formatRupiah = (amount) => {
    if (!amount) return null;
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function Show({ job, hasApplied }) {
    const { auth } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        cover_letter: '',
    });

    const handleApply = (e) => {
        e.preventDefault();
        post(`/jobs/${job.id}/apply`);
    };

    const salaryText =
        job.salary_min || job.salary_max
            ? `${formatRupiah(job.salary_min) ?? '-'} – ${formatRupiah(job.salary_max) ?? '-'}`
            : 'Gaji tidak disebutkan';

    return (
        <>
            <Head title={`${job.title} — Jobora`} />
            <div className="min-h-screen bg-slate-50 py-10 px-4">
                <div className="max-w-3xl mx-auto space-y-6">
                    <Link href="/jobs" className="inline-block text-sm text-slate-600 hover:text-slate-900">
                        ← Kembali ke daftar lowongan
                    </Link>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
                                <p className="text-sm text-slate-600 mt-1">
                                    {job.company_name} • {job.location}
                                </p>
                            </div>
                            <span className="text-xs font-medium bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                                {jobTypeLabels[job.job_type] ?? job.job_type}
                            </span>
                        </div>

                        <p className="text-sm font-medium text-slate-800">{salaryText}</p>

                        <hr className="border-slate-200" />

                        <div className="space-y-2">
                            <h2 className="text-sm font-semibold text-slate-900">Deskripsi Pekerjaan</h2>
                            <p className="text-sm text-slate-700 whitespace-pre-line">{job.description}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200">
                        {!auth?.user ? (
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <p className="text-sm text-slate-700">Masuk dulu untuk melamar lowongan ini.</p>
                                <Link
                                    href="/login"
                                    className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800"
                                >
                                    Masuk untuk Melamar
                                </Link>
                            </div>
                        ) : hasApplied ? (
                            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
                                Kamu sudah mengirim lamaran untuk posisi ini.
                            </div>
                        ) : (
                            <form onSubmit={handleApply} className="space-y-4">
                                <h2 className="text-base font-semibold text-slate-900">Lamar Pekerjaan Ini</h2>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Pesan / Cover Letter (opsional)
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={data.cover_letter}
                                        onChange={(e) => setData('cover_letter', e.target.value)}
                                        placeholder="Ceritakan singkat mengapa kamu cocok untuk posisi ini..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.cover_letter && (
                                        <p className="text-xs text-red-600 mt-1">{errors.cover_letter}</p>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-slate-900 text-white px-5 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                                >
                                    {processing ? 'Mengirim...' : 'Kirim Lamaran'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}