import { Head, Link, useForm } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        company_name: '',
        location: '',
        job_type: 'full_time',
        salary_min: '',
        salary_max: '',
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/jobs');
    };

    return (
        <>
            <Head title="Pasang Lowongan — Jobora" />
            <div className="min-h-screen bg-slate-50 py-10 px-4">
                <form onSubmit={submit} className="max-w-2xl mx-auto bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-bold text-slate-900">Pasang Lowongan Baru</h1>
                        <Link href="/jobs" className="text-sm text-slate-600 hover:text-slate-900">Kembali</Link>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Judul Posisi</label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Perusahaan</label>
                            <input
                                type="text"
                                value={data.company_name}
                                onChange={(e) => setData('company_name', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            {errors.company_name && <p className="text-xs text-red-600 mt-1">{errors.company_name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Lokasi</label>
                            <input
                                type="text"
                                value={data.location}
                                onChange={(e) => setData('location', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            {errors.location && <p className="text-xs text-red-600 mt-1">{errors.location}</p>}
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Tipe Kerja</label>
                            <select
                                value={data.job_type}
                                onChange={(e) => setData('job_type', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="full_time">Full Time</option>
                                <option value="part_time">Part Time</option>
                                <option value="contract">Contract</option>
                                <option value="remote">Remote</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Gaji Min</label>
                            <input
                                type="number"
                                value={data.salary_min}
                                onChange={(e) => setData('salary_min', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Gaji Max</label>
                            <input
                                type="number"
                                value={data.salary_max}
                                onChange={(e) => setData('salary_max', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            {errors.salary_max && <p className="text-xs text-red-600 mt-1">{errors.salary_max}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Pekerjaan</label>
                        <textarea
                            rows={5}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-lg bg-slate-900 text-white px-5 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                    >
                        Simpan Lowongan
                    </button>
                </form>
            </div>
        </>
    );
}