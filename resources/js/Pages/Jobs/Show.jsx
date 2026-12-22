import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import JobOraLayout from '@/Layouts/JobOraLayout';
import CompanyLogo from '@/Components/CompanyLogo';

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

    const questions = job.screening_questions ?? [];
    const hasCvQuestion = questions.some((q) => q.type === 'cv');
    const hasPhotoQuestion = questions.some((q) => q.type === 'photo');

    const initialAnswers = Object.fromEntries(
        questions
            .filter((q) => (q.type ?? 'text') === 'text')
            .map((q) => [q.id, ''])
    );

    const { data, setData, post, processing, errors } = useForm({
        cover_letter: '',
        cv: null,
        avatar: null,
        answers: initialAnswers,
    });

    const [applyModalOpen, setApplyModalOpen] = useState(false);
    const [step, setStep] = useState(0);
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState(user?.avatar_url ?? null);

    // Susun langkah (steps) secara dinamis sesuai permintaan lowongan
    const steps = useMemo(() => {
        const list = [];

        if (questions.length > 0) {
            list.push({ id: 'questions', title: 'Pertanyaan Penyaringan' });
        }

        if (hasCvQuestion || job.requires_cv || questions.length === 0) {
            list.push({ id: 'cv', title: 'Unggah CV / Resume' });
        }

        list.push({ id: 'review', title: hasPhotoQuestion ? 'Foto Profil & Kirim' : 'Catatan & Kirim Lamaran' });

        return list;
    }, [questions.length, hasCvQuestion, hasPhotoQuestion, job.requires_cv]);

    useEffect(() => {
        if (!data.avatar) {
            setAvatarPreviewUrl(user?.avatar_url ?? null);
            return;
        }
        const url = URL.createObjectURL(data.avatar);
        setAvatarPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [data.avatar, user?.avatar_url]);

    useEffect(() => {
        if (step >= steps.length) {
            setStep(Math.max(0, steps.length - 1));
        }
    }, [step, steps.length]);

    const openApplyModal = () => {
        if (!user) {
            router.visit('/login');
            return;
        }
        setStep(0);
        setApplyModalOpen(true);
    };

    const handleApply = (e) => {
        e.preventDefault();
        post(`/jobs/${job.id}/apply`, {
            forceFormData: true,
            onSuccess: () => setApplyModalOpen(false),
        });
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
    const currentStep = steps[step] ?? steps[0];
    const progressPercent = Math.round(((step + 1) / Math.max(1, steps.length)) * 100);

    const initials = (user?.name || 'U')
        .split(' ')
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase();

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
                        <div className="lg:col-span-8 space-y-5">
                            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3.5">
                                        <CompanyLogo
                                            src={job.company_logo_url || job.user?.avatar_url}
                                            name={job.company_name || job.title}
                                            size="md"
                                        />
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
                                    {questions.length > 0 && (
                                        <span className="font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 px-3 py-1 rounded-lg">
                                            {questions.length} Pertanyaan Seleksi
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

                        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 lg:sticky lg:top-24">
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
                                        Masuk sebagai pencari kerja untuk mengisi pertanyaan seleksi dan mengirim lamaran.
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
                                    <div className="flex flex-col gap-2">
                                        {myApplication && (
                                            <Link
                                                href={`/applications/${myApplication.id}/chat`}
                                                className="text-center rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors"
                                            >
                                                Buka Chat
                                            </Link>
                                        )}
                                        <Link
                                            href="/my-applications"
                                            className="text-center rounded-xl border border-slate-200 text-slate-700 py-2.5 text-sm font-semibold hover:bg-slate-50 transition-colors"
                                        >
                                            Riwayat Lamaran
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <h2 className="text-base font-bold text-slate-900">Lamar posisi ini</h2>
                                    <p className="text-xs text-slate-500 leading-relaxed">
                                        {questions.length > 0
                                            ? `Terdapat ${questions.length} langkah/pertanyaan yang diminta rekruter sebelum lamaran dikirim.`
                                            : 'Lengkapi CV dan catatan singkat lalu kirim lamaranmu.'}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={openApplyModal}
                                        className="w-full rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                                    >
                                        Lamar Sekarang
                                    </button>
                                </div>
                            )}
                        </aside>
                    </div>
                </div>
            </JobOraLayout>

            {/* Modal Wizard Lamar (seperti gambar) */}
            {applyModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
                        {/* Header Modal */}
                        <div className="flex items-center justify-between px-6 pt-5 pb-3">
                            <h2 className="text-lg font-bold text-slate-900">
                                Lamar posisi {job.title}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setApplyModalOpen(false)}
                                className="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center text-lg cursor-pointer"
                                aria-label="Tutup"
                            >
                                ×
                            </button>
                        </div>

                        {/* Progress Bar */}
                        <div className="px-6 pb-5 flex items-center gap-3">
                            <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                    className="h-full bg-blue-600 transition-all duration-300"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <span className="text-xs font-semibold text-slate-500 shrink-0">
                                {step + 1}/{steps.length}
                            </span>
                        </div>

                        {/* Body Form Bertahap */}
                        <form onSubmit={handleApply} className="px-6 pb-6 space-y-5">
                            {currentStep?.id === 'questions' && (
                                <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
                                    {questions.map((q) => {
                                        if (q.type === 'cv') {
                                            return (
                                                <div key={q.id} className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-2">
                                                    <label className="block text-sm font-semibold text-slate-900">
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
                                            <div key={q.id} className="space-y-1.5">
                                                <label className="block text-sm font-semibold text-slate-900">
                                                    {q.question} {q.required ? '*' : '(opsional)'}
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.answers?.[q.id] ?? ''}
                                                    onChange={(e) => setData('answers', { ...data.answers, [q.id]: e.target.value })}
                                                    placeholder="Tulis jawabanmu..."
                                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                                                />
                                                {errors[`answers.${q.id}`] && (
                                                    <p className="text-xs text-rose-600">{errors[`answers.${q.id}`]}</p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {currentStep?.id === 'cv' && (
                                <div className="space-y-3">
                                    <h3 className="text-base font-bold text-slate-900">CV / Resume</h3>
                                    <p className="text-xs text-slate-500">
                                        {hasDefaultCv
                                            ? `CV bawaan aktif: ${user.default_cv_name}. Kamu bisa menggantinya di bawah.`
                                            : 'Unggah file CV (PDF, DOC, DOCX maks. 5MB).'}
                                    </p>
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={(e) => setData('cv', e.target.files?.[0] ?? null)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-700 bg-slate-50/50"
                                    />
                                    {errors.cv && <p className="text-xs text-rose-600">{errors.cv}</p>}
                                </div>
                            )}

                            {currentStep?.id === 'review' && (
                                <div className="space-y-4">
                                    <div className="flex flex-col items-center gap-2.5 py-1">
                                        <p className="text-sm font-semibold text-slate-900">Foto Profil Pelamar</p>
                                        {avatarPreviewUrl ? (
                                            <img
                                                src={avatarPreviewUrl}
                                                alt={user?.name}
                                                className="w-28 h-28 rounded-full object-cover ring-4 ring-slate-100"
                                            />
                                        ) : (
                                            <div className="w-28 h-28 rounded-full bg-slate-900 text-white text-2xl font-bold flex items-center justify-center">
                                                {initials}
                                            </div>
                                        )}
                                        <label className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                                            <span>Ganti Foto untuk Lamaran</span>
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                onChange={(e) => setData('avatar', e.target.files?.[0] ?? null)}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Catatan singkat untuk rekruter (opsional)
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={data.cover_letter}
                                            onChange={(e) => setData('cover_letter', e.target.value)}
                                            placeholder="Ringkas pengalaman relevan atau ketersediaanmu..."
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                                        />
                                        {errors.cover_letter && (
                                            <p className="text-xs text-rose-600 mt-1">{errors.cover_letter}</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Footer Tombol */}
                            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                                {step > 0 ? (
                                    <button
                                        type="button"
                                        onClick={() => setStep((s) => Math.max(0, s - 1))}
                                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Kembali
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setApplyModalOpen(false)}
                                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Batal
                                    </button>
                                )}

                                {step < steps.length - 1 ? (
                                    <button
                                        type="button"
                                        onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
                                        className="rounded-xl bg-blue-600 text-white px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 cursor-pointer"
                                    >
                                        Lanjut
                                    </button>
                                ) : (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-xl bg-blue-600 text-white px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                                    >
                                        {processing ? 'Mengirim...' : 'Kirim'}
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}