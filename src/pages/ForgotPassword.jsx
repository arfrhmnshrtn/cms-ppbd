import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, ShieldCheck, RefreshCw } from 'lucide-react';
import Swal from 'sweetalert2';
import logo from '../assets/logo.png';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const apiBaseUrl = import.meta.env.VITE_API_URL;

  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [otpExpiresIn, setOtpExpiresIn] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(60);

  useEffect(() => {
    if (step !== 2) return;
    const timer = setInterval(() => {
      setOtpExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const formatSeconds = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Username atau nomor WhatsApp wajib diisi.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(`${apiBaseUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success) {
        throw new Error(resData?.message || 'Gagal memproses permintaan lupa password.');
      }

      setOtp('');
      setOtpExpiresIn(300);
      setResendCooldown(60);
      setStep(2);
    } catch (error) {
      setErrorMsg(error?.message || 'Terjadi kesalahan pada server.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(`${apiBaseUrl}/auth/forgot-password/resend-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success) {
        throw new Error(resData?.message || 'Gagal mengirim ulang kode OTP.');
      }

      setOtp('');
      setOtpExpiresIn(300);
      setResendCooldown(60);
    } catch (error) {
      setErrorMsg(error?.message || 'Gagal mengirim ulang kode OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      setErrorMsg('Kode OTP harus terdiri dari 6 digit angka.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(`${apiBaseUrl}/auth/forgot-password/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          otp: otp.trim(),
        }),
      });

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success || !resData.data?.resetToken) {
        throw new Error(resData?.message || 'Kode OTP yang kamu masukkan salah.');
      }

      setResetToken(resData.data.resetToken);
      setStep(3);
    } catch (error) {
      setErrorMsg(error?.message || 'Gagal memverifikasi kode OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword.length < 8) {
      setErrorMsg('Password minimal 8 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiBaseUrl}/auth/forgot-password/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          resetToken,
          newPassword,
          confirmPassword,
        }),
      });

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success) {
        const msg = resData?.message || 'Gagal memperbarui password.';
        if (msg.toLowerCase().includes('kedaluwarsa') || msg.toLowerCase().includes('tidak valid')) {
          setResetToken('');
          setStep(1);
        }
        throw new Error(msg);
      }

      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');

      await Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'Password berhasil diubah. Silakan login menggunakan password baru.',
        confirmButtonColor: '#2563eb',
      });

      navigate('/login', { replace: true });
    } catch (error) {
      setErrorMsg(error?.message || 'Gagal memperbarui password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full glass p-8 shadow-lg">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-brand/10 text-brand rounded-full flex items-center justify-center mb-4">
            <img src={logo} alt="logo" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Lupa Password Admin</h1>
          <p className="text-slate-500 mt-1 text-center text-sm">
            Reset password akun Admin PPDB via OTP WhatsApp
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3 bg-red-100 text-red-600 text-xs text-center font-semibold">
            {errorMsg}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-5">
            <div>
              <label className="block mb-2 text-slate-900 font-medium text-sm">
                Username atau No. WhatsApp Admin
              </label>
              <input
                type="text"
                required
                disabled={loading}
                className="w-full p-3 border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand"
                placeholder="Masukkan username admin"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-hover text-white py-3 font-semibold transition-colors disabled:opacity-70"
            >
              {loading ? 'Mengirim OTP...' : 'Kirim OTP'}
            </button>

            <div className="text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand"
              >
                <ArrowLeft size={14} /> Kembali ke Login
              </Link>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold flex items-start gap-2">
              <ShieldCheck size={16} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p>Kode OTP telah dikirim ke nomor WhatsApp admin yang terdaftar.</p>
                <p className="mt-1">
                  Berlaku: <b>{otpExpiresIn > 0 ? formatSeconds(otpExpiresIn) : 'Kedaluwarsa'}</b>
                </p>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-slate-900 font-medium text-sm">
                Kode OTP (6 Digit)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                disabled={loading}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full p-3 text-center tracking-[0.5em] text-lg font-bold border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6 || otpExpiresIn <= 0}
              className="w-full bg-brand hover:bg-brand-hover text-white py-3 font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? 'Memverifikasi...' : 'Verifikasi OTP'}
            </button>

            <div className="flex items-center justify-between text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setErrorMsg('');
                }}
                className="text-slate-500 hover:text-brand"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={handleResendOtp}
                className="inline-flex items-center gap-1 text-brand disabled:text-slate-400"
              >
                <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                <span>
                  {resendCooldown > 0 ? `Kirim Ulang (${resendCooldown}d)` : 'Kirim Ulang OTP'}
                </span>
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div>
              <label className="block mb-2 text-slate-900 font-medium text-sm">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  disabled={loading}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full p-3 pr-11 border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-slate-900 font-medium text-sm">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  disabled={loading}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  className="w-full p-3 pr-11 border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-hover text-white py-3 font-semibold transition-colors disabled:opacity-70"
            >
              {loading ? 'Menyimpan...' : 'Simpan Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
