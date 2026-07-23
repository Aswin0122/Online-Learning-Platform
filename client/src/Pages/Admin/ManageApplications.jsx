import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../context/LanguageContext';

export default function ManageApplications() {
  const { t } = useTranslation();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/instructor-application/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveApplication = async (applicationId) => {
    try {
      const res = await fetch(`/api/instructor-application/approve/${applicationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        alert(t('application_approved'));
        fetchApplications();
      } else {
        alert(t('error_approving_application'));
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleRejectApplication = async (applicationId) => {
    const reason = prompt(t('enter_rejection_reason'));
    if (!reason) return;

    try {
      const res = await fetch(`/api/instructor-application/reject/${applicationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });

      if (res.ok) {
        alert(t('application_rejected'));
        fetchApplications();
      } else {
        alert(t('error_rejecting_application'));
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">{t('loading_applications')}</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-text-main tracking-tight">{t('instructor_applications')}</h2>
      
      <div className="bg-card-bg rounded-2xl shadow-sm border border-border-main overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-main border-b border-border-main">
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('applicant')}</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('expertise')}</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('status')}</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {applications.length > 0 ? (
                applications.map((app) => (
                  <tr key={app._id} className="hover:bg-bg-main transition-colors group">
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      <div className="flex flex-col">
                        <span>{app.username}</span>
                        <span className="text-xs text-slate-400 font-normal uppercase tracking-wider">{app.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{app.expertise}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold tracking-wide uppercase
                        ${app.status === 'Pending' ? 'bg-yellow-50 text-yellow-600' :
                          app.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' :
                          'bg-red-50 text-red-600'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {app.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleApproveApplication(app._id)}
                            className="bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                          >
                            {t('approve')}
                          </button>
                          <button
                            onClick={() => handleRejectApplication(app._id)}
                            className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                          >
                            {t('reject')}
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => {
                          const details = `Bio: ${app.bio}\n\nExpertise: ${app.expertise}\n\nQualifications: ${app.qualifications}\n\nExperience: ${app.experience}`;
                          alert(details);
                        }}
                        className="bg-slate-50 text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                      >
                        {t('view_details')}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-medium italic">{t('no_applications_found')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
