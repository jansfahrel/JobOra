import { Head, router, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import JobOraLayout from '@/Layouts/JobOraLayout';
import { SKILL_SUGGESTIONS, UNIVERSITY_SUGGESTIONS } from '@/Data/joboraCatalog';

export default function Edit({ profile }) {
    const [skillInput, setSkillInput] = useState('');
    const [showSkillDropdown, setShowSkillDropdown] = useState(false);
    const [activeEduIndex, setActiveEduIndex] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(profile?.avatar_url ?? null);
    const [avatarBroken, setAvatarBroken] = useState(false);
    const blobUrlRef = useRef(null);

    const { data, setData, post, processing, errors } = useForm({
        name: profile?.name ?? '',
        phone: profile?.phone ?? '',
        headline: profile?.headline ?? '',
        location: profile?.location ?? '',
        avatar: null,
        cv: null,
        educations: profile?.educations ?? [],
        skills: profile?.skills ?? [],
        certifications: profile?.certifications ?? [],
    });

    useEffect(() => {
        if (blobUrlRef.current) {
            URL.revokeObjectURL(blobUrlRef.current);
            blobUrlRef.current = null;
        }
        setAvatarPreview(profile?.avatar_url ?? null);
        setAvatarBroken(false);
    }, [profile?.avatar_url]);

    useEffect(() => {
        return () => {
            if (blobUrlRef.current) {
                URL.revokeObjectURL(blobUrlRef.current);
                blobUrlRef.current = null;
            }
        };
    }, []);

    const filteredSkills = SKILL_SUGGESTIONS.filter(
        (s) =>
            !data.skills.includes(s) &&
            s.toLowerCase().includes(skillInput.trim().toLowerCase())
    ).slice(0, 12);

    const getUniversityMatches = (query) => {
        const q = (query ?? '').trim().toLowerCase();
        if (!q) return UNIVERSITY_SUGGESTIONS.slice(0, 10);
        return UNIVERSITY_SUGGESTIONS.filter((u) => u.toLowerCase().includes(q)).slice(0, 12);
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0] ?? null;
        setData('avatar', file);

        if (blobUrlRef.current) {
            URL.revokeObjectURL(blobUrlRef.current);
            blobUrlRef.current = null;
        }

        if (file) {
            const nextUrl = URL.createObjectURL(file);
            blobUrlRef.current = nextUrl;
            setAvatarPreview(nextUrl);
            setAvatarBroken(false);
        } else {
            setAvatarPreview(profile?.avatar_url ?? null);
            setAvatarBroken(false);
        }
    };

    const addEducation = () => {
        setData('educations', [...data.educations, { school: '', degree: '', year: '' }]);
    };

    const updateEducation = (idx, field, value) => {
        const next = [...data.educations];
        next[idx] = { ...next[idx], [field]: value };
        setData('educations', next);
    };

    const removeEducation = (idx) => {
        setData('educations', data.educations.filter((_, i) => i !== idx));
        if (activeEduIndex === idx) setActiveEduIndex(null);
    };

    const addSkill = (value) => {
        const clean = (value ?? skillInput).trim();
        if (!clean || data.skills.includes(clean)) return;
        setData('skills', [...data.skills, clean]);
        setSkillInput('');
        setShowSkillDropdown(false);
    };

    const removeSkill = (skill) => {
        setData('skills', data.skills.filter((s) => s !== skill));
    };

    const addCertification = () => {
        setData('certifications', [...data.certifications, { name: '', issuer: '', year: '' }]);
    };

    const updateCertification = (idx, field, value) => {
        const next = [...data.certifications];
        next[idx] = { ...next[idx], [field]: value };
        setData('certifications', next);
    };

    const removeCertification = (idx) => {
        setData('certifications', data.certifications.filter((_, i) => i !== idx));
    };

    const submit = (e) => {
        e.preventDefault();
        post('/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setData('avatar', null);
                setData('cv', null);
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
            <Head title="Profil — JobOra" />
            <JobOraLayout
                title="Profil & Kualifikasi"
                subtitle="Kelola foto profil, pendidikan, skill, sertifikat, dan CV bawaan."
            >
                <div id="edit-data" className="max-w-3xl space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {avatarPreview && !avatarBroken ? (
                                    <img
                                        src={avatarPreview}
                                        alt={data.name}
                                        referrerPolicy="no-referrer"
                                        onError={() => setAvatarBroken(true)}
                                        className="w-20 h-20 rounded-full object-cover ring-2 ring-slate-200"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-full bg-slate-900 text-white text-xl font-bold flex items-center justify-center ring-2 ring-slate-200">
                                        {initials}
                                    </div>
                                )}
                                <div className="space-y-1.5">
                                    <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                                        {profile?.role === 'employer' ? 'Employer' : 'Seeker'} • {profile?.email}
                                    </span>
                                    <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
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
                            </div>

                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                Keluar
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    />
                                    {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor HP / WhatsApp</label>
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Headline / Ringkasan</label>
                                    <input
                                        type="text"
                                        value={data.headline}
                                        onChange={(e) => setData('headline', e.target.value)}
                                        placeholder="Contoh: Full-Stack Developer • Laravel & IoT"
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Lokasi</label>
                                    <input
                                        type="text"
                                        value={data.location}
                                        onChange={(e) => setData('location', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2">
                                <label className="block text-xs font-semibold text-slate-700">
                                    CV Bawaan (PDF, DOC, DOCX maks. 5MB)
                                </label>
                                {profile?.default_cv_name && (
                                    <p className="text-xs text-blue-700 font-medium">CV aktif: {profile.default_cv_name}</p>
                                )}
                                <input
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={(e) => setData('cv', e.target.files?.[0] ?? null)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                                />
                                {errors.cv && <p className="text-xs text-rose-600">{errors.cv}</p>}
                            </div>

                            <div className="space-y-3 pt-2 border-t border-slate-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-bold text-slate-900">Pendidikan</h2>
                                    <button
                                        type="button"
                                        onClick={addEducation}
                                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        + Tambah Pendidikan
                                    </button>
                                </div>
                                {data.educations.map((edu, idx) => {
                                    const matches = getUniversityMatches(edu.school);
                                    const isOpen = activeEduIndex === idx && matches.length > 0;

                                    return (
                                        <div key={idx} className="grid sm:grid-cols-12 gap-2 rounded-xl border border-slate-200 p-3">
                                            <div className="sm:col-span-5 relative">
                                                <input
                                                    type="text"
                                                    value={edu.school}
                                                    onFocus={() => setActiveEduIndex(idx)}
                                                    onBlur={() => setTimeout(() => setActiveEduIndex(null), 150)}
                                                    onChange={(e) => {
                                                        updateEducation(idx, 'school', e.target.value);
                                                        setActiveEduIndex(idx);
                                                    }}
                                                    placeholder="Sekolah / Universitas"
                                                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                                                />
                                                {isOpen && (
                                                    <div className="absolute z-20 mt-1 w-full max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg py-1">
                                                        {matches.map((uni) => (
                                                            <button
                                                                key={uni}
                                                                type="button"
                                                                onMouseDown={(e) => {
                                                                    e.preventDefault();
                                                                    updateEducation(idx, 'school', uni);
                                                                    setActiveEduIndex(null);
                                                                }}
                                                                className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                                                            >
                                                                {uni}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            <input
                                                type="text"
                                                value={edu.degree ?? ''}
                                                onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                                                placeholder="Jenjang / Jurusan"
                                                className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                                            />
                                            <div className="sm:col-span-3 flex gap-1.5">
                                                <input
                                                    type="text"
                                                    value={edu.year ?? ''}
                                                    onChange={(e) => updateEducation(idx, 'year', e.target.value)}
                                                    placeholder="Tahun"
                                                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeEducation(idx)}
                                                    className="rounded-lg border border-rose-200 text-rose-600 px-2.5 text-xs hover:bg-rose-50 cursor-pointer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="space-y-3 pt-2 border-t border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900">Skill & Bidang Keahlian</h2>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            value={skillInput}
                                            onFocus={() => setShowSkillDropdown(true)}
                                            onBlur={() => setTimeout(() => setShowSkillDropdown(false), 150)}
                                            onChange={(e) => {
                                                setSkillInput(e.target.value);
                                                setShowSkillDropdown(true);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    addSkill(skillInput);
                                                }
                                            }}
                                            placeholder="Ketik skill atau bidang (mis. IT Support, Akuntansi, Laravel)..."
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                                        />
                                        {showSkillDropdown && filteredSkills.length > 0 && (
                                            <div className="absolute z-20 mt-1 w-full max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg py-1">
                                                {filteredSkills.map((skill) => (
                                                    <button
                                                        key={skill}
                                                        type="button"
                                                        onMouseDown={(e) => {
                                                            e.preventDefault();
                                                            addSkill(skill);
                                                        }}
                                                        className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                                                    >
                                                        {skill}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => addSkill(skillInput)}
                                        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Tambah
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {data.skills.map((skill) => (
                                        <span key={skill} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-slate-800 px-3 py-1 text-xs font-medium">
                                            <span>{skill}</span>
                                            <button type="button" onClick={() => removeSkill(skill)} className="text-slate-500 hover:text-rose-600 cursor-pointer">×</button>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3 pt-2 border-t border-slate-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-bold text-slate-900">Sertifikat</h2>
                                    <button
                                        type="button"
                                        onClick={addCertification}
                                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        + Tambah Sertifikat
                                    </button>
                                </div>
                                {data.certifications.map((cert, idx) => (
                                    <div key={idx} className="grid sm:grid-cols-12 gap-2 rounded-xl border border-slate-200 p-3">
                                        <input
                                            type="text"
                                            value={cert.name}
                                            onChange={(e) => updateCertification(idx, 'name', e.target.value)}
                                            placeholder="Nama Sertifikat"
                                            className="sm:col-span-5 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                                        />
                                        <input
                                            type="text"
                                            value={cert.issuer ?? ''}
                                            onChange={(e) => updateCertification(idx, 'issuer', e.target.value)}
                                            placeholder="Penerbit"
                                            className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                                        />
                                        <div className="sm:col-span-3 flex gap-1.5">
                                            <input
                                                type="text"
                                                value={cert.year ?? ''}
                                                onChange={(e) => updateCertification(idx, 'year', e.target.value)}
                                                placeholder="Tahun"
                                                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeCertification(idx)}
                                                className="rounded-lg border border-rose-200 text-rose-600 px-2.5 text-xs hover:bg-rose-50 cursor-pointer"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-blue-600 text-white px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Profil'}
                            </button>
                        </form>
                    </div>
                </div>
            </JobOraLayout>
        </>
    );
}