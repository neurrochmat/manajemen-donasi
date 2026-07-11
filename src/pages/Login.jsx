import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../api/auth';
import { Gift, AlertCircle, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Login = () => {
  const { appName, appLogo } = useApp();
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
    if (loading) return;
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
    <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-md relative">
      {/* Decorative top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#0D7377] rounded-t-2xl" />

      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-xl bg-[#0D7377]/10 text-[#0D7377] flex items-center justify-center mx-auto mb-4">
          {appLogo ? (
            <img src={appLogo} alt={appName} className="w-8 h-8 object-contain rounded-md" />
          ) : (
            <Gift className="w-6 h-6" />
          )}
        </div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">Selamat Datang</h1>
        <p className="text-xs text-slate-500 mt-1">Masuk ke panel manajemen internal {appName}</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-start space-x-2">
          <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Alamat Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="admin@domain.com"
            className={`w-full px-4 py-3 rounded-xl border ${validationErrors.email ? 'border-rose-400 focus:ring-rose-500/10' : 'border-slate-200 focus:border-[#0D7377] focus:ring-[#0D7377]/10'
              } text-slate-800 placeholder-slate-400 focus:ring-4 outline-none transition-all duration-200 text-sm`}
          />
          {validationErrors.email && (
            <p className="text-[10px] text-rose-500 mt-1.5 ml-1">{validationErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Kata Sandi
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className={`w-full px-4 py-3 rounded-xl border ${validationErrors.password ? 'border-rose-400 focus:ring-rose-500/10' : 'border-slate-200 focus:border-[#0D7377] focus:ring-[#0D7377]/10'
              } text-slate-800 placeholder-slate-400 focus:ring-4 outline-none transition-all duration-200 text-sm`}
          />
          {validationErrors.password && (
            <p className="text-[10px] text-rose-500 mt-1.5 ml-1">{validationErrors.password[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 mt-2 rounded-xl bg-[#0B2346] hover:bg-[#123564] text-white font-bold text-sm transition-all duration-200 shadow-sm active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center space-x-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin h-4 w-4 text-white" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk Sistem</span>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-100 text-center">
        <p className="text-[10px] text-slate-400">
          Sistem Manajemen {appName} &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
};

export default Login;

