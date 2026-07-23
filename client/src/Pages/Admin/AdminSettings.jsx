import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { signinSuccess } from '../../redux/user/userSlice';
import { motion, AnimatePresence } from 'framer-motion';
import * as HiIcons from 'react-icons/hi2';
import settingsMenu from '../../Data/settings_menu.json';
import { useTranslation } from '../../context/LanguageContext';
import axios from 'axios';

export default function AdminSettings() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState('profile');
  const [showMobileMenu, setShowMobileMenu] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const { lang, t, changeLanguage } = useTranslation();
  
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({ username: '', email: '', avatar: '' });
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(true);

  const [settings, setSettings] = useState({
    notifications: { email: true, push: false, sms: false, marketing: true },
    appearance: { theme: 'light', primaryColor: 'teal', density: 'comfortable' },
    language: { lang: 'en', timezone: 'UTC+5:30', dateFormat: 'DD/MM/YYYY' },
    email: { host: 'smtp.learnify.com', port: '587', user: 'admin@learnify.com', password: '', encryption: 'TLS' },
    system: { siteName: 'Learnify Platform', maintenance: false, allowRegistration: true }
  });

  const [logs] = useState([
    { id: 1, action: 'User Login', user: 'admin_jane', ip: '192.168.1.1', time: '2 mins ago' },
    { id: 2, action: 'Course Created', user: 'admin_jane', ip: '192.168.1.1', time: '1 hour ago' },
    { id: 3, action: 'System Update', user: 'system', ip: 'internal', time: '5 hours ago' },
    { id: 4, action: 'Password Changed', user: 'john_doe', ip: '192.168.1.45', time: '1 day ago' },
  ]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setShowMobileMenu(true);
    };

    window.addEventListener('resize', handleResize);
    
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData) {
      setUser(userData);
      setFormData({
        username: userData.username,
        email: userData.email,
        avatar: userData.avatar || ''
      });
      if (userData.settings) {
        setSettings({
          ...settings,
          ...userData.settings,
          email: { ...settings.email, ...userData.settings.email }
        });
      }
    }
    setLoading(false);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const colorPalette = [
    '#f43f5e', '#ec4899', '#d946ef', '#a855f7', '#8b5cf6', '#6366f1', '#3b82f6', '#0ea5e9', '#06b6d4', '#14b8a6', '#10b981', '#22c55e', '#84cc16', '#eab308', '#f59e0b', '#f97316', '#ef4444', 
    '#dc2626', '#db2777', '#c026d3', '#9333ea', '#7c3aed', '#4f46e5', '#2563eb', '#0284c7', '#0891b2', '#0d9488', '#059669', '#16a34a', '#65a30d', '#ca8a04', '#d97706', '#ea580c', '#e11d48',
    '#be123c', '#9d174d', '#a21caf', '#7e22ce', '#6d28d9', '#4338ca', '#1d4ed8', '#0369a1', '#0e7490', '#0f766e', '#047857', '#15803d', '#4d7c0f', '#a16207', '#b45309', '#c2410c', '#b91c1c'
  ];

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    if (isMobile) setShowMobileMenu(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size exceeds 2MB limit!');
        return;
      }
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        const base64Image = reader.result;
        setFormData({ ...formData, avatar: base64Image });
        if (user) {
          dispatch(signinSuccess({ ...user, avatar: base64Image, profilePicture: base64Image }));
        }
      };
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/user/${user._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data));
        dispatch(signinSuccess(data));
        setUser(data);
        alert('Profile updated successfully!');
      } else {
        alert(data.message || 'Failed to update profile');
      }
    } catch (error) {
      alert('Error updating profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ userId: user._id, oldPassword: passwordData.oldPassword, newPassword: passwordData.newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        alert('Password changed successfully!');
        setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        alert(data.message || 'Failed to change password');
      }
    } catch (error) {
      alert('Error changing password');
    }
  };

  if (loading || !user) return <div className="p-8">Loading settings...</div>;

  const IconComponent = ({ name, className }) => {
    const Icon = HiIcons[name];
    return Icon ? <Icon className={className} /> : null;
  };

  const handleSettingsChange = async (section, field, value) => {
    const newSettings = { 
      ...settings, 
      [section]: { ...settings[section], [field]: value } 
    };
    setSettings(newSettings);

    // Persist to backend in real-time
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/user/${user._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ settings: newSettings }),
      });
      if (res.ok) {
        const updatedUser = await res.json();
        localStorage.setItem('user', JSON.stringify(updatedUser));
        dispatch(signinSuccess(updatedUser));
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };


  return (
    <div className="max-w-6xl mx-auto py-2 md:py-8 min-h-[600px]">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-12 items-start">
        {/* Settings Navigation - Visible on desktop always, or on mobile if showMobileMenu is true */}
        {(!isMobile || showMobileMenu) && (
          <aside className="w-full lg:w-72 flex-shrink-0 bg-card-bg rounded-3xl border border-border-main p-4 md:p-6 shadow-sm lg:sticky lg:top-8">
            <div className="mb-8">
              <h2 className="text-xl font-black text-text-main tracking-tight">Account Settings</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Configure your experience</p>
            </div>
            
            <div className="space-y-8">
              {settingsMenu.map((group, groupIdx) => (
                <div key={groupIdx} className="space-y-3">
                  <h3 className="text-[10px] uppercase font-black text-slate-400 tracking-widest px-2">
                    {group.group}
                  </h3>
                  <nav className="flex flex-col gap-1">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleTabSelect(item.id)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group relative
                          ${activeTab === item.id 
                            ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/20 font-bold' 
                            : 'text-text-main/60 hover:text-text-main hover:bg-bg-main'}`}
                      >
                        <IconComponent 
                          name={item.icon} 
                          className={`text-xl ${activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-800'}`} 
                        />
                        <span className="text-sm">{item.label}</span>
                        {activeTab === item.id && (
                          <motion.div layoutId="settingPill" className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white/50" />
                        )}
                      </button>
                    ))}
                  </nav>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Settings Content Area - Visible on desktop always, or on mobile if showMobileMenu is false */}
        {(!isMobile || !showMobileMenu) && (
          <main className="flex-1 w-full">
            {isMobile && (
              <button 
                onClick={() => setShowMobileMenu(true)}
                className="flex items-center gap-2 text-slate-500 font-bold text-sm mb-4 p-2 hover:text-teal-600 transition-colors"
              >
                <HiIcons.HiChevronLeft className="text-xl" />
                Back to Settings
              </button>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={isMobile ? { opacity: 0, x: 20 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={isMobile ? { opacity: 0, x: -20 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-card-bg rounded-3xl border border-border-main p-6 md:p-10 shadow-sm min-h-[500px]"
              >
                {activeTab === 'profile' && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-2xl font-black text-text-main">Profile Information</h3>
                      <p className="text-slate-400 font-medium text-sm mt-1">Update your personal details and avatar.</p>
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 items-center md:items-start p-6 bg-bg-main rounded-3xl border border-border-main">
                      <div className="relative group">
                        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl group-hover:border-teal-500 transition-all duration-300">
                          <img 
                            src={formData.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=0D9488&color=fff`} 
                            alt="Profile" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <label htmlFor="avatar-upload" className="absolute -bottom-1 -right-1 w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center border border-slate-100 hover:bg-teal-500 hover:text-white transition-all cursor-pointer">
                          <HiIcons.HiCamera className="text-lg" />
                          <input id="avatar-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                        </label>
                      </div>
                      <div className="text-center md:text-left space-y-1">
                        <h4 className="text-xl font-bold text-text-main">{user.username}</h4>
                        <p className="text-slate-500 text-sm">{user.email}</p>
                        <div className="flex justify-center md:justify-start gap-2 mt-3">
                           <span className="px-3 py-1 bg-white text-teal-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-slate-100 shadow-xs">
                              {user.role}
                           </span>
                        </div>
                      </div>
                    </div>

                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
                          <input type="text" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all font-bold text-slate-700" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                          <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all font-bold text-slate-700" />
                        </div>
                      </div>
                      <button type="submit" className="bg-teal-500 hover:bg-teal-600 text-white font-black py-4 px-12 rounded-2xl shadow-xl shadow-teal-500/20 transition-all active:scale-95">Save Profile</button>
                    </form>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-2xl font-black text-text-main">{t('security')}</h3>
                      <p className="text-slate-400 font-medium text-sm mt-1">Update your password to keep your account secure.</p>
                    </div>
                    <form onSubmit={handlePasswordChange} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                        <input type="password" value={passwordData.oldPassword} onChange={e => setPasswordData({ ...passwordData, oldPassword: e.target.value })} className="w-full bg-bg-main border border-border-main p-4 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all font-bold text-text-main" />
                      </div>
                      <div className="grid md:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                          <input type="password" value={passwordData.newPassword} onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all font-bold text-slate-700" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
                          <input type="password" value={passwordData.confirmPassword} onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all font-bold text-slate-700" />
                        </div>
                      </div>
                      <button type="submit" className="bg-slate-900 hover:bg-black text-white font-black py-4 px-12 rounded-2xl shadow-xl transition-all active:scale-95">Update Password</button>
                    </form>
                  </div>
                )}

                {activeTab === 'notifications' && (
                  <div className="space-y-8">
                    <h3 className="text-2xl font-black text-text-main">{t('notifications')}</h3>
                    <div className="grid gap-3">
                      {Object.entries(settings.notifications).map(([key, val]) => (
                        <label key={key} className="flex items-center justify-between p-6 rounded-3xl hover:bg-bg-main cursor-pointer transition-all border border-border-main group">
                          <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-2xl ${val ? 'bg-teal-50 text-teal-600' : 'bg-bg-main text-slate-400'}`}>
                              <HiIcons.HiBell className="text-xl" />
                            </div>
                            <div>
                              <p className="font-bold text-text-main capitalize">{key} Alerts</p>
                              <p className="text-xs text-slate-400 font-bold uppercase tracking-tight">Internal delivery</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleSettingsChange('notifications', key, !val)}
                            className={`w-14 h-7 rounded-full transition-all relative ${val ? 'bg-teal-500' : 'bg-slate-200'}`}
                          >
                            <div className={`absolute top-1.5 w-4 h-4 rounded-full bg-white transition-all shadow-md ${val ? 'right-1.5' : 'left-1.5'}`} />
                          </button>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'appearance' && (
                  <div className="space-y-12">
                    <div>
                      <h3 className="text-2xl font-black text-slate-800 mb-6">Site {t('appearance')}</h3>
                      
                      <div className="grid md:grid-cols-2 gap-8">
                        {/* Theme Selection */}
                        <div className="space-y-4">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Color Theme</label>
                          <div className="grid grid-cols-2 gap-4">
                            <button 
                              onClick={() => handleSettingsChange('appearance', 'theme', 'light')}
                              className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${settings.appearance.theme === 'light' ? 'border-teal-500 bg-teal-500/10' : 'border-border-main hover:border-primary'}`}
                            >
                              <div className="w-12 h-12 bg-white border border-slate-200 rounded-lg shadow-sm flex items-center justify-center text-amber-500">
                                <HiIcons.HiSun className="text-2xl" />
                              </div>
                              <span className="text-sm font-bold">Light Mode</span>
                            </button>
                            <button 
                              onClick={() => handleSettingsChange('appearance', 'theme', 'dark')}
                              className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${settings.appearance.theme === 'dark' ? 'border-teal-500 bg-teal-50' : 'border-slate-100 hover:border-slate-200'}`}
                            >
                              <div className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-lg shadow-sm flex items-center justify-center text-teal-400">
                                <HiIcons.HiMoon className="text-2xl" />
                              </div>
                              <span className="text-sm font-bold">Dark Mode</span>
                            </button>
                          </div>
                        </div>

                        {/* Density Selection */}
                        <div className="space-y-4">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Interface Density</label>
                          <div className="flex gap-2 p-2 bg-slate-50 rounded-2xl border border-slate-100">
                            {['Compact', 'Comfortable', 'Spacious'].map(mode => (
                              <button
                                key={mode}
                                onClick={() => handleSettingsChange('appearance', 'density', mode.toLowerCase())}
                                className={`flex-1 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all ${settings.appearance.density === mode.toLowerCase() ? 'bg-white shadow-sm text-teal-600' : 'text-slate-400 hover:text-slate-600'}`}
                              >
                                {mode}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Color Swatches */}
                    <div className="space-y-6">
                      <div className="flex justify-between items-end">
                        <div>
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Primary Accent Color</label>
                          <p className="text-sm text-slate-500 mt-1">Choose from our curated 50+ professional palettes</p>
                        </div>
                        <div className="px-3 py-1 bg-teal-500/10 rounded-full text-[10px] font-black text-teal-600 uppercase">{settings.appearance.primaryColor}</div>
                      </div>
                      
                      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
                        {colorPalette.map(color => (
                          <button
                            key={color}
                            onClick={() => handleSettingsChange('appearance', 'primaryColor', color)}
                            className="group relative flex flex-col items-center"
                          >
                            <div 
                              className={`w-10 h-10 rounded-xl transition-all duration-300 transform group-hover:scale-110 shadow-sm border-2 ${settings.appearance.primaryColor === color ? 'border-slate-900 ring-4 ring-teal-500/20 scale-110' : 'border-transparent'}`}
                              style={{ backgroundColor: color }}
                            />
                            {settings.appearance.primaryColor === color && (
                              <motion.div layoutId="colorCheck" className="absolute -top-1 -right-1 bg-slate-900 text-white rounded-full p-0.5 shadow-lg">
                                <HiIcons.HiCheck className="text-[10px]" />
                              </motion.div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'language' && (
                  <div className="space-y-8">
                    <h3 className="text-2xl font-black text-text-main">{t('language_region')}</h3>
                    <div className="grid gap-6">
                      {['lang', 'timezone', 'dateFormat'].map(f => (
                        <div key={f} className="space-y-2">
                           <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t(f === 'lang' ? 'select_language' : f.replace(/([A-Z])/g, '_$1').toLowerCase())}</label>
                           <select 
                             value={settings.language[f]} 
                             onChange={e => {
                               handleSettingsChange('language', f, e.target.value);
                               if (f === 'lang') changeLanguage(e.target.value);
                             }} 
                             className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none font-bold text-slate-700 focus:border-teal-500 transition-all appearance-none"
                           >
                              {f === 'lang' && (
                                <>
                                  <option value="en">English (US)</option>
                                  <option value="ta">Tamil (தமிழ்)</option>
                                  <option value="hi">Hindi (हिन्दी)</option>
                                  <option value="te">Telugu (తెలుగు)</option>
                                  <option value="ml">Malayalam (മലയാളം)</option>
                                  <option value="kn">Kannada (ಕನ್ನಡ)</option>
                                  <option value="bn">Bengali (বাংলা)</option>
                                  <option value="gu">Gujarati (ગુજરાતી)</option>
                                  <option value="mr">Marathi (मराठी)</option>
                                  <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
                                  <option value="es">Spanish (Español)</option>
                                  <option value="fr">French (Français)</option>
                                  <option value="de">German (Deutsch)</option>
                                  <option value="it">Italian (Italiano)</option>
                                  <option value="pt">Portuguese (Português)</option>
                                  <option value="ru">Russian (Русский)</option>
                                  <option value="zh">Chinese (中文)</option>
                                  <option value="ja">Japanese (日本語)</option>
                                  <option value="ar">Arabic (العربية)</option>
                                  <option value="ko">Korean (한국어)</option>
                                  <option value="tr">Turkish (Türkçe)</option>
                                  <option value="nl">Dutch (Nederlands)</option>
                                  <option value="el">Greek (Ελληνικά)</option>
                                  <option value="th">Thai (ไทย)</option>
                                  <option value="vi">Vietnamese (Tiếng Việt)</option>
                                </>
                              )}
                              {f === 'timezone' && <><option value="UTC+5:30">India (GMT+5:30)</option><option value="UTC+0">Universal (UTC)</option></>}
                              {f === 'dateFormat' && <><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option></>}
                           </select>
                        </div>
                      ))}
                    </div>
                  </div>
                )}


                {activeTab === 'system' && (
                  <div className="space-y-8">
                    <h3 className="text-2xl font-black text-slate-800">System Platform</h3>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Site Name</label>
                        <input type="text" value={settings.system.siteName} onChange={e => handleSettingsChange('system', 'siteName', e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-5 rounded-3xl text-3xl font-black focus:border-teal-500 outline-none transition-all" />
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        {['maintenance', 'allowRegistration'].map(f => (
                          <div key={f} className="p-6 rounded-3xl border border-slate-100 flex items-center justify-between group hover:bg-slate-50 transition-all">
                            <div>
                              <p className="font-bold text-slate-800 capitalize">{f.replace(/([A-Z])/g, ' $1')}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Security Parameter</p>
                            </div>
                            <button onClick={() => handleSettingsChange('system', f, !settings.system[f])} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${settings.system[f] ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                              {settings.system[f] ? 'Active' : 'Offline'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'logs' && (
                  <div className="space-y-8">
                    <div className="flex justify-between items-center">
                      <h3 className="text-2xl font-black text-slate-800">Audit Logs</h3>
                      <button className="text-teal-600 font-black text-xs uppercase tracking-widest hover:underline">Download Report</button>
                    </div>
                    <div className="bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-slate-200">
                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Admin</th>
                            <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {logs.map(log => (
                            <tr key={log.id} className="hover:bg-white transition-all group">
                              <td className="p-6 font-bold text-slate-700 text-sm">{log.action}</td>
                              <td className="p-6 text-xs font-bold text-slate-500 uppercase">{log.user}</td>
                              <td className="p-6 text-right font-black text-xs text-slate-300">{log.time}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'danger' && (
                  <div className="space-y-8">
                    <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl">
                      <h3 className="text-2xl font-black text-rose-800 flex items-center gap-3">
                        <HiIcons.HiExclamationTriangle /> {t('danger_zone')}
                      </h3>
                      <p className="text-rose-600/70 font-medium text-sm mt-1 italic">These actions will permanently delete or reset platform data.</p>
                    </div>
                    <div className="space-y-4">
                      <button className="w-full p-6 bg-white border border-slate-200 rounded-3xl flex items-center justify-between group hover:border-rose-500 transition-all">
                        <div className="text-left">
                          <p className="font-bold text-slate-800 group-hover:text-rose-600 transition-colors">Clear Cache</p>
                          <p className="text-xs text-slate-400 font-medium">Remove all temporary storage.</p>
                        </div>
                        <HiIcons.HiChevronRight className="text-slate-300 group-hover:text-rose-500" />
                      </button>
                      <button className="w-full p-6 bg-rose-600 rounded-3xl flex items-center justify-between text-white shadow-xl shadow-rose-900/20 hover:bg-rose-700 transition-all">
                        <div className="text-left">
                          <p className="font-black">Factory Reset</p>
                          <p className="text-xs text-rose-100/60 font-medium font-bold">Wipe all system settings.</p>
                        </div>
                        <HiIcons.HiShieldExclamation className="text-2xl" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        )}
      </div>
    </div>
  );
}
