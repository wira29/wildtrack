// src/pages/TransactionList.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "../context/AuthContext";

// ── Constants ─────────────────────────────────────────────────────────────────
const API_URL = import.meta.env.VITE_API_URL;

const STATUS_CONFIG = {
  success: { label: "Sukses",  cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  pending: { label: "Pending", cls: "bg-amber-50 text-amber-700 border border-amber-200"       },
  failed:  { label: "Gagal",   cls: "bg-red-50 text-red-600 border border-red-200"             },
  cancel:  { label: "Batal",   cls: "bg-stone-100 text-stone-500 border border-stone-200"      },
};

const PAKET_CONFIG = {
  Basic:      "bg-stone-100 text-stone-600 border border-stone-200",
  Premium:    "bg-amber-50 text-amber-700 border border-amber-200",
  Enterprise: "bg-violet-50 text-violet-700 border border-violet-200",
};

const PAGE_SIZES = [5, 10, 20];

// ── Normalise field names dari API ────────────────────────────────────────────
// Sesuaikan dengan field name response API kamu
function normalise(raw) {
  return {
    orderId:       raw.order_id           ?? raw.orderId        ?? "-",
    paket:         raw.package_name       ?? raw.paket          ?? "-",
    nama:          raw.name               ?? raw.nama           ?? "-",
    email:         raw.email              ?? "-",
    whatsapp:      raw.whatsapp           ?? raw.phone          ?? "-",
    image:         raw.image              ?? raw.image_url      ?? "-",
    status:        raw.transaction_status ?? raw.status         ?? "pending",
    paymentMethod: raw.payment_type       ?? raw.payment_method ?? "-",
    tanggal: (() => {
      const date = raw.transaction_time ?? raw.created_at ?? raw.tanggal
      if (!date || date === "-") return "-"
      return new Intl.DateTimeFormat('id-ID', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      }).format(new Date(date))
    })(),
    participants:  raw.participants       ?? raw.participants   ?? "-",
  };
}

// ── Sub-components ────────────────────────────────────────────────────────────
function Badge({ text, className }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {text}
    </span>
  );
}

function SkeletonRow() {
  return (
    <tr>
      {[80, 60, 110, 130, 100, 55, 120, 90, 70].map((w, i) => (
        <td key={i} className="px-4 py-4">
          <div
            className="h-3.5 bg-stone-100 rounded-full animate-pulse"
            style={{ width: w, animationDelay: `${i * 40}ms` }}
          />
        </td>
      ))}
    </tr>
  );
}

function DetailModal({ trx, onClose }) {
  if (!trx) return null;
  const st = STATUS_CONFIG[trx.status] ?? STATUS_CONFIG.pending;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-stone-900/30 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg p-8 bg-white border shadow-2xl rounded-3xl border-stone-100 modal-anim"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl brand text-stone-800">Detail Transaksi</h2>
            <p className="text-stone-400 text-sm mt-0.5">{trx.orderId}</p>
          </div>
          <button onClick={onClose} className="p-1 transition-colors text-stone-400 hover:text-stone-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div className="space-y-0">
          {[
            ["Nama",              trx.nama],
            ["Email",             trx.email],
            ["WhatsApp",          trx.whatsapp],
            ["Paket",             null, <Badge text={trx.paket} className={PAKET_CONFIG[trx.paket] ?? PAKET_CONFIG.Basic} />],
            ["Status",            null, <Badge text={st.label} className={st.cls} />],
            ["Metode Pembayaran", trx.paymentMethod],
            ["Tanggal",           trx.tanggal],
            ["Peserta",           trx.participants.join(', ')],
          ].map(([label, value, node]) => (
            <div key={label} className="flex items-center justify-between py-3 border-b border-stone-100 last:border-0">
              <span className="text-sm text-stone-400">{label}</span>
              {node ?? <span className="text-sm font-medium text-stone-700">{value}</span>}
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          className="w-full py-3 mt-6 text-sm font-semibold text-white btn-submit bg-amber-600 rounded-xl"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function TransactionList() {
  const { token, logout } = useAuth();

  const [exporting, setExporting] = useState(false);
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);

  const [search,       setSearch]    = useState("");
  const [statusFilter, setStatus]    = useState("all");
  const [selected,     setSelected]  = useState(null);
  const [page,         setPage]      = useState(1);
  const [pageSize,     setPageSize]  = useState(10);
  const [sortKey,      setSortKey]   = useState("tanggal");
  const [sortDir,      setSortDir]   = useState("desc");

  // ── Fetch ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(API_URL + "transaction/all", {
          headers: {
            "Accept":        "application/json",
            "Content-Type":  "application/json",
            "Authorization": `Bearer ${token}`,
          },
        });

        if (res.status === 401) { logout(); return; }

        const json = await res.json();
        const raw  = Array.isArray(json) ? json : (json.data ?? json.transactions ?? []);
        setData(raw.map(normalise));
      } catch {
        // Tangani error secara diam jika tidak perlu ditampilkan
      } finally {
        setLoading(false);
      }
    })();
  }, [token, logout]);

  // ── Filter + Sort ───────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return data
      .filter(t =>
        (statusFilter === "all" || t.status === statusFilter) &&
        (!q || [t.orderId, t.nama, t.email, t.paket].some(v =>
          (v ?? "").toLowerCase().includes(q)
        ))
      )
      .sort((a, b) => {
        const va = a[sortKey] ?? "", vb = b[sortKey] ?? "";
        return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
      });
  }, [data, search, statusFilter, sortKey, sortDir]);

  const totalPages  = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged       = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
    setPage(1);
  };

  const SortIcon = ({ col }) => (
    <svg
      className={`w-3.5 h-3.5 inline ml-1 transition-opacity ${sortKey === col ? "opacity-100" : "opacity-30"}`}
      fill="none" stroke="currentColor" viewBox="0 0 24 24"
    >
      {sortKey === col && sortDir === "asc"
        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7"/>
        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>}
    </svg>
  );

  const cols = [
    { key: "orderId",       label: "Order ID",     sortable: true  },
    { key: "paket",         label: "Paket",        sortable: true  },
    { key: "nama",          label: "Nama",         sortable: true  },
    { key: "email",         label: "Email",        sortable: false },
    { key: "whatsapp",      label: "WhatsApp",     sortable: false },
    { key: "pax",           label: "Jumlah Pax",          sortable: false },
    { key: "participants",  label: "Member",     sortable: false },
    { key: "image",         label: "KTP",          sortable: false },  
    { key: "status",        label: "Status",       sortable: true  },
    { key: "paymentMethod", label: "Metode Bayar", sortable: false },
    { key: "tanggal",       label: "Tanggal",      sortable: true  },
    { key: "aksi",          label: "Aksi",         sortable: false },
  ];

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch(API_URL + "transaction/export", {
        method: 'POST',
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type":  "application/json",
          "Accept": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
        body: JSON.stringify({
          search: search,
          status: statusFilter == "all" ? null : statusFilter,
        }),
      });

      if (res.status === 401) { logout(); return; }
      if (!res.ok) throw new Error("Export gagal");

      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = disposition.match(/filename\*?=["']?(?:UTF-8'')?([^"';\n]+)/i);
      const filename = match?.[1] ?? "transaksi.xlsx";

      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // silent — bisa tambah toast notifikasi di sini jika perlu
    } finally {
      setExporting(false);
    }
  };

  const stats = [
    { label: "Total",   val: data.length,                                     color: "text-stone-700"   },
    { label: "Sukses",  val: data.filter(t => t.status === "success").length,  color: "text-emerald-600" },
    { label: "Pending", val: data.filter(t => t.status === "pending").length,  color: "text-amber-600"   },
  ];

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
        .page-anim  { animation: slideUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .modal-anim { animation: slideUp 0.35s cubic-bezier(0.16,1,0.3,1) both; }
        .input-base { transition: border-color 0.2s, box-shadow 0.2s; }
        .input-base:focus {
          outline: none;
          border-color: #d97706;
          box-shadow: 0 0 0 3px rgba(217,119,6,0.15);
        }
        .btn-submit { transition: background 0.2s, transform 0.15s, box-shadow 0.2s; }
        .btn-submit:hover { background: #b45309; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(180,83,9,0.22); }
        .btn-submit:active { transform: translateY(0); }
        .th-sort { cursor: pointer; user-select: none; }
        .th-sort:hover { color: #92400e; }
        tr:hover td { background: #fef9f0; }
        td { transition: background 0.15s; }
        ::-webkit-scrollbar { height: 5px; }
        ::-webkit-scrollbar-track { background: #f5f5f4; }
        ::-webkit-scrollbar-thumb { background: #d6d3d1; border-radius: 99px; }
      `}</style>

      <div className="relative min-h-screen pt-[100px] overflow-hidden bg-stone-50">
        <div className="fixed top-[-120px] left-[-80px] w-96 h-96 rounded-full bg-amber-100 opacity-70 blur-3xl pointer-events-none" />
        <div className="fixed bottom-[-100px] right-[-60px] w-80 h-80 rounded-full bg-orange-100 opacity-60 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-screen-xl px-4 py-10 mx-auto sm:px-6 page-anim">

          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl brand text-stone-800">Daftar Transaksi</h1>
              <p className="mt-1 text-sm text-stone-400">Data transaksi dari Midtrans Payment Gateway</p>
            </div>
            <button
              onClick={handleExport}
              disabled={exporting || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl shadow-sm transition-colors whitespace-nowrap"
            >
              {exporting ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                  </svg>
                  Mengekspor...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                  </svg>
                  Export Excel
                </>
              )}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            {stats.map(s => (
              <div key={s.label} className="px-5 py-4 bg-white border shadow-sm border-stone-200 rounded-2xl">
                <p className="mb-1 text-xs text-stone-400">{s.label}</p>
                {loading
                  ? <div className="w-10 mt-1 rounded-full h-7 bg-stone-100 animate-pulse" />
                  : <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
                }
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="p-5 mb-5 bg-white border shadow-sm border-stone-200 rounded-2xl">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-3.5 flex items-center text-stone-400 pointer-events-none">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Cari order ID, nama, email, paket..."
                  disabled={loading}
                  className="input-base w-full bg-stone-50 border border-stone-200 text-stone-700 placeholder-stone-300 rounded-xl pl-10 pr-4 py-2.5 text-sm disabled:opacity-50"
                />
              </div>
              <select
                value={statusFilter}
                onChange={e => { setStatus(e.target.value); setPage(1); }}
                disabled={loading}
                className="input-base bg-stone-50 border border-stone-200 text-stone-600 rounded-xl px-3.5 py-2.5 text-sm appearance-none cursor-pointer disabled:opacity-50"
              >
                <option value="all">Semua Status</option>
                <option value="success">Sukses</option>
                <option value="pending">Pending</option>
                <option value="failed">Gagal</option>
                <option value="cancel">Batal</option>
              </select>
              <select
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                disabled={loading}
                className="input-base bg-stone-50 border border-stone-200 text-stone-600 rounded-xl px-3.5 py-2.5 text-sm cursor-pointer disabled:opacity-50"
              >
                {PAGE_SIZES.map(s => <option key={s} value={s}>{s} / halaman</option>)}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden bg-white border shadow-sm border-stone-200 rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100 bg-stone-50">
                    {cols.map(c => (
                      <th
                        key={c.key}
                        onClick={() => !loading && c.sortable && toggleSort(c.key)}
                        className={`px-4 py-3.5 text-left text-xs font-semibold text-stone-500 uppercase tracking-wider whitespace-nowrap ${c.sortable && !loading ? "th-sort" : ""}`}
                      >
                        {c.label}
                        {c.sortable && !loading && <SortIcon col={c.key} />}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                  ) : paged.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-16 text-sm text-center text-stone-400">
                        Tidak ada data yang ditemukan.
                      </td>
                    </tr>
                  ) : (
                    paged.map(trx => {
                      const st = STATUS_CONFIG[trx.status] ?? STATUS_CONFIG.pending;
                      return (
                        <tr key={trx.orderId}>
                          <td className="px-4 py-3.5 font-mono text-xs text-stone-600 whitespace-nowrap">{trx.orderId}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <Badge text={trx.paket} className={PAKET_CONFIG[trx.paket] ?? PAKET_CONFIG.Basic} />
                          </td>
                          <td className="px-4 py-3.5 font-medium text-stone-700 whitespace-nowrap">{trx.nama}</td>
                          <td className="px-4 py-3.5 text-stone-500 whitespace-nowrap">{trx.email}</td>
                          <td className="px-4 py-3.5 text-stone-500 whitespace-nowrap">{trx.whatsapp}</td>
                          <td className="px-4 py-3.5 text-stone-500 whitespace-nowrap">{trx.participants.length}</td>
                          <td className="px-4 py-3.5 text-stone-500 min-w-md max-w-lg break-words text-xs">{trx.participants.join(', ')}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <a href={import.meta.env.VITE_API_STORAGE_URL + trx.image} target="_blank" rel="noopener noreferrer" className="p-2 text-xs font-medium rounded-md bg-stone-100 text-stone-600">
                                Lihat KTP
                            </a>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <Badge text={st.label} className={st.cls} />
                          </td>
                          <td className="px-4 py-3.5 text-stone-500 whitespace-nowrap">{trx.paymentMethod}</td>
                          <td className="px-4 py-3.5 text-stone-400 text-xs whitespace-nowrap">{trx.tanggal}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <button
                              onClick={() => setSelected(trx)}
                              className="inline-flex items-center gap-1.5 text-amber-600 hover:text-amber-500 text-xs font-semibold transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                              </svg>
                              Lihat Detail
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!loading && filtered.length > 0 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-stone-100">
                <p className="text-xs text-stone-400">
                  Menampilkan{" "}
                  <span className="font-medium text-stone-600">{(currentPage - 1) * pageSize + 1}</span>
                  –
                  <span className="font-medium text-stone-600">{Math.min(currentPage * pageSize, filtered.length)}</span>
                  {" "}dari{" "}
                  <span className="font-medium text-stone-600">{filtered.length}</span> data
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 text-stone-500 text-xs hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >←</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                    .reduce((acc, p, idx, arr) => {
                      if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      p === "..." ? (
                        <span key={`e${i}`} className="px-2 text-xs text-stone-400">…</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            p === currentPage
                              ? "bg-amber-600 text-white shadow-sm"
                              : "border border-stone-200 text-stone-500 hover:bg-stone-50"
                          }`}
                        >{p}</button>
                      )
                    )}
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 text-stone-500 text-xs hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >→</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <DetailModal trx={selected} onClose={() => setSelected(null)} />
    </>
  );
}