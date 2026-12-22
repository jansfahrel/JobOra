import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import JobOraLayout from '@/Layouts/JobOraLayout';
import { SKILL_SUGGESTIONS, UNIVERSITY_SUGGESTIONS } from '@/Data/joboraCatalog';

function TimelineSection({ title, actionLabel, onAdd, children, emptyText }) {
    return (
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <h2 className="text-base font-extrabold tracking-wide text-slate-900 uppercase">
                    {title}
                </h2>
                <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-blue-600 hover:text-blue-700 uppercase cursor-pointer print:hidden"
                >
                    <span>+ {actionLabel}</span>
                </button>
            </div>
            {children || <p className="text-sm text-slate-400">{emptyText}</p>}
        </section>
    );
}

function TimelineDot({ items, renderItem }) {
    return (
        <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2px] before:bg-blue-500/80">
            {items.map((item, idx) => (
                <div key={idx} className="relative">
                    <span className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-blue-600 ring-4 ring-blue-50" />
                    {renderItem(item, idx)}
                </div>
            ))}
        </div>
    );
}

export default function Edit({ profile }) {
    const { auth } = usePage().props;

    const [editMode, setEditMode] = useState({
        header: false,
        about: false,
        links: false,
        skills: false,
        cv: false,
    });

    const [skillInput, setSkillInput] = useState('');
    const [showSkillDropdown, setShowSkillDropdown] = useState(false);
    const [activeEduIndex, setActiveEduIndex] = useState(null);

    const serverAvatarUrl = profile?.avatar_url ?? auth?.user?.avatar_url ?? null;
    const serverAvatarVersion = profile?.avatar_version ?? auth?.user?.avatar_version ?? null;

    const buildVersionedUrl = (url, version) => {
        if (!url) return null;
        if (url.startsWith('blob:')) return url;
        if (!version) return url;
        return `${url}${url.includes('?') ? '&' : '?'}v=${version}`;
    };

    const [avatarPreview, setAvatarPreview] = useState(buildVersionedUrl(serverAvatarUrl, serverAvatarVersion));
    const [avatarBroken, setAvatarBroken] = useState(false);
    const blobUrlRef = useRef(null);

    const aboutRef = useRef(null);
    const expRef = useRef(null);
    const eduRef = useRef(null);
    const awardRef = useRef(null);

    const { data, setData, post, processing, errors } = useForm({
        name: profile?.name ?? '',
        phone: profile?.phone ?? '',
        gender: profile?.gender ?? 'Laki-laki',
        birth_year: profile?.birth_year ?? '',
        headline: profile?.headline ?? '',
        about: profile?.about ?? '',
        location: profile?.location ?? '',
        portfolio_url: profile?.portfolio_url ?? '',
        social_url: profile?.social_url ?? '',
        avatar: null,
        cv: null,
        educations: profile?.educations ?? [],
        experiences: profile?.experiences ?? [],
        organizations: profile?.organizations ?? [],
        skills: profile?.skills ?? [],
        certifications: profile?.certifications ?? [],
        awards: profile?.awards ?? [],
    });

    useEffect(() => {
        if (blobUrlRef.current) {
            URL.revokeObjectURL(blobUrlRef.current);
            blobUrlRef.current = null;
        }
        setAvatarPreview(buildVersionedUrl(serverAvatarUrl, serverAvatarVersion));
        setAvatarBroken(false);
    }, [serverAvatarUrl, serverAvatarVersion]);

    useEffect(() => {
        return () => {
            if (blobUrlRef.current) {
                URL.revokeObjectURL(blobUrlRef.current);
                blobUrlRef.current = null;
            }
        };
    }, []);

    const ageLabel = useMemo(() => {
        const y = Number(data.birth_year);
        if (!y || y < 1950 || y > 2026) return null;
        return `${2026 - y} tahun`;
    }, [data.birth_year]);

    const latestEduLabel = useMemo(() => {
        const first = data.educations?.[0];
        if (!first?.degree && !first?.school) return 'Belum diisi';
        return first.degree || first.school;
    }, [data.educations]);

    const latestExpLabel = useMemo(() => {
        const first = data.experiences?.[0];
        if (!first?.role && !first?.company) return 'Belum ada pengalaman kerja';
        return [first.role, first.company].filter(Boolean).join(' • ');
    }, [data.experiences]);

    const filteredSkills = SKILL_SUGGESTIONS.filter(
        (s) => !data.skills.includes(s) && s.toLowerCase().includes(skillInput.trim().toLowerCase())
    ).slice(0, 12);

    const getUniversityMatches = (query) => {
        const q = (query ?? '').trim().toLowerCase();
        if (!q) return UNIVERSITY_SUGGESTIONS.slice(0, 10);
        return UNIVERSITY_SUGGESTIONS.filter((u) => u.toLowerCase().includes(q)).slice(0, 12);
    };

    const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0] ?? null;
        setData('avatar', file);
        if (blobUrlRef.current) {
            URL.revokeObjectURL(blobUrlRef.current);
            blobUrlRef.current = null;
        }
        if (file) {
            const url = URL.createObjectURL(file);
            blobUrlRef.current = url;
            setAvatarPreview(url);
            setAvatarBroken(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post('/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setData('avatar', null);
                setData('cv', null);
                setEditMode({ header: false, about: false, links: false, skills: false, cv: false });
            },
        });
    };

    const initials = (data.name || 'U')
        .split(' ')
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase();

    return (
        <>
            <Head title="Profil Saya — JobOra" />
            <JobOraLayout>
                <form onSubmit={submit} className="space-y-5">
                    {/* Top Glints-style Profile Summary */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Avatar */}
                            <div className="lg:col-span-3 flex flex-col items-center gap-3">
                                {avatarPreview && !avatarBroken ? (
                                    <img
                                        src={avatarPreview}
                                        alt={data.name}
                                        referrerPolicy="no-referrer"
                                        onError={() => setAvatarBroken(true)}
                                        className="w-36 h-36 rounded-full object-cover ring-4 ring-slate-100"
                                    />
                                ) : (
                                    <div className="w-36 h-36 rounded-full bg-slate-900 text-white text-4xl font-bold flex items-center justify-center ring-4 ring-slate-100">
                                        {initials}
                                    </div>
                                )}
                                <label className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer print:hidden">
                                    <span>Ganti Foto Profil</span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleAvatarChange}
                                        className="hidden"
                                    />
                                </label>
                                {errors.avatar && <p className="text-xs text-rose-600">{errors.avatar}</p>}
                            </div>

                            {/* Info Grid */}
                            <div className="lg:col-span-6 space-y-5">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-2xl font-bold text-slate-900">{data.name}</h1>
                                    <button
                                        type="button"
                                        onClick={() => setEditMode((m) => ({ ...m, header: !m.header }))}
                                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer print:hidden"
                                    >
                                        ✎ {editMode.header ? 'Selesai' : 'Ubah data diri'}
                                    </button>
                                </div>

                                {editMode.header ? (
                                    <div className="grid sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                                        <div>
                                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Lengkap</label>
                                            <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">WhatsApp / No. HP</label>
                                            <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Lokasi</label>
                                            <input type="text" value={data.location} onChange={(e) => setData('location', e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tahun Lahir</label>
                                                <input type="number" value={data.birth_year} onChange={(e) => setData('birth_year', e.target.value)} placeholder="2006" className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs" />
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Gender</label>
                                                <select value={data.gender} onChange={(e) => setData('gender', e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs">
                                                    <option value="Laki-laki">Laki-laki</option>
                                                    <option value="Perempuan">Perempuan</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                                        <div>
                                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">WhatsApp Number</dt>
                                            <dd className="font-medium text-slate-800 mt-0.5">{data.phone || '-'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Email</dt>
                                            <dd className="font-medium text-slate-800 mt-0.5 break-all">{profile?.email}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Lokasi</dt>
                                            <dd className="font-medium text-slate-800 mt-0.5">{data.location || '-'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Usia, Jenis Kelamin</dt>
                                            <dd className="font-medium text-slate-800 mt-0.5">{[ageLabel, data.gender].filter(Boolean).join(', ') || '-'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Pendidikan Terakhir</dt>
                                            <dd className="font-medium text-slate-800 mt-0.5">{latestEduLabel}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Pengalaman Kerja</dt>
                                            <dd className="font-medium text-slate-800 mt-0.5">{latestExpLabel}</dd>
                                        </div>
                                    </dl>
                                )}
                            </div>

                            {/* Pilihan Cepat */}
                            <div className="lg:col-span-3 space-y-3 print:hidden">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pilihan Cepat</p>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-center hover:bg-slate-50 transition-colors cursor-pointer"
                                >
                                    <div className="text-2xl text-blue-600 mb-1">📄</div>
                                    <div className="text-xs font-semibold text-blue-600">Ekspor ke PDF</div>
                                </button>
                                <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 overflow-hidden">
                                    <button type="button" onClick={() => setEditMode((m) => ({ ...m, header: true }))} className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-blue-600 hover:bg-slate-50 cursor-pointer">
                                        <span>+ Data Diri</span><span>›</span>
                                    </button>
                                    <button type="button" onClick={() => { setData('experiences', [...data.experiences, { role: '', company: '', period: '', description: '' }]); scrollTo(expRef); }} className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-blue-600 hover:bg-slate-50 cursor-pointer">
                                        <span>+ Pengalaman Kerja</span><span>›</span>
                                    </button>
                                    <button type="button" onClick={() => { setEditMode((m) => ({ ...m, about: true })); scrollTo(aboutRef); }} className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-blue-600 hover:bg-slate-50 cursor-pointer">
                                        <span>+ Tentang Saya</span><span>›</span>
                                    </button>
                                    <button type="button" onClick={() => { setData('awards', [...data.awards, { title: '', issuer: '', year: '' }]); scrollTo(awardRef); }} className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-blue-600 hover:bg-slate-50 cursor-pointer">
                                        <span>+ Penghargaan</span><span>›</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Tentang Saya */}
                    <section ref={aboutRef} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-base font-extrabold tracking-wide text-slate-900 uppercase">Tentang Saya</h2>
                            <button type="button" onClick={() => setEditMode((m) => ({ ...m, about: !m.about }))} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer print:hidden">
                                {editMode.about ? 'Selesai' : '✎ Edit'}
                            </button>
                        </div>
                        {editMode.about ? (
                            <textarea rows={4} value={data.about} onChange={(e) => setData('about', e.target.value)} placeholder="Beritahu perusahaan apa yang membuatmu unggul untuk dipekerjakan..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
                        ) : (
                            <p className="text-sm text-slate-600 whitespace-pre-line">
                                {data.about || 'Beritahu perusahaan apa yang membuatmu unggul untuk dipekerjakan'}
                            </p>
                        )}
                    </section>

                    {/* Pengalaman Kerja */}
                    <div ref={expRef}>
                        <TimelineSection
                            title="Pengalaman Kerja"
                            actionLabel="Tambahkan Pengalaman Kerja"
                            onAdd={() => setData('experiences', [...data.experiences, { role: '', company: '', period: '', description: '' }])}
                            emptyText={data.experiences.length === 0 ? 'Belum ada pengalaman kerja.' : null}
                        >
                            {data.experiences.length > 0 && (
                                <TimelineDot
                                    items={data.experiences}
                                    renderItem={(exp, idx) => (
                                        <div className="space-y-2">
                                            <div className="grid sm:grid-cols-12 gap-2">
                                                <input type="text" value={exp.role} onChange={(e) => { const n = [...data.experiences]; n[idx] = { ...n[idx], role: e.target.value }; setData('experiences', n); }} placeholder="Posisi / Jabatan" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold" />
                                                <input type="text" value={exp.company ?? ''} onChange={(e) => { const n = [...data.experiences]; n[idx] = { ...n[idx], company: e.target.value }; setData('experiences', n); }} placeholder="Perusahaan" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                                <div className="sm:col-span-4 flex gap-1.5">
                                                    <input type="text" value={exp.period ?? ''} onChange={(e) => { const n = [...data.experiences]; n[idx] = { ...n[idx], period: e.target.value }; setData('experiences', n); }} placeholder="Periode (mis. 2024 - 2025)" className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" />
                                                    <button type="button" onClick={() => setData('experiences', data.experiences.filter((_, i) => i !== idx))} className="rounded-lg border border-rose-200 text-rose-600 px-2.5 text-xs cursor-pointer print:hidden">×</button>
                                                </div>
                                            </div>
                                            <textarea rows={2} value={exp.description ?? ''} onChange={(e) => { const n = [...data.experiences]; n[idx] = { ...n[idx], description: e.target.value }; setData('experiences', n); }} placeholder="Ringkasan tanggung jawab / pencapaian" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                        </div>
                                    )}
                                />
                            )}
                        </TimelineSection>
                    </div>

                    {/* Pendidikan */}
                    <div ref={eduRef}>
                        <TimelineSection
                            title="Pendidikan"
                            actionLabel="Tambahkan Pendidikan"
                            onAdd={() => setData('educations', [...data.educations, { school: '', degree: '', period: '', note: '' }])}
                            emptyText={data.educations.length === 0 ? 'Belum ada riwayat pendidikan.' : null}
                        >
                            {data.educations.length > 0 && (
                                <TimelineDot
                                    items={data.educations}
                                    renderItem={(edu, idx) => {
                                        const matches = getUniversityMatches(edu.school);
                                        const isOpen = activeEduIndex === idx && matches.length > 0;
                                        return (
                                            <div className="space-y-2">
                                                <div className="grid sm:grid-cols-12 gap-2">
                                                    <div className="sm:col-span-5 relative">
                                                        <input
                                                            type="text"
                                                            value={edu.school}
                                                            onFocus={() => setActiveEduIndex(idx)}
                                                            onBlur={() => setTimeout(() => setActiveEduIndex(null), 150)}
                                                            onChange={(e) => { const n = [...data.educations]; n[idx] = { ...n[idx], school: e.target.value }; setData('educations', n); setActiveEduIndex(idx); }}
                                                            placeholder="Institut / Universitas / Sekolah"
                                                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold"
                                                        />
                                                        {isOpen && (
                                                            <div className="absolute z-20 mt-1 w-full max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg py-1">
                                                                {matches.map((uni) => (
                                                                    <button key={uni} type="button" onMouseDown={(e) => { e.preventDefault(); const n = [...data.educations]; n[idx] = { ...n[idx], school: uni }; setData('educations', n); setActiveEduIndex(null); }} className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer">
                                                                        {uni}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <input type="text" value={edu.degree ?? ''} onChange={(e) => { const n = [...data.educations]; n[idx] = { ...n[idx], degree: e.target.value }; setData('educations', n); }} placeholder="Jurusan / Prodi" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                                    <div className="sm:col-span-3 flex gap-1.5">
                                                        <input type="text" value={edu.period ?? ''} onChange={(e) => { const n = [...data.educations]; n[idx] = { ...n[idx], period: e.target.value }; setData('educations', n); }} placeholder="Periode" className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" />
                                                        <button type="button" onClick={() => setData('educations', data.educations.filter((_, i) => i !== idx))} className="rounded-lg border border-rose-200 text-rose-600 px-2.5 text-xs cursor-pointer print:hidden">×</button>
                                                    </div>
                                                </div>
                                                <input type="text" value={edu.note ?? ''} onChange={(e) => { const n = [...data.educations]; n[idx] = { ...n[idx], note: e.target.value }; setData('educations', n); }} placeholder="Catatan / Akreditasi (mis. D3 Teknologi Komputer Terakreditasi Unggul)" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                            </div>
                                        );
                                    }}
                                />
                            )}
                        </TimelineSection>
                    </div>

                    {/* Skills */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-base font-extrabold tracking-wide text-slate-900 uppercase">Skills</h2>
                            <button type="button" onClick={() => setEditMode((m) => ({ ...m, skills: !m.skills }))} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer print:hidden">
                                {editMode.skills ? 'Selesai' : '✎ Edit'}
                            </button>
                        </div>
                        {editMode.skills && (
                            <div className="flex gap-2 print:hidden">
                                <div className="relative flex-1">
                                    <input
                                        type="text"
                                        value={skillInput}
                                        onFocus={() => setShowSkillDropdown(true)}
                                        onBlur={() => setTimeout(() => setShowSkillDropdown(false), 150)}
                                        onChange={(e) => { setSkillInput(e.target.value); setShowSkillDropdown(true); }}
                                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const c = skillInput.trim(); if (c && !data.skills.includes(c)) { setData('skills', [...data.skills, c]); setSkillInput(''); } } }}
                                        placeholder="Ketik skill atau bidang..."
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                    />
                                    {showSkillDropdown && filteredSkills.length > 0 && (
                                        <div className="absolute z-20 mt-1 w-full max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg py-1">
                                            {filteredSkills.map((skill) => (
                                                <button key={skill} type="button" onMouseDown={(e) => { e.preventDefault(); if (!data.skills.includes(skill)) setData('skills', [...data.skills, skill]); setSkillInput(''); setShowSkillDropdown(false); }} className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer">
                                                    {skill}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <button type="button" onClick={() => { const c = skillInput.trim(); if (c && !data.skills.includes(c)) { setData('skills', [...data.skills, c]); setSkillInput(''); } }} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                                    Tambah
                                </button>
                            </div>
                        )}
                        <div className="flex flex-wrap gap-2">
                            {data.skills.map((skill) => (
                                <span key={skill} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 px-3 py-1.5 text-xs font-medium">
                                    <span>{skill}</span>
                                    {editMode.skills && (
                                        <button type="button" onClick={() => setData('skills', data.skills.filter((s) => s !== skill))} className="text-slate-400 hover:text-rose-600 cursor-pointer">×</button>
                                    )}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Resume */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-base font-extrabold tracking-wide text-slate-900 uppercase">Resume</h2>
                            <button type="button" onClick={() => setEditMode((m) => ({ ...m, cv: !m.cv }))} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer print:hidden">
                                {editMode.cv ? 'Selesai' : '✎ Edit'}
                            </button>
                        </div>
                        {profile?.default_cv_name ? (
                            <p className="text-sm font-medium text-blue-600">📄 {profile.default_cv_name}</p>
                        ) : (
                            <p className="text-sm text-slate-400">Belum ada resume/CV terunggah.</p>
                        )}
                        {editMode.cv && (
                            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setData('cv', e.target.files?.[0] ?? null)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
                        )}
                    </section>

                    {/* Portofolio, Lampiran, dan Media Sosial */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                            <h2 className="text-base font-extrabold tracking-wide text-slate-900 uppercase">
                                Portofolio, Lampiran, dan Media Sosial
                            </h2>
                            <button type="button" onClick={() => setEditMode((m) => ({ ...m, links: !m.links }))} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer print:hidden">
                                {editMode.links ? 'Selesai' : '✎ Edit'}
                            </button>
                        </div>
                        {editMode.links ? (
                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Link Portofolio</label>
                                    <input type="url" value={data.portfolio_url} onChange={(e) => setData('portfolio_url', e.target.value)} placeholder="https://..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Link Media Sosial (GitHub / LinkedIn)</label>
                                    <input type="url" value={data.social_url} onChange={(e) => setData('social_url', e.target.value)} placeholder="https://github.com/..." className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2.5 text-sm">
                                <div className="flex flex-wrap items-center gap-4">
                                    <span className="w-40 font-semibold text-slate-800">Link Portofolio</span>
                                    {data.portfolio_url ? (
                                        <a href={data.portfolio_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline break-all">{data.portfolio_url}</a>
                                    ) : <span className="text-slate-400">-</span>}
                                </div>
                                <div className="flex flex-wrap items-center gap-4">
                                    <span className="w-40 font-semibold text-slate-800">Link Media Sosial</span>
                                    {data.social_url ? (
                                        <a href={data.social_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline break-all">{data.social_url}</a>
                                    ) : <span className="text-slate-400">-</span>}
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Penghargaan */}
                    <div ref={awardRef}>
                        <TimelineSection
                            title="Penghargaan"
                            actionLabel="Tambahkan Penghargaan"
                            onAdd={() => setData('awards', [...data.awards, { title: '', issuer: '', year: '' }])}
                            emptyText={data.awards.length === 0 ? 'Beritahu prestasimu dengan menambahkan daftar penghargaan.' : null}
                        >
                            {data.awards.length > 0 && (
                                <div className="space-y-2">
                                    {data.awards.map((award, idx) => (
                                        <div key={idx} className="grid sm:grid-cols-12 gap-2 rounded-xl border border-slate-200 p-3">
                                            <input type="text" value={award.title} onChange={(e) => { const n = [...data.awards]; n[idx] = { ...n[idx], title: e.target.value }; setData('awards', n); }} placeholder="Nama Penghargaan" className="sm:col-span-5 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                            <input type="text" value={award.issuer ?? ''} onChange={(e) => { const n = [...data.awards]; n[idx] = { ...n[idx], issuer: e.target.value }; setData('awards', n); }} placeholder="Penyelenggara" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                            <div className="sm:col-span-3 flex gap-1.5">
                                                <input type="text" value={award.year ?? ''} onChange={(e) => { const n = [...data.awards]; n[idx] = { ...n[idx], year: e.target.value }; setData('awards', n); }} placeholder="Tahun" className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" />
                                                <button type="button" onClick={() => setData('awards', data.awards.filter((_, i) => i !== idx))} className="rounded-lg border border-rose-200 text-rose-600 px-2.5 text-xs cursor-pointer print:hidden">×</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TimelineSection>
                    </div>

                    {/* Pengalaman Organisasi & Relawan */}
                    <TimelineSection
                        title="Pengalaman Organisasi & Relawan"
                        actionLabel="Tambahkan Pengalaman"
                        onAdd={() => setData('organizations', [...data.organizations, { name: '', role: '', period: '', description: '' }])}
                        emptyText={data.organizations.length === 0 ? 'Belum ada pengalaman organisasi atau relawan.' : null}
                    >
                        {data.organizations.length > 0 && (
                            <TimelineDot
                                items={data.organizations}
                                renderItem={(org, idx) => (
                                    <div className="space-y-2">
                                        <div className="grid sm:grid-cols-12 gap-2">
                                            <input type="text" value={org.name} onChange={(e) => { const n = [...data.organizations]; n[idx] = { ...n[idx], name: e.target.value }; setData('organizations', n); }} placeholder="Nama Organisasi / Kepanitiaan" className="sm:col-span-5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold" />
                                            <input type="text" value={org.role ?? ''} onChange={(e) => { const n = [...data.organizations]; n[idx] = { ...n[idx], role: e.target.value }; setData('organizations', n); }} placeholder="Jabatan" className="sm:col-span-3 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                            <div className="sm:col-span-4 flex gap-1.5">
                                                <input type="text" value={org.period ?? ''} onChange={(e) => { const n = [...data.organizations]; n[idx] = { ...n[idx], period: e.target.value }; setData('organizations', n); }} placeholder="Periode" className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" />
                                                <button type="button" onClick={() => setData('organizations', data.organizations.filter((_, i) => i !== idx))} className="rounded-lg border border-rose-200 text-rose-600 px-2.5 text-xs cursor-pointer print:hidden">×</button>
                                            </div>
                                        </div>
                                        <input type="text" value={org.description ?? ''} onChange={(e) => { const n = [...data.organizations]; n[idx] = { ...n[idx], description: e.target.value }; setData('organizations', n); }} placeholder="Deskripsi peran / kegiatan" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                    </div>
                                )}
                            />
                        )}
                    </TimelineSection>

                    {/* Sertifikat */}
                    <TimelineSection
                        title="Sertifikat"
                        actionLabel="Tambahkan Sertifikat"
                        onAdd={() => setData('certifications', [...data.certifications, { name: '', issuer: '', year: '' }])}
                        emptyText={data.certifications.length === 0 ? 'Belum ada sertifikat.' : null}
                    >
                        {data.certifications.length > 0 && (
                            <div className="space-y-2">
                                {data.certifications.map((cert, idx) => (
                                    <div key={idx} className="grid sm:grid-cols-12 gap-2 rounded-xl border border-slate-200 p-3">
                                        <input type="text" value={cert.name} onChange={(e) => { const n = [...data.certifications]; n[idx] = { ...n[idx], name: e.target.value }; setData('certifications', n); }} placeholder="Nama Sertifikat" className="sm:col-span-5 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                        <input type="text" value={cert.issuer ?? ''} onChange={(e) => { const n = [...data.certifications]; n[idx] = { ...n[idx], issuer: e.target.value }; setData('certifications', n); }} placeholder="Penerbit" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                                        <div className="sm:col-span-3 flex gap-1.5">
                                            <input type="text" value={cert.year ?? ''} onChange={(e) => { const n = [...data.certifications]; n[idx] = { ...n[idx], year: e.target.value }; setData('certifications', n); }} placeholder="Tahun" className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs" />
                                            <button type="button" onClick={() => setData('certifications', data.certifications.filter((_, i) => i !== idx))} className="rounded-lg border border-rose-200 text-rose-600 px-2.5 text-xs cursor-pointer print:hidden">×</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </TimelineSection>

                    <div className="sticky bottom-4 z-20 flex justify-end print:hidden">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-blue-600 text-white px-7 py-3 text-sm font-semibold shadow-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Semua Profil'}
                        </button>
                    </div>
                </form>
            </JobOraLayout>
        </>
    );
}