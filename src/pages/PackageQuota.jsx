// src/pages/PackageQuota.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

const PAKET_CONFIG = {
  1: { cls: "bg-violet-50 text-violet-700 border border-violet-200", accent: "#7c3aed", dot: "bg-violet-400" },
  2: { cls: "bg-amber-50 text-amber-700 border border-amber-200",    accent: "#d97706", dot: "bg-amber-400"  },
  3: { cls: "bg-emerald-50 text-emerald-700 border border-emerald-200", accent: "#059669", dot: "bg-emerald-400" },
  4: { cls: "bg-stone-100 text-stone-600 border border-stone-200",   accent: "#78716c", dot: "bg-stone-400"  },
};

const DEFAULT_PACKAGES = [
  { id: 1, name: "Village Executive Package", capacity: "6-8 Pax", maxQuota: 8, used: 0 },
  { id: 2, name: "Village Premium Package",   capacity: "5-6 Pax", maxQuota: 6, used: 0 },
  { id: 3, name: "Landy Package",             capacity: "3-4 Pax", maxQuota: 4, used: 0 },
  { id: 4, name: "Dome Regular Package",      capacity: "2-3 Pax", maxQuota: 3, used: 0 },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="p-6 space-y-4 bg-white border shadow-sm border-stone-200 rounded-2xl">
      <div className="w-48 h-5 rounded-full bg-stone-100 animate-pulse" />
      <div className="w-24 h-3 rounded-full bg-stone-100 animate-pulse" />
      <div className="w-full h-14 bg-stone-100 rounded-xl animate-pulse" />
      <div className="w-full h-2 rounded-full bg-stone-100 animate-pulse" />
      <div className="w-full h-9 bg-stone-100 rounded-xl animate-pulse" />
    </div>
  );
}

function QuotaBar({ used, max }) {
  const over   = used > max;
  const pct    = max > 0 ? Math.round((used / max) * 100) : 0;
  const barPct = Math.min(pct, 100);
  const color  = over ? "#ef4444" : pct >= 90 ? "#f59e0b" : "#10b981";

  return (
    <div>
      <div className="flex items-end justify-between mb-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold" style={{ color }}>{used}</span>
          <span className="text-xs text-stone-400">/ {max} booking</span>
        </div>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            over
              ? "bg-red-50 text-red-600 border border-red-200"
              : pct >= 90
                ? "bg-amber-50 text-amber-700 border border-amber-200"
                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
          }`}
        >
          {over ? `+${used - max} melebihi` : `${pct}%`}
        </span>
      </div>
      <div className="w-full h-2 overflow-hidden rounded-full bg-stone-100">
        <div
          className="h-full transition-all duration-700 rounded-full"
          style={{ width: `${barPct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function EditModal({ pkg, onClose, onSave, saving }) {
    console.log(pkg)
  const [quota, setQuota] = useState(pkg?.max_quota ?? 0);

  useEffect(() => {
    setQuota(pkg?.max_quota ?? 0);
  }, [pkg]);

  if (!pkg) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-stone-900/30 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm p-8 bg-white border shadow-2xl rounded-3xl border-stone-100 modal-anim"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl brand text-stone-800">Edit Kuota</h2>
            <p className="text-stone-400 text-sm mt-0.5">{pkg.name}</p>
          </div>
          <button onClick={onClose} className="p-1 transition-colors text-stone-400 hover:text-stone-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div>
          <label className="block mb-2 text-xs font-semibold tracking-wider uppercase text-stone-500">
            Max Kuota Booking
          </label>
          <div className="relative">
            <input
              type="number"
              min={0}
              value={quota}
              onChange={e => setQuota(Number(e.target.value))}
              className="w-full px-4 py-3 pr-24 text-2xl font-bold border input-base bg-stone-50 border-stone-200 text-stone-700 rounded-xl"
            />
            <span className="absolute inset-y-0 flex items-center text-xs font-medium right-4 text-stone-400">booking</span>
          </div>
          {quota < pkg.used && (
            <p className="mt-2 text-xs text-red-500 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Kuota lebih kecil dari pemakaian saat ini ({pkg.used} booking)
            </p>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 text-sm font-semibold transition-colors border text-stone-600 border-stone-200 bg-stone-50 rounded-xl hover:bg-stone-100"
          >
            Batal
          </button>
          <button
            disabled={saving}
            onClick={() => onSave({ ...pkg, maxQuota: quota })}
            className="flex items-center justify-center flex-1 gap-2 py-3 text-sm font-semibold text-white btn-submit bg-amber-600 rounded-xl"
          >
            {saving ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                </svg>
                Menyimpan...
              </>
            ) : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PackageQuota() {
  const { token, logout } = useAuth();

  const [packages, setPackages] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [toast,    setToast]    = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getPackages = async () => {
    setLoading(true);
      try {
        const res = await fetch(API_URL + "package-quota", {
          headers: {
            "Accept":        "application/json",
            "Authorization": `Bearer ${token}`,
          },
        });
        if (res.status === 401) { logout(); return; }
        const json = await res.json();
        const raw  = Array.isArray(json) ? json : (json.data ?? json.packages ?? []);
        setPackages(raw.length ? raw : DEFAULT_PACKAGES);
      } catch {
        setPackages(DEFAULT_PACKAGES);
      } finally {
        setLoading(false);
      }
  }

  useEffect(() => {
    getPackages();
  }, [token, logout]);

  const handleSave = async (updated) => {
    setSaving(true);
    try {
      const res = await fetch(API_URL + `package-quota/${updated.id}`, {
        method:  "PUT",
        headers: {
          "Accept":        "application/json",
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ max_quota: updated.maxQuota }),
      });
      if (res.status === 401) { logout(); return; }
      if (!res.ok) throw new Error();
      setPackages(prev => prev.map(p => p.id === updated.id ? updated : p));
      setSelected(null);
      showToast(`Kuota ${updated.name} berhasil diperbarui`);
      getPackages();
    } catch {
      showToast("Gagal menyimpan perubahan. Coba lagi.", "error");
    } finally {
      setSaving(false);
    }
  };

  const overCount = packages.filter(p => (p.used ?? 0) > (p.max_quota ?? 0)).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600&display=swap');
        body { font-family: 'DM Sans', sans-serif; background: #fafaf9; }
        .brand { font-family: 'Playfair Display', serif; }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity:0; transform:translateY(-8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .page-anim  { animation: slideUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .modal-anim { animation: slideUp 0.35s cubic-bezier(0.16,1,0.3,1) both; }
        .toast-anim { animation: fadeIn 0.3s cubic-bezier(0.16,1,0.3,1) both; }
        .input-base { transition: border-color 0.2s, box-shadow 0.2s; }
        .input-base:focus {
          outline: none;
          border-color: #d97706;
          box-shadow: 0 0 0 3px rgba(217,119,6,0.15);
        }
        .btn-submit { transition: background 0.2s, transform 0.15s, box-shadow 0.2s; }
        .btn-submit:hover { background: #b45309; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(180,83,9,0.22); }
        .btn-submit:active { transform: translateY(0); }
        .card-hover { transition: box-shadow 0.2s, transform 0.2s; }
        .card-hover:hover { box-shadow: 0 8px 30px rgba(0,0,0,0.08); transform: translateY(-2px); }
      `}</style>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[100] toast-anim flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-lg text-sm font-medium ${
          toast.type === "error"
            ? "bg-red-50 text-red-700 border border-red-200"
            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
        }`}>
          {toast.type === "error"
            ? <svg className="flex-shrink-0 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            : <svg className="flex-shrink-0 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
          }
          {toast.msg}
        </div>
      )}

      <div className="relative min-h-screen pt-[100px] overflow-hidden bg-stone-50">
        <div className="fixed top-[-120px] left-[-80px] w-96 h-96 rounded-full bg-amber-100 opacity-70 blur-3xl pointer-events-none" />
        <div className="fixed bottom-[-100px] right-[-60px] w-80 h-80 rounded-full bg-orange-100 opacity-60 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-screen-xl px-4 py-10 mx-auto sm:px-6 page-anim">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl brand text-stone-800">Kelola Kuota Paket</h1>
            <p className="mt-1 text-sm text-stone-400">Atur batas maksimal booking untuk setiap paket camping</p>
          </div>

          {/* Stats */}
          {/* <div className="grid grid-cols-3 gap-3 mb-5">
            {stats.map(s => (
              <div key={s.label} className="px-5 py-4 bg-white border shadow-sm border-stone-200 rounded-2xl">
                <p className="mb-1 text-xs text-stone-400">{s.label}</p>
                {loading
                  ? <div className="w-10 mt-1 rounded-full h-7 bg-stone-100 animate-pulse" />
                  : <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
                }
              </div>
            ))}
          </div> */}

          {/* Cards — 2 column grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : packages.map((pkg, idx) => {
                  const cfg  = PAKET_CONFIG[pkg.id] ?? PAKET_CONFIG[4];
                  const over = (pkg.used ?? 0) > (pkg.max_quota ?? 0);
                  return (
                    <div
                      key={pkg.id}
                      className="flex flex-col gap-4 p-6 bg-white border shadow-sm card-hover border-stone-200 rounded-2xl"
                      style={{ animationDelay: `${idx * 60}ms` }}
                    >
                      {/* Top row */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center min-w-0 gap-3">
                          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold leading-tight text-stone-800">{pkg.package_name}</h3>
                            <p className="text-xs text-stone-400 mt-0.5">{pkg.capacity}</p>
                          </div>
                        </div>
                        {over && (
                          <span className="flex-shrink-0 text-[10px] font-semibold px-2 py-1 rounded-full bg-red-50 text-red-600 border border-red-200 whitespace-nowrap">
                            ⚠ Melebihi Kuota
                          </span>
                        )}
                      </div>

                      {/* Quota bar */}
                      <div className="px-4 py-3 border bg-stone-50 rounded-xl border-stone-100">
                        <QuotaBar used={pkg.used ?? 0} max={pkg.max_quota ?? 0} />
                      </div>

                      {/* Edit button */}
                      <button
                        onClick={() => setSelected(pkg)}
                        className="w-full py-2.5 text-sm font-semibold text-amber-700 border border-amber-200 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                        </svg>
                        Edit Kuota
                      </button>
                    </div>
                  );
                })
            }
          </div>

          {/* Over-quota warning */}
          {!loading && overCount > 0 && (
            <div className="flex items-start gap-3 px-5 py-4 mt-5 border border-red-200 bg-red-50 rounded-2xl">
              <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <p className="text-xs leading-relaxed text-red-700">
                <span className="font-semibold">{overCount} paket</span> memiliki pemakaian yang melebihi kuota. Pertimbangkan untuk menaikkan kuota atau membatasi booking baru.
              </p>
            </div>
          )}

        </div>
      </div>

      <EditModal
        pkg={selected}
        onClose={() => setSelected(null)}
        onSave={handleSave}
        saving={saving}
      />
    </>
  );
}