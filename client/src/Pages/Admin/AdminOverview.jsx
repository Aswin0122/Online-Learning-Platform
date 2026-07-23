import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/LanguageContext';

export default function AdminOverview() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.role !== 'admin') {
        navigate('/signin');
      } else {
        setUser(parsedUser);
        fetchData();
      }
    } else {
      navigate('/signin');
    }
  }, [navigate]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStatsData(data);
      }
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = statsData ? [
    { label: 'Total Students', value: statsData.students, icon: '👨‍🎓' },
    { label: 'Total Instructors', value: statsData.instructors, icon: '👨‍🏫' },
    { label: 'Total Courses', value: statsData.courses, icon: '📚' },
    { label: 'Total Users', value: statsData.totalUsers, icon: '👥' },
  ] : [];

  if (!user || loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-card-bg p-6 rounded-2xl shadow-sm border border-border-main flex items-center justify-between group hover:shadow-md transition-all duration-300">
            <div>
              <p className="text-3xl font-bold text-text-main">{stat.value}</p>
              <p className="text-text-main/60 text-sm font-medium">{t(stat.label.toLowerCase().replace(/\s+/g, '_'))}</p>
            </div>
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>
      
      {/* Activity Section Placeholder */}
      <div className="bg-bg-main p-8 rounded-2xl border border-dashed border-border-main text-center">
        <p className="text-text-main/50 font-medium italic">{t('welcome_back')}. {t('platform_overview_desc') || "Select an option from the sidebar to manage users and courses."}</p>
      </div>
    </div>
  );
}
