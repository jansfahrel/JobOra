import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import JobOraLayout from '@/Layouts/JobOraLayout';

const quickTemplates = [
    'CV sudah kami terima dan sedang kami tinjau.',
    'Apakah kamu bersedia untuk sesi wawancara singkat minggu ini?',
    'Boleh lampirkan tautan portofolio atau proyek terbaru kamu?',
];

export default function Chat({ application, messages }) {
    const { auth } = usePage().props;
    const bottomRef = useRef(null);
    const isEmployer = auth?.user?.role === 'employer';

    const { data, setData, post, processing, reset, errors } = useForm({
        body: '',
    });

    useEffect(() => {
        const timer = setInterval(() => {
            router.reload({ only: ['messages'], preserveScroll: true });
        }, 4000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages.length]);

    const submit = (e) => {
        e.preventDefault();
        if (!data.body.trim()) return;
        post(`/applications/${application.id}/messages`, {
            preserveScroll: true,
            onSuccess: () => reset('body'),
        });
    };

    return (
        <>
            <Head title={`Diskusi — ${application.job_listing?.title ?? 'Lamaran'}`} />
            <JobOraLayout>
                <div className="max-w-3xl space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                            <Link
                                href={`/jobs/${application.job_listing?.id}`}
                                className="text-xs font-medium text-slate-500 hover:text-slate-900"
                            >
                                ← Detail lowongan
                            </Link>
                            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                                {application.job_listing?.title}
                            </h1>
                            <p className="text-xs text-slate-600">
                                {application.job_listing?.company_name} • Kandidat: {application.user?.name}
                                {application.user?.headline ? ` (${application.user.headline})` : ''}
                            </p>
                        </div>

                        {application.cv_path && (
                            <a
                                href={`/applications/${application.id}/cv`}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
                            >
                                Unduh CV
                            </a>
                        )}
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-4 h-[430px] overflow-y-auto space-y-3">
                        {messages.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-center px-6">
                                <p className="text-sm text-slate-400">
                                    Belum ada pesan. Mulai diskusi jadwal wawancara atau tindak lanjut lamaran di sini.
                                </p>
                            </div>
                        ) : (
                            messages.map((msg) => {
                                const mine = msg.sender_id === auth?.user?.id;
                                return (
                                    <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                                        <div
                                            className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                                                mine
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-slate-100 text-slate-800'
                                            }`}
                                        >
                                            <p className={`text-[11px] font-medium mb-1 ${mine ? 'text-blue-100' : 'text-slate-500'}`}>
                                                {msg.sender?.name}
                                            </p>
                                            <p className="whitespace-pre-line leading-relaxed">{msg.body}</p>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {isEmployer && (
                        <div className="flex flex-wrap gap-1.5">
                            {quickTemplates.map((tpl) => (
                                <button
                                    key={tpl}
                                    type="button"
                                    onClick={() => setData('body', tpl)}
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 hover:border-blue-300 hover:text-blue-700 transition-colors cursor-pointer"
                                >
                                    {tpl}
                                </button>
                            ))}
                        </div>
                    )}

                    <form
                        onSubmit={submit}
                        className="bg-white rounded-2xl border border-slate-200 p-2.5 flex gap-2"
                    >
                        <input
                            type="text"
                            value={data.body}
                            onChange={(e) => setData('body', e.target.value)}
                            placeholder="Tulis pertanyaan, jadwal wawancara, atau catatan lanjutan..."
                            className="flex-1 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                        />
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-blue-600 text-white px-5 py-2 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                            Kirim
                        </button>
                    </form>
                    {errors.body && <p className="text-xs text-rose-600">{errors.body}</p>}
                </div>
            </JobOraLayout>
        </>
    );
}