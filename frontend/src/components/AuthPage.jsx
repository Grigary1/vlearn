import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Reusable input
const FormInput = ({ id, label, type = 'text', value, onChange, autoComplete, rightIcon }) => (
  <div className="w-full">
    <label htmlFor={id} className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
    <div className="relative">
      <input
        id={id}
        name={id}  // name matches state key
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300"
      />
      {rightIcon && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightIcon}</div>}
    </div>
  </div>
);

export default function AuthPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form data
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    fullname: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT'
  });

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const handleChange = setter => e => {
    const { name, value } = e.target;
    setter(prev => ({ ...prev, [name]: value }));
  };

  const handleApiResponse = (data) => {
    if (data?.accessToken && data?.refreshToken) {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('userType', data.user?.role || 'STUDENT');

      const role = data.user?.role;
      setTimeout(() => {
        if (role === 'INSTRUCTOR') navigate('/educator');
        else navigate('/');
      }, 350);
    }
  };

  // LOGIN
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const resp = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.message || 'Login failed');
      handleApiResponse(data);
    } catch (err) {
      setError(err.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  // REGISTER
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (registerData.password !== registerData.confirmPassword) {
      setError("Passwords don't match");
      return;
    }
    setLoading(true); setError('');
    try {
      const resp = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData)
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.message || 'Registration failed');
      alert('Registration successful — Signing you in...');
      handleApiResponse(data);
    } catch (err) {
      setError(err.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">

      {/* Animated background blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 -top-32 w-[480px] h-[480px] rounded-full bg-gradient-to-tr from-pink-500/40 via-rose-500/30 to-yellow-300/20 blur-3xl animate-blob" />
        <div className="absolute right-8 -bottom-28 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-cyan-400/30 via-blue-500/20 to-indigo-900/10 blur-3xl animate-blob animation-delay-2000" />
      </div>

      <style>{`
        @keyframes blob { 0%{ transform: translateY(0) scale(1);} 33%{ transform: translateY(-12px) scale(1.05);} 66%{ transform: translateY(6px) scale(.95);} 100%{ transform: translateY(0) scale(1);} }
        .animate-blob{ animation: blob 7s infinite; }
        .animation-delay-2000{ animation-delay: 2000ms; }
        .btn-animated{ background-size:200% 200%; transition: all .35s ease; }
        .btn-animated:hover{ transform: translateY(-4px) scale(1.01);}
        .btn-animated:active{ transform: translateY(-1px) scale(.99);}
      `}</style>

      <div className="w-full max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/6 backdrop-blur-lg border border-white/10 rounded-2xl p-6 shadow-2xl">

          {/* Branding + mode switch */}
          <div className="flex flex-col items-center justify-center text-center md:text-left p-6">
            <div className="inline-flex items-center gap-3 py-2 px-4 rounded-full bg-white/10 mb-6">
              {/* <svg width="28" height="28" viewBox="0 0 24 24" stroke="white"><path d="M12 2L2 7l10 5 10-5-10-5z" /></svg> */}
              <span className="text-white font-semibold">V Learn</span>
            </div>

            <h2 className="text-4xl font-extrabold text-white mb-2">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
            <p className="text-slate-200/80 text-sm mb-6 max-w-sm">
              {isLogin ? 'Log in to continue learning.' : 'Join thousands of learners — projects & mentors.'}
            </p>

            <div className="flex gap-3 mb-8">
              <button onClick={() => setIsLogin(true)} className={`cursor-pointer px-4 py-2 rounded-full text-sm font-semibold ${isLogin ? 'bg-white/20 text-white shadow' : 'bg-white/6 text-slate-100 hover:bg-white/10'}`}>
                Sign In
              </button>
              <button onClick={() => setIsLogin(false)} className={`cursor-pointer px-4 py-2 rounded-full text-sm font-semibold ${!isLogin ? 'bg-white/20 text-white shadow' : 'bg-white/6 text-slate-100 hover:bg-white/10'}`}>
                Create Account
              </button>
            </div>
          </div>

          {/* Form Card */}
          <div className="p-6 rounded-xl bg-white/90 shadow-xl">
            <div className="max-w-md mx-auto">

              {/* icon */}
              <div className="flex justify-center mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg width="22" height="22" stroke="#fff" viewBox="0 0 24 24"><path d="M12 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3zM4 20a8 8 0 0116 0" /></svg>
                </div>
              </div>

              <h3 className="text-xl font-semibold text-slate-900 text-center mb-1">
                {isLogin ? 'Sign in to your account' : 'Create an account'}
              </h3>
              <p className="text-sm text-slate-500 text-center mb-6">
                {isLogin ? 'Quick & secure access' : 'It only takes a moment'}
              </p>

              {/* Sliding forms */}
              <div className="relative overflow-hidden">
                <div className={`flex w-[200%] transition-transform duration-700 ${isLogin ? 'translate-x-0' : '-translate-x-1/2'}`}>

                  {/* LOGIN */}
                  <div className="w-1/2 pr-6">
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <FormInput id="email" label="Email" type="email" value={loginData.email} onChange={handleChange(setLoginData)} autoComplete="email" />
                      <FormInput id="password" label="Password" type="password" value={loginData.password} onChange={handleChange(setLoginData)} autoComplete="current-password" />

                      <button type="submit" className="cursor-pointer w-full py-3 rounded-xl text-white font-semibold btn-animated bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 shadow-lg" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign in'}
                      </button>
                    </form>
                  </div>

                  {/* REGISTER 👇 FIXED IDs */}
                  <div className="w-1/2 pl-6">
                    <form onSubmit={handleRegisterSubmit} className="space-y-4">
                      <FormInput id="fullname" label="Full name" value={registerData.fullname} onChange={handleChange(setRegisterData)} />
                      <FormInput id="email" label="Email" type="email" value={registerData.email} onChange={handleChange(setRegisterData)} />
                      <div className="grid grid-cols-2 gap-3">
                        <FormInput id="password" label="Password" type="password" value={registerData.password} onChange={handleChange(setRegisterData)} />
                        <FormInput id="confirmPassword" label="Confirm" type="password" value={registerData.confirmPassword} onChange={handleChange(setRegisterData)} />
                      </div>

                      <label className="block text-xs font-semibold text-gray-600">I am a</label>
                      <select id="role" name="role" value={registerData.role} onChange={handleChange(setRegisterData)} className="disabled: w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/80 focus:ring-2 focus:ring-blue-400">
                        <option value="STUDENT">Student</option>
                        {/* <option value="INSTRUCTOR">Instructor</option> */}
                      </select>

                      <button type="submit" disabled={loading} className="cursor-pointer w-full py-3 rounded-xl text-white font-semibold btn-animated" style={{ background: 'linear-gradient(90deg,#06b6d4,#3b82f6,#6366f1)', backgroundSize: '200% 200%' }}>
                        {loading ? 'Creating...' : 'Create account'}
                      </button>
                    </form>
                  </div>

                </div>
              </div>

              {error && <div className="mt-4 text-center text-sm text-red-600">{error}</div>}

              <div className="mt-5 text-center text-sm">
                <button onClick={() => setIsLogin(p => !p)} className="text-blue-600 hover:underline">
                  {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
