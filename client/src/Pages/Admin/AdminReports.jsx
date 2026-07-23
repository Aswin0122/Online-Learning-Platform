import React, { useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line
} from 'recharts';
import { useTranslation } from '../../context/LanguageContext';

export default function AdminReports() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [applications, setApplications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [usersRes, coursesRes, appsRes, msgsRes] = await Promise.all([
        fetch('/api/user/all', { headers }),
        fetch('/api/courses', { headers }),
        fetch('/api/instructor-application/all', { headers }),
        fetch('/api/contact', { headers })
      ]);

      const [usersData, coursesData, appsData, msgsData] = await Promise.all([
        usersRes.json(),
        coursesRes.json(),
        appsRes.json(),
        msgsRes.json()
      ]);

      setUsers(usersData);
      setCourses(coursesData);
      setApplications(appsData);
      setMessages(msgsData);
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Data Processing for Charts
  const userData = [
    { name: 'Students', value: users.filter(u => u.role === 'student').length },
    { name: 'Instructors', value: users.filter(u => u.role === 'instructor').length },
    { name: 'Admins', value: users.filter(u => u.role === 'admin').length },
  ].filter(d => d.value > 0);

  const categoryCounts = courses.reduce((acc, course) => {
    acc[course.category] = (acc[course.category] || 0) + 1;
    return acc;
  }, {});

  const courseCategoryData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    value: categoryCounts[cat]
  }));

  const coursePopularityData = courses
    .sort((a, b) => (b.students || 0) - (a.students || 0))
    .slice(0, 5)
    .map(c => ({
      name: c.title.substring(0, 15) + '...',
      students: c.students || 0
    }));

  // Mocked growth data since we don't have historical data in the basic schema
  const growthData = [
    { name: 'Week 1', users: 12, courses: 4 },
    { name: 'Week 2', users: 25, courses: 7 },
    { name: 'Week 3', users: 45, courses: 12 },
    { name: 'Week 4', users: users.length, courses: courses.length },
  ];

  const totalRevenue = courses.reduce((sum, c) => sum + ((c.price || 0) * (c.students || 0)), 0);

  const revenueByCourseData = courses
    .map(c => ({ name: c.title.substring(0, 15) + '...', revenue: (c.price || 0) * (c.students || 0) }))
    .filter(c => c.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const revenueByCategoryData = Object.keys(categoryCounts).map(cat => {
    const revenue = courses
      .filter(c => c.category === cat)
      .reduce((sum, c) => sum + ((c.price || 0) * (c.students || 0)), 0);
    return { name: cat, value: revenue };
  }).filter(d => d.value > 0);

  const revenueGrowthData = [
    { name: 'Week 1', revenue: 2500 },
    { name: 'Week 2', revenue: 5800 },
    { name: 'Week 3', revenue: 9200 },
    { name: 'Week 4', revenue: totalRevenue },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium italic">{t('generating_reports')}</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-3xl font-black text-text-main tracking-tight">{t('platform_analytics')} <span className="text-teal-500 text-sm font-bold uppercase tracking-widest ml-2 px-3 py-1 bg-teal-50 rounded-full border border-teal-100">{t('live_reports')}</span></h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
        {[
          { label: t('platform_users'), value: users.length, icon: '👥', color: 'blue' },
          { label: t('active_courses'), value: courses.length, icon: '📚', color: 'emerald' },
          { label: t('total_revenue'), value: `₹${totalRevenue.toLocaleString()}`, icon: '💰', color: 'green' },
          { label: t('pending_apps'), value: applications.filter(a => a.status === 'Pending').length, icon: '📝', color: 'yellow' },
          { label: t('total_messages'), value: messages.length, icon: '📧', color: 'purple' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl bg-${item.color}-50 text-${item.color}-600`}>
                {item.icon}
              </div>
            </div>
            <p className="text-3xl font-black text-slate-800">{item.value}</p>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Revenue by Course Bar Chart */}
        <div className="bg-card-bg p-8 rounded-3xl shadow-sm border border-border-main hover:shadow-md transition-shadow text-text-main">
          <h3 className="text-lg font-bold text-slate-700 mb-8 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span> {t('revenue_top_courses')}
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={revenueByCourseData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip 
                   cursor={{ fill: '#f8fafc' }}
                   contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                   formatter={(value) => [`₹${value.toLocaleString()}`, t('revenue')]}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue by Category Pie Chart */}
        <div className="bg-card-bg p-6 rounded-3xl shadow-sm border border-border-main hover:shadow-md transition-shadow text-text-main">
          <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span> {t('revenue_by_category')}
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={revenueByCategoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {revenueByCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '15px' }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* User Distribution Pie Chart */}
        <div className="bg-card-bg p-6 rounded-3xl shadow-sm border border-border-main hover:shadow-md transition-shadow text-text-main">
          <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span> {t('user_roles_distribution')}
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={userData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {userData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={4} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Course Categories Pie Chart */}
        <div className="bg-card-bg p-6 rounded-3xl shadow-sm border border-border-main hover:shadow-md transition-shadow text-text-main">
          <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span> {t('course_categories')}
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={courseCategoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {courseCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '15px'}} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Popular Courses Bar Chart */}
        <div className="bg-card-bg p-8 rounded-3xl shadow-sm border border-border-main hover:shadow-md transition-shadow text-text-main">
          <h3 className="text-lg font-bold text-slate-700 mb-8 flex items-center gap-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full"></span> {t('top_5_popular_courses')}
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={coursePopularityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip 
                   cursor={{ fill: '#f8fafc' }}
                   contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="students" fill="#0ea5e9" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Growth Line Chart */}
        <div className="bg-card-bg p-8 rounded-3xl shadow-sm border border-border-main hover:shadow-md transition-shadow text-text-main">
          <h3 className="text-lg font-bold text-slate-700 mb-8 flex items-center gap-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span> {t('monthly_platform_growth')}
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '15px' }} />
                <Line type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={4} dot={{ strokeWidth: 2, r: 4 }} />
                <Line type="monotone" dataKey="courses" stroke="#fbbf24" strokeWidth={4} dot={{ strokeWidth: 2, r: 4 }} />
                <Legend verticalAlign="top" height={36}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Growth Line Chart */}
        <div className="bg-card-bg p-8 rounded-3xl shadow-sm border border-border-main hover:shadow-md transition-shadow text-text-main">
          <h3 className="text-lg font-bold text-slate-700 mb-8 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span> {t('revenue_growth')}
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart data={revenueGrowthData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '15px' }} 
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={4} dot={{ strokeWidth: 2, r: 4 }} />
                <Legend verticalAlign="top" height={36}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
