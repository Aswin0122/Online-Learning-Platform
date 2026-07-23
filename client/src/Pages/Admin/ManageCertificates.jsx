import React, { useState, useEffect } from 'react';
import { HiOutlineAcademicCap, HiOutlineDownload, HiOutlineEye, HiOutlineSearch } from 'react-icons/hi';
import { useTranslation } from '../../context/LanguageContext';
import { PLATFORM_NAME } from '../../config';

const ManageCertificates = () => {
    const { t } = useTranslation();
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            const res = await fetch('/api/certificate/all');
            const data = await res.json();
            if (res.ok) {
                setCertificates(data);
            } else {
                console.error('Failed to fetch certificates:', data.message);
            }
        } catch (error) {
            console.error('Error fetching certificates:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleIssue = async (enrollmentId) => {
        if (!window.confirm('Are you sure you want to issue this certificate?')) return;
        try {
            const res = await fetch(`/api/certificate/issue/${enrollmentId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            if (res.ok) {
                alert('Certificate issued successfully!');
                fetchCertificates();
            } else {
                const data = await res.json();
                alert(data.message || 'Failed to issue certificate');
            }
        } catch (error) {
            alert('Error issuing certificate');
        }
    };

    const filteredCertificates = certificates.filter(cert => 
        cert.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cert.studentEmail.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="p-8 text-center text-slate-500 font-medium animate-pulse">
            {t('loading_certificates')}
        </div>
    );

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-text-main tracking-tight">{t('issued_certificates')}</h2>
                    <p className="text-slate-500 text-sm">{t('issued_certificates_desc')}</p>
                </div>
                <div className="relative w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder={t('search_certificates_placeholder')} 
                        className="w-full md:w-80 pl-10 pr-4 py-2.5 bg-card-bg border border-border-main rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-sm transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 text-xl" />
                </div>
            </div>

            <div className="bg-card-bg rounded-2xl shadow-sm border border-border-main overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-bg-main border-b border-border-main">
                                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('student')}</th>
                                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('course')}</th>
                                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('completion_date')}</th>
                                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('status')}</th>
                                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500 text-right">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredCertificates.length > 0 ? (
                                filteredCertificates.map((cert) => (
                                    <tr key={cert.enrollmentId} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-slate-700">{cert.studentName}</span>
                                                <span className="text-xs text-slate-400">{cert.studentEmail}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-slate-600">{cert.courseTitle}</span>
                                                <span className="text-xs text-slate-400 italic">By {cert.instructorName}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm">
                                            {new Date(cert.completedAt).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </td>
                                        <td className="px-6 py-4">
                                            {cert.isIssued ? (
                                                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase">{t('issued')}</span>
                                            ) : (
                                                <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-[10px] font-black uppercase">{t('pending')}</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                {!cert.isIssued && (
                                                    <button 
                                                        onClick={() => handleIssue(cert.enrollmentId)}
                                                        className="px-3 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase rounded-lg hover:bg-blue-700 transition-all shadow-sm"
                                                    >
                                                        {t('issue')}
                                                    </button>
                                                )}
                                                <a 
                                                    href={`/student/certificates/${cert.courseId}?userId=${cert.userId}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="p-2 bg-teal-50 text-teal-600 hover:bg-teal-600 hover:text-white rounded-lg transition-all"
                                                    title={t('view_certificate')}
                                                >
                                                    <HiOutlineEye size={18} />
                                                </a>
                                                <button 
                                                    onClick={() => window.print()}
                                                    className="p-2 bg-slate-50 text-slate-600 hover:bg-slate-600 hover:text-white rounded-lg transition-all"
                                                    title={t('print_download')}
                                                >
                                                    <HiOutlineDownload size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-medium italic">
                                        No certificates found match your search criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-8 bg-linear-to-br from-teal-500 to-teal-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                            <HiOutlineAcademicCap className="text-2xl" />
                        </div>
                        <h3 className="text-xl font-bold">Certification Stats</h3>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                            <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1">Total Issued</p>
                            <p className="text-2xl font-black">{certificates.length}</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                            <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1">This Month</p>
                            <p className="text-2xl font-black">
                                {certificates.filter(c => new Date(c.completedAt).getMonth() === new Date().getMonth()).length}
                            </p>
                        </div>
                    </div>
                </div>
                {/* Decorative element */}
                <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
            </div>
        </div>
    );
};

export default ManageCertificates;
