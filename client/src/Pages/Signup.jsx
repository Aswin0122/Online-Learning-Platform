import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OAuth from '../Components/OAuth';
import { useTranslation } from '../context/LanguageContext';
import { useDispatch } from 'react-redux';
import { clearError } from '../redux/user/userSlice';

export default function SignUp() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [registrationDisabled, setRegistrationDisabled] = useState(false);

  useEffect(() => {
    dispatch(clearError());
    const checkRegistration = async () => {
      try {
        const res = await fetch('/api/settings/system');
        if (res.ok) {
          const data = await res.json();
          if (data.allowRegistration === false) {
            setRegistrationDisabled(true);
            setError('Registration is currently disabled.');
          }
        }
      } catch (error) {
        console.error('Error checking registration status:', error);
      }
    };
    checkRegistration();
  }, [dispatch]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const { username = '', email = '', password = '' } = formData;
    
    if (!username.trim() && !email.trim() && !password) {
      setError('All fields are required. Please fill out username, email and password.');
      return;
    }

    if (!username.trim()) {
      setError('Username is required.');
      return;
    }
    
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username.trim())) {
      setError('Username can only contain letters, numbers, and underscores.');
      return;
    }

    if (!email.trim()) {
      setError('Email Address is required.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Invalid email format');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setError('Password must contain at least 1 special character.');
      return;
    }

    const isWeakSequence = (str) => {
      const s = str.toLowerCase();
      let seqI = 1;
      let seqD = 1;
      for (let i = 1; i < s.length; i++) {
        const diff = s.charCodeAt(i) - s.charCodeAt(i - 1);
        if (diff === 1) {
          seqI++;
          seqD = 1;
        } else if (diff === -1) {
          seqD++;
          seqI = 1;
        } else {
          seqI = 1;
          seqD = 1;
        }
        if (seqI >= 5 || seqD >= 5) return true;
      }
      return false;
    };

    if (isWeakSequence(password) || password.toLowerCase().includes('password') || password.toLowerCase().includes('qwerty')) {
      setError('Please choose a stronger password. Avoid common series like "12345" or "abcdef".');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        // ignore JSON parse errors
      }

      if (!res.ok) {
        const msg = data && data.message ? data.message : `Request failed (${res.status})`;
        throw new Error(msg);
      }

      if (data && data.success === false) {
        throw new Error(data.message || 'Signup failed');
      }

      setError(null);
      navigate('/signin');
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden'>
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className='w-full max-w-[400px] relative z-10'>
        <div className='bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl overflow-hidden'>
          
          <div className='px-6 pt-6 pb-2 text-center'>
            <div className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-linear-to-tr from-blue-600 to-teal-400 mb-3 shadow-lg shadow-blue-500/30'>
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h1 className='text-2xl font-bold mb-1 text-white tracking-tight'>{t('join_us')}</h1>
            <p className='text-sm text-slate-400'>{t('signup_desc')}</p>
          </div>

          <form onSubmit={handleSubmit} className='px-6 py-2 flex flex-col gap-4' noValidate>
            
            <div className="relative group">
              <input
                type='text'
                placeholder=' '
                className='block w-full px-4 pt-4 pb-2 text-sm text-slate-100 bg-slate-800/50 border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all peer'
                id='username'
                onChange={handleChange}
              />
              <label htmlFor="username" className="absolute text-xs text-slate-400 duration-300 transform -translate-y-2 scale-75 top-3 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2 peer-focus:text-blue-400 pointer-events-none">
                {t('username')}
              </label>
            </div>

            <div className="relative group">
              <input
                type='email'
                placeholder=' '
                className='block w-full px-4 pt-4 pb-2 text-sm text-slate-100 bg-slate-800/50 border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all peer'
                id='email'
                onChange={handleChange}
              />
              <label htmlFor="email" className="absolute text-xs text-slate-400 duration-300 transform -translate-y-2 scale-75 top-3 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2 peer-focus:text-blue-400 pointer-events-none">
                {t('email_address')}
              </label>
            </div>

            <div className="relative group">
              <input
                type='password'
                placeholder=' '
                className='block w-full px-4 pt-4 pb-2 text-sm text-slate-100 bg-slate-800/50 border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all peer'
                id='password'
                onChange={handleChange}
              />
              <label htmlFor="password" className="absolute text-xs text-slate-400 duration-300 transform -translate-y-2 scale-75 top-3 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2 peer-focus:text-blue-400 pointer-events-none">
                {t('password')}
              </label>
            </div>

            {error && (
              <div className='bg-red-500/10 border border-red-500/50 p-2 rounded-xl flex items-start gap-2'>
                <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className='text-red-400 text-xs font-medium'>{error}</p>
              </div>
            )}

            <div className="flex flex-col gap-2 mt-1">
              {registrationDisabled ? (
                <div className="w-full bg-slate-800/50 text-slate-500 text-sm font-semibold py-4 px-4 rounded-xl text-center border border-slate-700/50 italic">
                  Registrations are closed at this time.
                </div>
              ) : (
                <button
                  type='submit'
                  disabled={loading}
                  className='w-full bg-linear-to-r from-blue-600 to-teal-500 text-white text-sm font-semibold py-3 px-4 rounded-xl hover:shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all duration-200 disabled:opacity-50 flex justify-center items-center'
                >
                   {loading ? (
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                  ) : t('signup')}
                </button>
              )}
            </div>
            
            <div className="relative flex items-center py-1">
                <div className="grow border-t border-slate-700"></div>
                <span className="shrink-0 px-3 text-slate-500 text-xs">{t('or_continue_with')}</span>
                <div className="grow border-t border-slate-700"></div>
            </div>

            <OAuth/>
          </form>

          <div className='px-6 py-4 bg-slate-900/80 border-t border-slate-800 text-center mt-1'>
            <p className='text-slate-400 text-xs'>
                {t('already_have_account_q')}{' '}
                <Link to={'/signin'}>
                  <span className='text-blue-400 font-semibold hover:text-blue-300 transition-colors ml-1'>{t('signin')}</span>
                </Link>
            </p>
          </div>
        </div>

        <p className='text-center text-slate-500 text-[10px] mt-3'>
          {t('signup_agreement')}
        </p>
      </div>
    </div>
  );
}