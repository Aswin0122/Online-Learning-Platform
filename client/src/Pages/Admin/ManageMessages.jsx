import React, { useState, useEffect } from 'react';
import * as HiIcons from 'react-icons/hi2';
import { useTranslation } from '../../context/LanguageContext';

export default function ManageMessages() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/contact', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewMessage = (msg) => {
    setSelectedMessage(msg);
    setShowModal(true);
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/contact/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status: newStatus })
      });
      fetchMessages();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('confirm_delete_message'))) {
      try {
        const token = localStorage.getItem('token');
        await fetch(`/api/contact/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchMessages();
      } catch (error) {
        console.error('Error deleting message:', error);
      }
    }
  };

  if (loading) return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t('contact_messages')}</h2>
          <p className="text-slate-500 text-sm">{t('contact_messages_desc')}</p>
        </div>
        <span className="px-4 py-1.5 bg-teal-50 text-teal-600 rounded-xl text-xs font-bold ring-1 ring-teal-100">{messages.length} {t('messages')}</span>
      </div>
      
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('sender')}</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('subject')}</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500">{t('status')}</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-bold text-slate-500 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {messages.length > 0 ? (
                messages.map((msg) => (
                  <tr key={msg._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{msg.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{msg.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-600 text-sm font-medium line-clamp-1 max-w-xs">{msg.subject}</p>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={msg.status || 'Pending'}
                        onChange={(e) => handleStatusChange(msg._id, e.target.value)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase cursor-pointer border-0 ring-1 focus:ring-2 transition-all
                          ${msg.status === 'Pending' ? 'bg-amber-50 text-amber-600 ring-amber-100' :
                            msg.status === 'Reviewed' ? 'bg-blue-50 text-blue-600 ring-blue-100' :
                            'bg-emerald-50 text-emerald-600 ring-emerald-100'}`}
                      >
                        <option value="Pending">{t('pending')}</option>
                        <option value="Reviewed">{t('reviewed')}</option>
                        <option value="Resolved">{t('resolved')}</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewMessage(msg)}
                          className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95"
                        >
                          {t('view')}
                        </button>
                        <button
                          onClick={() => handleDelete(msg._id)}
                          className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white w-9 h-9 flex items-center justify-center rounded-xl text-sm transition-all shadow-xs active:scale-95"
                        >
                          <HiIcons.HiTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-40">
                      <HiIcons.HiInbox className="text-5xl" />
                      <p className="text-slate-400 font-bold italic">{t('no_messages_found')}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Message Modal */}
      {showModal && selectedMessage && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-card-bg rounded-[32px] shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-linear-to-br from-teal-500 to-teal-700 p-8 text-white relative">
              <button 
                onClick={() => setShowModal(false)} 
                className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all"
              >
                <HiIcons.HiX className="text-xl" />
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl font-black shadow-lg">
                  {selectedMessage.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tight">{selectedMessage.name}</h3>
                  <p className="text-teal-50/80 text-sm font-medium">{selectedMessage.email}</p>
                </div>
              </div>
            </div>
            
            <div className="p-8 space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">{t('subject_content')}</label>
                <p className="text-lg font-bold text-text-main leading-tight">{selectedMessage.subject}</p>
              </div>
              
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">{t('message_body')}</label>
                <div className="bg-bg-main p-5 rounded-2xl border border-border-main max-h-[200px] overflow-y-auto">
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{selectedMessage.message}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-6 border-t border-border-main">
                <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-1">{t('date_received')}</label>
                    <span className="text-xs font-bold text-slate-500">
                    {new Date(selectedMessage.createdAt).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                    </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      handleDelete(selectedMessage._id);
                      setShowModal(false);
                    }}
                    className="px-6 py-2.5 bg-red-50 text-red-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-95"
                  >
                    {t('delete_permanent')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
