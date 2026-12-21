import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import JobOraLayout from '@/Layouts/JobOraLayout';

const jobTypeLabels = {
    full_time: 'Full Time',
    part_time: 'Part Time',
    contract: 'Contract',
    remote: 'Remote',
};

const statusLabels = {
    pending: 'Menunggu',
    reviewed: 'Ditinjau',
    accepted: 'Diterima',
    rejected: 'Ditolak',
};

const statusColors = {
    pending: 'bg-amber-50 text-amber-800 border-amber-200/80',
    reviewed: 'bg-blue-50 text-blue-700 border-blue-200/80',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

const formatRupiah = (amount) => {
    if (!amount) return null;
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
};

export default function Show({
    job,
    hasApplied,
    myApplication,
    isOwner,
    isSaved,
    applications = [],
}) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const initialAnswers = Object.fromEntries(
        (job.screening_questions ?? [])
            .filter((q) => (q.type ?? 'text') === 'text')
            .map((q) => [q.id, ''])
    );

    const { data, setData, post, processing, errors } = useForm({
        cover_letter: '',
        cv: null,
        answers: initialAnswers,
    });

    const handleApply = (e) => {
        e.preventDefault();
        post(`/jobs/${job.id}/apply`, { forceFormData: true });
    };

    const handleStatusChange = (applicationId, status) => {
        router.patch(`/applications/${applicationId}/status`, { status }, { preserveScroll: true });
    };

    const handleSave = () => {
        if (!user) {
            router.visit('/login');
            return;
        }
        router.post(`/jobs/${job.id}/save`, {}, { preserveScroll: true });
    };

    const salaryText =
        job.salary_min || job.salary_max
            ? `${formatRupiah(job.salary_min) ?? '-'} – ${formatRupiah(job.salary_max) ?? '-'}`
            : 'Gaji kompetitif';

    const statusSummary = applications.reduce(
        (acc, app) => {
            acc[app.status] = (acc[app.status] ?? 0) + 1;
            return acc;
        },
        { pending: 0, reviewed: 0, accepted: 0, rejected: 0 }
    );

    const hasDefaultCv = Boolean(user?.default_cv_name);
    const questions = job.screening_questions ?? [];
    const hasCvQuestion = questions.some((q) => q.type === 'cv');

    return (
        <>
            <Head title={`${job.title} — JobOra`} />
            <JobOraLayout>
                <div className="space-y-5">
                    <Link
                        href="/jobs"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                    >
                        <span>←</span>
                        <span>Kembali ke daftar lowongan</span>
                    </Link>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <div className="lg:col-span-7 space-y-5">
                            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3.5">
                                        {job.company_logo_url ? (
                                            <img
                                                src={job.company_logo_url}
                                                alt={job.company_name}
                                                className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                                                {job.company_name?.slice(0, 2)?.toUpperCase() || 'JO'}
                                            </div>
                                        )}
                                        <div>
                                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                                                {job.title}
                                            </h1>
                                            <p className="text-sm text-slate-600 mt-0.5">
                                                {job.company_name} • {job.location}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                            isSaved
                                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {isSaved ? 'Tersimpan' : 'Simpan'}
                                    </button>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg">
                                        {jobTypeLabels[job.job_type] ?? job.job_type}
                                    </span>
                                    <span className="font-semibold bg-slate-900 text-white px-3 py-1 rounded-lg">
                                        {salaryText}
                                    </span>
                                    {job.requires_cv && (
                                        <span className="font-semibold bg-amber-50 text-amber-800 border border-amber-200/80 px-3 py-1 rounded-lg">
                                            Wajib CV
                                        </span>
                                    )}
                                </div>

                                <hr className="border-slate-200/80" />

                                <div className="space-y-2">
                                    <h2 className="text-sm font-bold text-slate-900">Deskripsi Pekerjaan</h2>
                                    <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                                        {job.description}
                                    </p>
                                </div>
                            </section>

                            {isOwner && (
                                <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <h2 className="text-base font-bold text-slate-900">
                                                Kandidat Pelamar ({applications.length})
                                            </h2>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {statusSummary.pending} menunggu • {statusSummary.reviewed} ditinjau • {statusSummary.accepted} diterima
                                            </p>
                                        </div>
                                        <Link
                                            href="/employer/jobs"
                                            className="text-xs font-semibold text-blue-600 hover:underline"
                                        >
                                            Kelola lowongan
                                        </Link>
                                    </div>

                                    {applications.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                                            Belum ada pelamar masuk untuk posisi ini.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {applications.map((app) => (
                                                <div
                                                    key={app.id}
                                                    className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                                                >
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900">{app.user?.name}</p>
                                                            <p className="text-xs text-slate-600">{app.user?.email}</p>
                                                            {(app.user?.headline || app.user?.location) && (
                                                                <p className="text-xs text-slate-500 mt-0.5">
                                                                    {[app.user?.headline, app.user?.location].filter(Boolean).join(' • ')}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span
                                                                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                                                                    statusColors[app.status] ?? 'bg-slate-100 text-slate-700 border-slate-200'
                                                                }`}
                                                            >
                                                                {statusLabels[app.status] ?? app.status}
                                                            </span>

                                                            <select
                                                                value={app.status}
                                                                onChange={(e) => handleStatusChange(app.id, e.target.value)}
                                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                                                            >
                                                                <option value="pending">Menunggu</option>
                                                                <option value="reviewed">Ditinjau</option>
                                                                <option value="accepted">Diterima</option>
                                                                <option value="rejected">Ditolak</option>
                                                            </select>

                                                            <Link
                                                                href={`/applications/${app.id}/chat`}
                                                                className="rounded-lg bg-blue-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-blue-700 transition-colors"
                                                            >
                                                                Chat{app.unread_count > 0 ? ` (${app.unread_count})` : ''}
                                                            </Link>
                                                        </div>
                                                    </div>

                                                    {app.cv_path && (
                                                        <div>
                                                            <a
                                                                href={`/applications/${app.id}/cv`}
                                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                                                            >
                                                                <span>Unduh CV:</span>
                                                                <span>{app.cv_original_name ?? 'cv.pdf'}</span>
                                                            </a>
                                                        </div>
                                                    )}

                                                    {Array.isArray(app.screening_answers) && app.screening_answers.length > 0 && (
                                                        <div className="rounded-lg bg-white border border-slate-200/80 p-3 space-y-1.5 text-xs">
                                                            {app.screening_answers.map((item, idx) => (
                                                                <div key={item.question_id ?? idx}>
                                                                    <p className="font-semibold text-slate-800">{item.question}</p>
                                                                    <p className="text-slate-600">
                                                                        {item.type === 'cv'
                                                                            ? (item.has_cv ? `CV terlampir: ${item.cv_name}` : 'Tidak ada CV')
                                                                            : (item.answer || '-')}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {app.profile_snapshot && (
                                                        <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                                                            {(app.profile_snapshot.skills ?? []).map((skill) => (
                                                                <span key={skill} className="rounded bg-white border border-slate-200 px-2 py-0.5">
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {app.cover_letter && (
                                                        <div className="rounded-lg bg-white border border-slate-200/80 p-3 text-sm text-slate-700 whitespace-pre-line">
                                                            {app.cover_letter}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            )}
                        </div>

                        <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 lg:sticky lg:top-24">
                            {isOwner ? (
                                <div className="space-y-3">
                                    <h2 className="text-base font-bold text-slate-900">Ringkasan Rekrutmen</h2>
                                    <p className="text-sm text-slate-600">
                                        Kamu mengelola lowongan ini. Tinjau CV kandidat, perbarui status, lalu lanjutkan diskusi di ruang chat.
                                    </p>
                                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                                        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                                            <p className="text-xs text-slate-500">Total Pelamar</p>
                                            <p className="text-xl font-bold text-slate-900 mt-0.5">{applications.length}</p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                                            <p className="text-xs text-slate-500">Diterima</p>
                                            <p className="text-xl font-bold text-emerald-700 mt-0.5">{statusSummary.accepted}</p>
                                        </div>
                                    </div>
                                </div>
                            ) : !user ? (
                                <div className="space-y-3">
                                    <h2 className="text-base font-bold text-slate-900">Siap melamar posisi ini?</h2>
                                    <p className="text-sm text-slate-600">
                                        Masuk sebagai pencari kerja untuk mengirim CV dan berdiskusi langsung dengan tim rekrutmen.
                                    </p>
                                    <Link
                                        href="/login"
                                        className="block w-full text-center rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors"
                                    >
                                        Masuk untuk Melamar
                                    </Link>
                                </div>
                            ) : user.role === 'employer' ? (
                                <div className="space-y-2">
                                    <h2 className="text-base font-bold text-slate-900">Akun Employer</h2>
                                    <p className="text-sm text-slate-600">
                                        Lamaran hanya dapat dikirim menggunakan akun pencari kerja.
                                    </p>
                                </div>
                            ) : hasApplied ? (
                                <div className="space-y-3">
                                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
                                        <p className="text-sm font-bold text-emerald-900">Lamaran sudah terkirim</p>
                                        <p className="text-xs text-emerald-700">
                                            Status saat ini: {statusLabels[myApplication?.status] ?? myApplication?.status}
                                        </p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        {myApplication && (
                                            <Link
                                                href={`/applications/${myApplication.id}/chat`}
                                                className="flex-1 text-center rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors"
                                            >
                                                Buka Chat
                                            </Link>
                                        )}
                                        <Link
                                            href="/my-applications"
                                            className="flex-1 text-center rounded-xl border border-slate-200 text-slate-700 py-2.5 text-sm font-semibold hover:bg-slate-50 transition-colors"
                                        >
                                            Riwayat Lamaran
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleApply} className="space-y-4">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">Kirim Lamaran</h2>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {hasDefaultCv
                                                ? `CV bawaan aktif: ${user.default_cv_name}. Kamu bisa menggantinya di bawah.`
                                                : 'Lengkapi CV bawaan di Profil agar proses lamaran berikutnya lebih cepat.'}
                                        </p>
                                    </div>

                                    {questions.map((q) => {
                                        if (q.type === 'cv') {
                                            return (
                                                <div key={q.id} className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-3.5 space-y-1.5">
                                                    <label className="block text-xs font-semibold text-slate-800">
                                                        {q.question} {q.required ? '*' : '(opsional)'}
                                                    </label>
                                                    <input
                                                        type="file"
                                                        accept=".pdf,.doc,.docx"
                                                        onChange={(e) => setData('cv', e.target.files?.[0] ?? null)}
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
                                                    />
                                                    {errors.cv && <p className="text-xs text-rose-600">{errors.cv}</p>}
                                                </div>
                                            );
                                        }

                                        return (
                                            <div key={q.id}>
                                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                    {q.question} {q.required ? '*' : '(opsional)'}
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.answers?.[q.id] ?? ''}
                                                    onChange={(e) => setData('answers', { ...data.answers, [q.id]: e.target.value })}
                                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                                />
                                                {errors[`answers.${q.id}`] && (
                                                    <p className="text-xs text-rose-600 mt-1">{errors[`answers.${q.id}`]}</p>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {!hasCvQuestion && (
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                                File CV (PDF, DOC, DOCX maks. 5MB) {job.requires_cv && !hasDefaultCv ? '*' : '(opsional)'}
                                            </label>
                                            <input
                                                type="file"
                                                accept=".pdf,.doc,.docx"
                                                onChange={(e) => setData('cv', e.target.files?.[0] ?? null)}
                                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 bg-slate-50/50"
                                            />
                                            {errors.cv && <p className="text-xs text-rose-600 mt-1">{errors.cv}</p>}
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Catatan singkat untuk rekruter
                                        </label>
                                        <textarea
                                            rows={4}
                                            value={data.cover_letter}
                                            onChange={(e) => setData('cover_letter', e.target.value)}
                                            placeholder="Ringkas pengalaman relevan atau ketersediaanmu..."
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                                        />
                                        {errors.cover_letter && (
                                            <p className="text-xs text-rose-600 mt-1">{errors.cover_letter}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
                                    >
                                        {processing ? 'Mengirim...' : 'Kirim Lamaran'}
                                    </button>
                                </form>
                            )}
                        </aside>
                    </div>
                </div>
            </JobOraLayout>
        </>
    );
}