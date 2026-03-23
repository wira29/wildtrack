// src/pages/LoginForm.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const eyeOpen = (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
  </svg>
);

const eyeClosed = (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/>
  </svg>
);

export default function Login() {
  const { login, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [email,        setEmail]        = useState("");
  const [password,     setPassword]     = useState("");
  const [remember,     setRemember]     = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors,  setFieldErrors]  = useState({});

  const validate = () => {
    const errs = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errs.email = "Email tidak valid.";
    if (!password)
      errs.password = "Kata sandi wajib diisi.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    await login(email, password);

    navigate("/admin/transactions");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600&display=swap');
        body { font-family: 'DM Sans', sans-serif; }
        .brand { font-family: 'Playfair Display', serif; }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .card-anim { animation: slideUp 0.55s cubic-bezier(0.16,1,0.3,1) both; }
        .input-base { transition: border-color 0.2s, box-shadow 0.2s; }
        .input-base:focus {
          outline: none;
          border-color: #d97706;
          box-shadow: 0 0 0 3px rgba(217,119,6,0.15);
        }
        .input-err:focus {
          border-color: #ef4444 !important;
          box-shadow: 0 0 0 3px rgba(239,68,68,0.12) !important;
        }
        .btn-submit { transition: background 0.2s, transform 0.15s, box-shadow 0.2s; }
        .btn-submit:not(:disabled):hover {
          background: #b45309;
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(180,83,9,0.25);
        }
        .btn-submit:active { transform: translateY(0); }
        .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { animation: spin 0.7s linear infinite; }
      `}</style>

      <div className="relative flex items-center justify-center min-h-screen px-4 overflow-hidden bg-stone-50">
        <div className="fixed top-[-120px] left-[-80px] w-96 h-96 rounded-full bg-amber-100 opacity-70 blur-3xl pointer-events-none" />
        <div className="fixed bottom-[-100px] right-[-60px] w-80 h-80 rounded-full bg-orange-100 opacity-60 blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full max-w-md card-anim">

          <div className="mb-8 text-center">
            <h1 className="text-3xl tracking-tight brand text-stone-800">Masuk Akun</h1>
            <p className="mt-1 text-sm text-stone-400">Selamat datang kembali 👋</p>
          </div>

          {/* API Error Banner */}
          {error && (
            <div className="flex items-start gap-3 px-4 py-3 mb-4 text-sm text-red-600 border border-red-200 bg-red-50 rounded-2xl">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className="p-8 bg-white border shadow-xl border-stone-200 rounded-3xl shadow-stone-100">
            <form onSubmit={handleSubmit} noValidate>

              {/* Email */}
              <div className="mb-5">
                <label className="block mb-2 text-sm font-medium text-stone-600" htmlFor="email">
                  Alamat Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-stone-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); clearError(); }}
                    placeholder="kamu@email.com"
                    autoComplete="email"
                    disabled={loading}
                    className={`input-base w-full bg-stone-50 border text-stone-800 placeholder-stone-300 rounded-xl pl-10 pr-4 py-3 text-sm disabled:opacity-60 ${fieldErrors.email ? "border-red-400 input-err" : "border-stone-200"}`}
                  />
                </div>
                {fieldErrors.email && <p className="text-red-500 text-xs mt-1.5">{fieldErrors.email}</p>}
              </div>

              {/* Password */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-stone-600" htmlFor="password">Kata Sandi</label>
                  <a href="#" className="text-xs transition-colors text-amber-600 hover:text-amber-500">Lupa sandi?</a>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3.5 flex items-center text-stone-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => { setPassword(e.target.value); clearError(); }}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    disabled={loading}
                    className={`input-base w-full bg-stone-50 border text-stone-800 placeholder-stone-300 rounded-xl pl-10 pr-12 py-3 text-sm disabled:opacity-60 ${fieldErrors.password ? "border-red-400 input-err" : "border-stone-200"}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    disabled={loading}
                    className="absolute inset-y-0 right-3.5 flex items-center text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    {showPassword ? eyeClosed : eyeOpen}
                  </button>
                </div>
                {fieldErrors.password && <p className="text-red-500 text-xs mt-1.5">{fieldErrors.password}</p>}
              </div>

              {/* Remember */}
              <div className="flex items-center gap-2.5 mb-7">
                <input
                  id="remember"
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  disabled={loading}
                  className="w-4 h-4 bg-white rounded cursor-pointer border-stone-300 accent-amber-600"
                />
                <label htmlFor="remember" className="text-sm cursor-pointer select-none text-stone-500">
                  Ingat saya
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center w-full gap-2 py-3 text-sm font-semibold tracking-wide text-white shadow-md btn-submit bg-amber-600 rounded-xl"
              >
                {loading ? (
                  <>
                    <svg className="w-4 h-4 spinner" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                    </svg>
                    Memproses...
                  </>
                ) : "Masuk"}
              </button>
            </form>
          </div>

          <p className="mt-6 text-sm text-center text-stone-400">
            Belum punya akun?{" "}
            <a href="#" className="font-medium transition-colors text-amber-600 hover:text-amber-500">
              Daftar sekarang
            </a>
          </p>
        </div>
      </div>
    </>
  );
}