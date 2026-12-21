export default function JobOraLogo({ size = 'md' }) {
    const box = size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-9 h-9 rounded-xl';
    const icon = size === 'lg' ? 'w-9 h-9' : 'w-5 h-5';

    return (
        <div className="inline-flex items-center gap-2.5">
            <div className={`${box} bg-blue-600 text-white flex items-center justify-center shadow-sm`}>
                <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <rect x="3" y="7" width="18" height="13" rx="3" />
                    <circle cx="12" cy="13.5" r="2.5" />
                    <path d="M14 15.5l2 2" />
                </svg>
            </div>
            <span className={`font-extrabold tracking-tight text-slate-900 ${size === 'lg' ? 'text-3xl' : 'text-xl'}`}>
                Job<span className="text-blue-600">Ora</span>
            </span>
        </div>
    );
}