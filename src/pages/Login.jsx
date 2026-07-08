import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../api/auth';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    // If token exists, redirect to appropriate panel
    const token = localStorage.getItem('auth_token');
    const role = localStorage.getItem('user_role');
    if (token) {
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'driver') {
        navigate('/driver/tasks');
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setValidationErrors({});

    try {
      const response = await loginUser({ email, password });
      if (response.success) {
        const role = response.data.user.role;
        if (role === 'admin') {
          navigate('/admin/dashboard');
        } else if (role === 'driver') {
          navigate('/driver/tasks');
        } else {
          setError('Akses ditolak.');
          // Clean up tokens if not valid role
          localStorage.clear();
        }
      } else {
        setError(response.message || 'Login gagal.');
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const resData = err.response.data;
        setError(resData.message || 'Gagal masuk. Silakan periksa kembali.');
        if (resData.errors) {
          setValidationErrors(resData.errors);
        }
      } else {
        setError('Koneksi server gagal. Pastikan database dan container menyala.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-8 shadow-2xl relative">
      {/* Decorative top highlight */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-t-2xl" />

      <div className="text-center mb-8">
        <span className="text-4xl inline-block mb-3 animate-pulse">🎁</span>
        <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Selamat Datang</h1>
        <p className="text-sm text-slate-400 mt-1">Masuk ke panel manajemen donasi barang</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start space-x-2 animate-shake">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Email address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="admin@domain.com"
            className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border ${
              validationErrors.email ? 'border-rose-500/60' : 'border-slate-800 focus:border-indigo-500'
            } text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm`}
          />
          {validationErrors.email && (
            <p className="text-[10px] text-rose-400 mt-1.5 ml-1">{validationErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border ${
              validationErrors.password ? 'border-rose-500/60' : 'border-slate-800 focus:border-indigo-500'
            } text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-200 text-sm`}
          />
          {validationErrors.password && (
            <p className="text-[10px] text-rose-400 mt-1.5 ml-1">{validationErrors.password[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 mt-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-sm transition-all duration-200 shadow-lg shadow-indigo-600/20 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk Sistem</span>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-800/40 text-center">
        <p className="text-xs text-slate-500">
          Sistem Manajemen Donasi Barang MVP &copy; 2026
        </p>
      </div>
    </div>
  );
};

export default Login;
