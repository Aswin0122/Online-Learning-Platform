import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OAuth from '../Components/OAuth';
import { useTranslation } from '../context/LanguageContext';
import { useDispatch, useSelector } from 'react-redux';
import { signinStart, signinSuccess, signinFailure, clearError } from '../redux/user/userSlice';

export default function Signin() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({});
  const { loading, error } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { email = '', password = '' } = formData;

    // Check if ALL fields are empty
    if (!email.trim() && !password) {
      dispatch(signinFailure('All fields are required. Please enter your email and password.'));
      return;
    }

    if (!email.trim()) {
      dispatch(signinFailure('Email Address is required.'));
      return;
    }
    if (!password) {
      dispatch(signinFailure('Password is required.'));
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      dispatch(signinFailure('Invalid email format'));
      return;
    }

    dispatch(signinStart());
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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

      // Store user data and token
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('token', data.token);
      
      // On success, dispatch success and navigate based on role
      dispatch(signinSuccess(data));
      
      // Redirect based on user role
      if (data.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (data.role === 'instructor') {
        navigate('/teacher/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      const message = err?.message || 'Something went wrong';
      dispatch(signinFailure(message));
    }
  };

  return (
    <div className='min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden'>
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className='w-full max-w-[400px] relative z-10'>
        {/* Card Container */}
        <div className='bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl overflow-hidden'>
          
          {/* Header Section */}
          <div className='px-6 pt-8 pb-4 text-center'>
            <div className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-linear-to-tr from-blue-600 to-teal-400 mb-4 shadow-lg shadow-blue-500/30'>
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className='text-2xl font-bold mb-1 text-white tracking-tight'>{t('welcome_back')}</h1>
            <p className='text-sm text-slate-400'>{t('signin_desc')}</p>
          </div>

          {/* Form Section */}
          <form onSubmit={handleSubmit} className='px-6 py-2 flex flex-col gap-4' noValidate>
            
            {/* Email Input */}
            <div className="relative group">
              <input
                type='email'
                placeholder=' '
                className='block w-full px-4 pt-5 pb-2 text-sm text-slate-100 bg-slate-800/50 border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all peer'
                id='email'
                onChange={handleChange}
              />
              <label htmlFor="email" className="absolute text-xs text-slate-400 duration-300 transform -translate-y-2.5 scale-75 top-3.5 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2.5 peer-focus:text-blue-400 pointer-events-none">
                {t('email_address')}
              </label>
            </div>

            {/* Password Input */}
            <div className="relative group">
              <input
                type='password'
                placeholder=' '
                className='block w-full px-4 pt-5 pb-2 text-sm text-slate-100 bg-slate-800/50 border border-slate-700 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all peer'
                id='password'
                onChange={handleChange}
              />
               <label htmlFor="password" className="absolute text-xs text-slate-400 duration-300 transform -translate-y-2.5 scale-75 top-3.5 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2.5 peer-focus:text-blue-400 pointer-events-none">
                {t('password')}
              </label>
            </div>

            {/* Error Message */}
            {error && (
              <div className='bg-red-500/10 border border-red-500/50 p-3 rounded-xl flex items-start gap-2'>
                <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className='text-red-400 text-xs font-medium'>{error}</p>
              </div>
            )}

            <div className="flex flex-col gap-2 mt-1">
              {/* Submit Button */}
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
                ) : t('signin')}
              </button>

              {/* Forgot Password Link moved under the button block */}
              <div className='flex justify-center mt-1'>
                <Link to={'/forgot'} className='text-xs text-slate-400 hover:text-blue-400 transition-colors'>
                  {t('forgot_password_q')}
                </Link>
              </div>
            </div>
            
            <div className="relative flex items-center py-1">
                <div className="grow border-t border-slate-700"></div>
                <span className="shrink-0 px-3 text-slate-500 text-xs">{t('or_continue_with')}</span>
                <div className="grow border-t border-slate-700"></div>
            </div>

            <OAuth />
          </form>

          {/* Footer Section */}
          <div className='px-6 py-4 bg-slate-900/80 border-t border-slate-800 text-center mt-2'>
            <p className='text-slate-400 text-xs'>
              {t('no_account_q')}{' '}
              <Link to={'/signup'}>
                <span className='text-blue-400 font-semibold hover:text-blue-300 transition-colors ml-1'>{t('signup')}</span>
              </Link>
            </p>
          </div>
        </div>

        {/* Additional Info */}
        <p className='text-center text-slate-500 text-[10px] mt-4'>
          {t('signin_agreement')}
        </p>
      </div>
    </div>
  );
}
