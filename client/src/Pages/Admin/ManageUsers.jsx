import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/LanguageContext';

export default function ManageUsers() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserType, setNewUserType] = useState('instructor'); // 'instructor' or 'student'
  const [newUser, setNewUser] = useState({
    username: '',
    emailPrefix: '',
    email: '', // for students
    password: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/user/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(data);
      } else {
        console.error('Failed to fetch users:', data.message);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const email = newUserType === 'instructor' 
        ? `${newUser.emailPrefix}@learnify.com` 
        : newUser.email;
        
      const endpoint = newUserType === 'instructor' 
        ? '/api/auth/create-instructor' 
        : '/api/auth/create-student';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          username: newUser.username,
          email,
          password: newUser.password
        })
      });

      const data = await res.json();
      if (res.ok) {
        alert(t('user_created_successfully'));
        setShowAddModal(false);
        setNewUser({ username: '', emailPrefix: '', email: '', password: '' });
        fetchUsers();
      } else {
        alert(data.message || t('failed_to_create_user'));
      }
    } catch (error) {
      alert(`Error creating ${newUserType}: ` + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fetchUserDetails = async (userId) => {
    setFetchingDetails(true);
    setSelectedUser(userId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/user/get-details/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUserDetails(data);
      } else {
        console.error('Failed to fetch details:', data.message);
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setFetchingDetails(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/user/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        alert('User deleted successfully');
        fetchUsers();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete user');
      }
    } catch (error) {
      alert('Error deleting user: ' + error.message);
    }
  };

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">{t('loading_users')}</div>;

  return (
    <>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t('manage_users')}</h2>
            <p className="text-slate-500 text-sm">{t('manage_users_desc')}</p>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <button 
              onClick={() => setShowAddModal(true)}
              className="w-full md:w-auto bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <span className="text-xl">+</span> {t('add_new_user')}
            </button>
            <div className="relative w-full md:w-auto">
              <input 
                type="text" 
                placeholder={t('search_users')}
                className="w-full md:w-64 pl-10 pr-4 py-2.5 bg-card-bg border border-border-main rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-xs transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <span className="absolute left-3 top-3 text-slate-400 text-sm">🔍</span>
            </div>
          </div>
        </div>

        <div className="bg-card-bg rounded-2xl shadow-sm border border-border-main overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-main border-b border-border-main">
                  <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('username')}</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('email')}</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('role')}</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('joined')}</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500 text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr 
                      key={user._id} 
                      className="hover:bg-bg-main transition-colors group cursor-pointer"
                      onClick={() => fetchUserDetails(user._id)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-linear-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-700">{user.username}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold tracking-wide uppercase
                          ${user.role === 'admin' ? 'bg-purple-50 text-purple-600' : 
                            user.role === 'instructor' ? 'bg-blue-50 text-blue-600' : 
                            'bg-emerald-50 text-emerald-600'}`}>
                          {t(user.role)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right">
                        {user.role !== 'admin' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteUser(user._id); }}
                            className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-10 text-center text-slate-400 font-medium italic">{t('no_users_found')}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-card-bg rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="relative h-32 bg-linear-to-br from-teal-500 to-teal-700 p-6">
              <button 
                onClick={() => { setSelectedUser(null); setUserDetails(null); }}
                className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all"
              >
                ✕
              </button>
              {userDetails && (
                <div className="absolute -bottom-10 left-8 flex items-end gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white p-1 shadow-lg">
                    <div className="w-full h-full rounded-xl bg-teal-500 flex items-center justify-center text-white text-2xl font-black">
                      {userDetails.user.username.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="mb-2">
                    <h3 className="text-white font-black text-xl tracking-tight">{userDetails.user.username}</h3>
                    <p className="text-white/80 text-sm font-medium">{userDetails.user.email}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-14 p-8">
              {fetchingDetails ? (
                <div className="py-20 text-center text-slate-400 font-bold animate-pulse">Loading detailed progress...</div>
              ) : userDetails ? (
                <div className="space-y-6">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="bg-bg-main p-4 rounded-2xl border border-border-main">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">{t('status')}</p>
                        <p className="font-bold text-slate-700 capitalize">{t(userDetails.user.role)}</p>
                      </div>
                      <div className="bg-bg-main p-4 rounded-2xl border border-border-main">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">{t('member_since')}</p>
                        <p className="font-bold text-slate-700">{new Date(userDetails.user.createdAt).toLocaleDateString()}</p>
                      </div>
                   </div>

                   <div>
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4">{t('course_progress_certificates')}</h4>
                      <div className="space-y-3">
                        {userDetails.enrollments.length > 0 ? (
                          userDetails.enrollments.map((en) => {
                            const progress = en.courseId.content ? Math.round((en.completedLessons.length / en.courseId.content.length) * 100) : 0;
                            return (
                              <div key={en._id} className="bg-card-bg border border-border-main p-4 rounded-2xl hover:shadow-md transition-all text-text-main">
                                <div className="flex justify-between items-start mb-3">
                                  <div>
                                    <p className="font-bold text-slate-800">{en.courseId.title}</p>
                                    <p className="text-xs text-slate-400 font-medium">Instructor: {en.courseId.instructor}</p>
                                  </div>
                                  {en.status === 'completed' ? (
                                    <span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase">{t('completed')}</span>
                                  ) : (
                                    <span className="text-[10px] font-black text-teal-600 uppercase bg-teal-50 px-2 py-1 rounded-lg">{t('in_progress')}</span>
                                  )}
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-1">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-1000 ${en.status === 'completed' ? 'bg-emerald-500' : 'bg-teal-500'}`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                                <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                  <span>{progress}% {t('complete')}</span>
                                  {en.status === 'completed' && (
                                    <a 
                                      href={en.certificateUrl} 
                                      className="text-teal-600 hover:text-teal-700 underline shadow-xs"
                                      onClick={(e) => e.stopPropagation()}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      Download Certificate
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-400 text-sm font-medium border-2 border-dashed border-slate-200">
                            This student hasn't enrolled in any courses yet.
                          </div>
                        )}
                      </div>
                   </div>
                </div>
              ) : (
                <div className="py-20 text-center text-red-400 font-bold">Failed to load user details.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Instructor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-linear-to-br from-teal-500 to-teal-700">
              <h3 className="text-white font-bold text-lg">Add New {newUserType.charAt(0).toUpperCase() + newUserType.slice(1)}</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-white/80 hover:text-white p-2 rounded-full transition-all"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="p-8 space-y-5">
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setNewUserType('instructor')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${newUserType === 'instructor' ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Instructor
                </button>
                <button
                  type="button"
                  onClick={() => setNewUserType('student')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${newUserType === 'student' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Student
                </button>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Username</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. johndoe"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  value={newUser.username}
                  onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Email Address</label>
                {newUserType === 'instructor' ? (
                  <div className="flex">
                    <input 
                      type="text" 
                      required
                      placeholder="name"
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-l-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all border-r-0"
                      value={newUser.emailPrefix}
                      onChange={(e) => setNewUser({...newUser, emailPrefix: e.target.value})}
                    />
                    <div className="px-4 py-3 bg-slate-100 border border-slate-200 rounded-r-xl text-slate-500 font-medium flex items-center">
                      @learnify.com
                    </div>
                  </div>
                ) : (
                  <input 
                    type="email" 
                    required
                    placeholder="student@example.com"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  />
                )}
                {newUserType === 'instructor' && (
                  <p className="mt-2 text-[10px] text-slate-400 font-medium">All instructors must use the official @learnify.com domain.</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Initial Password</label>
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                />
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className={`w-full text-white font-bold py-3.5 rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group mt-2 ${newUserType === 'instructor' ? 'bg-teal-600 hover:bg-teal-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
              >
                {submitting ? 'Creating account...' : `Create ${newUserType.charAt(0).toUpperCase() + newUserType.slice(1)} Account`}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
