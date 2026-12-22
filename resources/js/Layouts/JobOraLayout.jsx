import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import JobOraLogo from '@/Components/JobOraLogo';

const icons = {
    home: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
        </svg>
    ),
    briefcase: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <path d="M3 12h18" />
        </svg>
    ),
    bookmark: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z" />
        </svg>
    ),
    user: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
        </svg>
    ),
    plus: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
        </svg>
    ),
};

const navItems = [
    { label: 'Lowongan', href: '/jobs', match: '/jobs', icon: 'home' },
    { label: 'Lamaran', href: '/my-applications', match: '/my-applications', icon: 'briefcase', seekerOnly: true },
    { label: 'Kelola', href: '/employer/jobs', match: '/employer/jobs', icon: 'briefcase', employerOnly: true },
    { label: 'Tersimpan', href: '/saved-jobs', match: '/saved-jobs', icon: 'bookmark' },
    { label: 'Profil', href: '/profile', match: '/profile', icon: 'user' },
];

function ProfileDropdown({ user }) {
    const [open, setOpen] = useState(false);
    const [imgBroken, setImgBroken] = useState(false);
    const boxRef = useRef(null);

    useEffect(() => {
        setImgBroken(false);
    }, [user?.avatar_url, user?.avatar_version]);

    useEffect(() => {
        const onClickOutside = (e) => {
            if (boxRef.current && !boxRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onClickOutside);
        return () => document.removeEventListener('mousedown', onClickOutside);
    }, []);

    const initials = (user?.name || 'U')
        .split(' ')
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase();

    const avatarSrc = user?.avatar_url
        ? `${user.avatar_url}${user.avatar_version ? `${user.avatar_url.includes('?') ? '&' : '?'}v=${user.avatar_version}` : ''}`
        : null;

    return (
        <div ref={boxRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-1.5 pr-3 py-1 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
                {avatarSrc && !imgBroken ? (
                    <img
                        src={avatarSrc}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={() => setImgBroken(true)}
                        className="w-7 h-7 rounded-full object-cover"
                    />
                ) : (
                    <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                        {initials}
                    </span>
                )}
                <span className="max-w-[120px] truncate">{user?.name?.split(' ')[0]}</span>
                <span className="text-xs text-slate-400">▾</span>
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white shadow-lg py-1.5 z-50 text-sm">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="font-semibold text-slate-900 truncate">{user?.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>

                    <Link
                        href="/profile"
                        onClick={() => setOpen(false)}
                        className="block px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                        Lihat Profil
                    </Link>
                    <Link
                        href="/profile#edit-data"
                        onClick={() => setOpen(false)}
                        className="block px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                        Edit Profil & Foto
                    </Link>
                    <Link
                        href={user?.role === 'employer' ? '/employer/jobs' : '/my-applications'}
                        onClick={() => setOpen(false)}
                        className="block px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                        {user?.role === 'employer' ? 'Kelola Lowongan' : 'Lihat Lamaran'}
                    </Link>
                    <Link
                        href="/saved-jobs"
                        onClick={() => setOpen(false)}
                        className="block px-4 py-2 text-slate-700 hover:bg-slate-50"
                    >
                        Lowongan Tersimpan
                    </Link>

                    <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                            Keluar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function JobOraLayout({ title, subtitle, children }) {
    const { auth, flash } = usePage().props;
    const url = usePage().url;
    const user = auth?.user;
    const role = user?.role;

    const visibleNav = navItems.filter((item) => {
        if (item.seekerOnly && role !== 'seeker') return false;
        if (item.employerOnly && role !== 'employer') return false;
        return true;
    });

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20 md:pb-12 antialiased">
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-8">
                        <Link href="/jobs" className="shrink-0">
                            <JobOraLogo />
                        </Link>

                        <nav className="hidden md:flex items-center gap-1">
                            {visibleNav.map((item) => {
                                const active = item.match === '/jobs'
                                    ? url === '/jobs' || url.startsWith('/jobs?') || url.startsWith('/jobs/')
                                    : url.startsWith(item.match);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                            active
                                                ? 'text-blue-700 bg-blue-50/80'
                                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {user ? (
                            <>
                                {role === 'employer' && (
                                    <Link
                                        href="/jobs/create"
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 text-white px-3.5 py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
                                    >
                                        {icons.plus}
                                        <span className="hidden sm:inline">Pasang Lowongan</span>
                                    </Link>
                                )}
                                <ProfileDropdown user={user} />
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-lg bg-blue-600 text-white px-3.5 py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
                                >
                                    Daftar
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-5">
                {flash?.success && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
                        {flash.error}
                    </div>
                )}

                {title && (
                    <div className="mb-2">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
                    </div>
                )}
                {children}
            </main>

            <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-2 py-1.5 grid grid-flow-col auto-cols-fr">
                {visibleNav.map((item) => {
                    const active = item.match === '/jobs'
                        ? url === '/jobs' || url.startsWith('/jobs?') || url.startsWith('/jobs/')
                        : url.startsWith(item.match);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                                active ? 'text-blue-600' : 'text-slate-500'
                            }`}
                        >
                            {icons[item.icon]}
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}