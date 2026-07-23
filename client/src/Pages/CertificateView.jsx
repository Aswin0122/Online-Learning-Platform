import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Certificate from '../Components/Certificate';
import { HiArrowLeft, HiArrowDownTray, HiPrinter } from 'react-icons/hi2';
import { PLATFORM_NAME } from '../config';

const CertificateView = () => {
    const { courseId } = useParams();
    const [certData, setCertData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCertData = async () => {
            try {
                const userData = localStorage.getItem('user');
                if (!userData) {
                    setError('You must be logged in to view certificates');
                    setLoading(false);
                    return;
                }
                const user = JSON.parse(userData);
                const userId = user._id || user.id;

                const res = await fetch(`/api/certificate/data?userId=${userId}&courseId=${courseId}`);
                const data = await res.json();
                if (res.ok) {
                    setCertData(data);
                } else {
                    setError(data.message || 'Failed to fetch certificate data');
                }
            } catch (err) {
                setError('Error connecting to the server');
            } finally {
                setLoading(false);
            }
        };

        fetchCertData();
    }, [courseId]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
            <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md">
                <div className="text-red-500 text-5xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Oops!</h2>
                <p className="text-slate-600 mb-6">{error}</p>
                <Link to="/student/dashboard" className="inline-block bg-teal-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-teal-700 transition-all">
                    Return to Dashboard
                </Link>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-100 py-12 px-4 print:bg-white print:p-0">
            <div className="max-w-5xl mx-auto">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 print:hidden">
                    <Link 
                        to="/student/dashboard" 
                        className="flex items-center gap-2 text-slate-500 hover:text-teal-600 font-medium transition-colors"
                    >
                        <HiArrowLeft /> Back to Dashboard
                    </Link>
                    
                    <div className="flex gap-3">
                        <button 
                            onClick={handlePrint}
                            className="bg-white text-slate-700 px-5 py-2.5 rounded-xl font-bold shadow-sm hover:shadow-md transition-all border border-slate-200 flex items-center gap-2"
                        >
                            <HiPrinter className="text-xl" /> Print
                        </button>
                        <button 
                            onClick={handlePrint}
                            className="bg-teal-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-teal-200/50 shadow-lg hover:bg-teal-700 transition-all flex items-center gap-2"
                        >
                            <HiArrowDownTray className="text-xl" /> Save as PDF
                        </button>
                    </div>
                </div>

                <div className="bg-white p-4 md:p-12 rounded-3xl shadow-2xl relative print:shadow-none print:p-0">
                    <Certificate 
                        studentName={certData.studentName}
                        courseTitle={certData.courseTitle}
                        completionDate={certData.completedAt}
                        instructorName={certData.instructorName}
                        certificateId={certData.certificateId}
                        isIssued={certData.isIssued}
                    />
                </div>

                <div className="mt-12 text-center text-slate-400 text-sm print:hidden">
                    <p>This certificate is an official document from {PLATFORM_NAME} platform.</p>
                </div>
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    body { background: white !important; margin: 0; padding: 0; }
                    .print\\:hidden { display: none !important; }
                    .print\\:p-0 { padding: 0 !important; }
                    .print\\:shadow-none { shadow: none !important; }
                    .certificate-container { border: 10px solid #0f172a !important; height: 95vh !important; }
                }
            `}} />
        </div>
    );
};

export default CertificateView;
