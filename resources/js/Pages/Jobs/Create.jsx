import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import JobOraLayout from '@/Layouts/JobOraLayout';

export default function Create() {
    const [logoPreview, setLogoPreview] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        company_name: '',
        company_logo: null,
        location: '',
        job_type: 'full_time',
        category: 'it',
        salary_min: '',
        salary_max: '',
        description: '',
        requires_cv: false,
        screening_questions: [],
    });

    useEffect(() => {
        return () => {
            if (logoPreview && logoPreview.startsWith('blob:')) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0] ?? null;
        setData('company_logo', file);
        setLogoPreview(file ? URL.createObjectURL(file) : null);
    };

    const addQuestion = (type = 'text') => {
        setData('screening_questions', [
            ...data.screening_questions,
            {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                question: type === 'cv' ? 'Lampirkan CV terbaru Anda' : '',
                type,
                required: true,
            },
        ]);
    };

    const updateQuestion = (idx, patch) => {
        const next = [...data.screening_questions];
        next[idx] = { ...next[idx], ...patch };
        setData('screening_questions', next);
    };

    const removeQuestion = (idx) => {
        setData('screening_questions', data.screening_questions.filter((_, i) => i !== idx));
    };

    const submit = (e) => {
        e.preventDefault();
        post('/jobs', { forceFormData: true });
    };

    return (
        <>
            <Head title="Pasang Lowongan — JobOra" />
            <JobOraLayout title="Pasang Lowongan Baru">
                <form onSubmit={submit} className="max-w-2xl bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                            Employer Form
                        </span>
                        <Link href="/employer/jobs" className="text-sm text-slate-500 hover:text-slate-900">
                            Kembali
                        </Link>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Judul Posisi</label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                        />
                        {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Perusahaan</label>
                            <input
                                type="text"
                                value={data.company_name}
                                onChange={(e) => setData('company_name', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                            />
                            {errors.company_name && <p className="text-xs text-rose-600 mt-1">{errors.company_name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Lokasi</label>
                            <input
                                type="text"
                                value={data.location}
                                onChange={(e) => setData('location', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                            />
                            {errors.location && <p className="text-xs text-rose-600 mt-1">{errors.location}</p>}
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex items-center gap-4">
                        {logoPreview ? (
                            <img src={logoPreview} alt="Preview logo" className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                        ) : (
                            <div className="w-12 h-12 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                                LOGO
                            </div>
                        )}
                        <div className="flex-1 space-y-1">
                            <label className="block text-xs font-semibold text-slate-700">
                                Logo / Foto Perusahaan (opsional, maks. 2MB)
                            </label>
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handleLogoChange}
                                className="w-full text-xs text-slate-600"
                            />
                            {errors.company_logo && <p className="text-xs text-rose-600">{errors.company_logo}</p>}
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
                            <select
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                            >
                                <option value="it">IT</option>
                                <option value="marketing">Marketing</option>
                                <option value="design">Desain</option>
                                <option value="other">Lainnya</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Tipe Kerja</label>
                            <select
                                value={data.job_type}
                                onChange={(e) => setData('job_type', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                            >
                                <option value="full_time">Full Time</option>
                                <option value="part_time">Part Time</option>
                                <option value="contract">Contract</option>
                                <option value="remote">Remote</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Gaji Min</label>
                            <input
                                type="number"
                                value={data.salary_min}
                                onChange={(e) => setData('salary_min', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Gaji Max</label>
                            <input
                                type="number"
                                value={data.salary_max}
                                onChange={(e) => setData('salary_max', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                            />
                            {errors.salary_max && <p className="text-xs text-rose-600 mt-1">{errors.salary_max}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Pekerjaan</label>
                        <textarea
                            rows={5}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                        />
                        {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description}</p>}
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-200">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">Pertanyaan Sebelum Melamar</h2>
                                <p className="text-xs text-slate-500">Buat syarat sendiri atau minta CV langsung di form lamaran.</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => addQuestion('text')}
                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                    + Pertanyaan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => addQuestion('cv')}
                                    className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                                >
                                    + Minta CV
                                </button>
                            </div>
                        </div>

                        {data.screening_questions.map((q, idx) => (
                            <div key={q.id} className="rounded-xl border border-slate-200 p-3 space-y-2.5 bg-slate-50/50">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={q.question}
                                        onChange={(e) => updateQuestion(idx, { question: e.target.value })}
                                        placeholder={q.type === 'cv' ? 'Label permintaan CV...' : 'Contoh: Apakah pendidikan minimal SMA/SMK?'}
                                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeQuestion(idx)}
                                        className="rounded-lg border border-rose-200 bg-white text-rose-600 px-2.5 text-xs hover:bg-rose-50 cursor-pointer"
                                    >
                                        ×
                                    </button>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                                    <span className="font-medium">
                                        Tipe: {q.type === 'cv' ? 'Unggah CV' : 'Jawaban Teks'}
                                    </span>
                                    <label className="inline-flex items-center gap-1.5">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(q.required)}
                                            onChange={(e) => updateQuestion(idx, { required: e.target.checked })}
                                        />
                                        Wajib diisi
                                    </label>
                                </div>
                            </div>
                        ))}
                    </div>

                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={data.requires_cv}
                            onChange={(e) => setData('requires_cv', e.target.checked)}
                            className="rounded border-slate-300"
                        />
                        Wajibkan pelamar melampirkan CV (PDF, DOC, DOCX maks. 5MB)
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-blue-600 text-white px-5 py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                    >
                        Simpan Lowongan
                    </button>
                </form>
            </JobOraLayout>
        </>
    );
}