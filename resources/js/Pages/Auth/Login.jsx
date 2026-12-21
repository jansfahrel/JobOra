import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import JobOraLogo from '@/Components/JobOraLogo';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [googleRole, setGoogleRole] = useState('seeker');
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <>
            <Head title="Masuk — JobOra" />
            <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center items-center px-4 py-10">
                <div className="w-full max-w-[400px] space-y-6">
                    <div className="text-center space-y-2.5">
                        <div className="flex justify-center">
                            <JobOraLogo size="lg" />
                        </div>
                        <p className="text-sm text-slate-500">
                            Masuk untuk mengelola lamaran dan terhubung langsung dengan rekruter.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-5">
                        <form onSubmit={submit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="nama@email.com"
                                    autoComplete="email"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 focus:outline-none transition"
                                />
                                {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                                    Kata Sandi
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Masukkan kata sandi"
                                        autoComplete="current-password"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 focus:outline-none transition"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                                    >
                                        {showPassword ? 'Tutup' : 'Lihat'}
                                    </button>
                                </div>
                                {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-xl bg-blue-600 text-white py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                                {processing ? 'Memproses...' : 'Masuk'}
                            </button>
                        </form>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span className="bg-white px-2.5 text-slate-400">atau</span>
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-medium">
                                <button
                                    type="button"
                                    onClick={() => setGoogleRole('seeker')}
                                    className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                                        googleRole === 'seeker'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    Pencari Kerja
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setGoogleRole('employer')}
                                    className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                                        googleRole === 'employer'
                                            ? 'bg-white text-slate-900 shadow-xs'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    Employer
                                </button>
                            </div>

                            <a
                                href={`/auth/google?role=${googleRole}`}
                                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.48z" />
                                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.27v3.1C3.25 21.3 7.31 24 12 24z" />
                                    <path fill="#FBBC05" d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.27C.46 8.23 0 10.05 0 12s.46 3.77 1.27 5.38l4.01-3.1z" />
                                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4.01 3.1c.95-2.85 3.6-4.97 6.72-4.97z" />
                                </svg>
                                <span>Masuk dengan Google</span>
                            </a>
                        </div>
                    </div>

                    <p className="text-sm text-slate-500 text-center">
                        Belum punya akun?{' '}
                        <Link href="/register" className="text-blue-600 font-semibold hover:underline">
                            Daftar sekarang
                        </Link>
                    </p>
                </div>
            </div>
        </>
    );
}