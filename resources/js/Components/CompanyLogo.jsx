import { useEffect, useState } from 'react';

export default function CompanyLogo({ src, name = 'Perusahaan', size = 'md', className = '' }) {
    const [broken, setBroken] = useState(false);

    useEffect(() => {
        setBroken(false);
    }, [src]);

    const sizeMap = {
        sm: 'w-10 h-10 text-xs rounded-xl',
        md: 'w-12 h-12 text-sm rounded-xl',
        lg: 'w-14 h-14 text-base rounded-2xl',
    };

    const initials = (name || 'P')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase();

    if (src && !broken) {
        return (
            <img
                src={src}
                alt={name}
                referrerPolicy="no-referrer"
                onError={() => setBroken(true)}
                className={`${sizeMap[size] || sizeMap.md} object-cover border border-slate-200 bg-white shrink-0 ${className}`}
            />
        );
    }

    return (
        <div
            className={`${sizeMap[size] || sizeMap.md} bg-blue-50 text-blue-700 border border-blue-100 font-bold flex items-center justify-center shrink-0 ${className}`}
            aria-label={name}
        >
            {initials}
        </div>
    );
}