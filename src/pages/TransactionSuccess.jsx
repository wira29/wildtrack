import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAtrContext } from "../context/AtrContext";

const formatRupiah = (num) => {
    return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function TransactionSuccess() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { selectedTrip } = useAtrContext();
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [transactionData, setTransactionData] = useState(null);

  const handleScreenshot = () => {
    window.print();
  };

  const handleBackHome = () => {
    navigate("/");
  };

  const handleNewBooking = () => {
    navigate("/destinations");
  };

  const getTransaction = async () => {
    try {
      // Simulate loading progress
      const progressInterval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 90) return 90;
          return prev + Math.random() * 30;
        });
      }, 300);

      const response = await fetch(`${import.meta.env.VITE_API_URL}transaction/${params.get("order_id")}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        }
      });
      const data = await response.json();
      
      clearInterval(progressInterval);
      setLoadingProgress(100);
      
      if (data != null) {
        console.log(data);
        setTransactionData(data.data);
        setTimeout(() => {
          setIsLoading(false);
        }, 300);
      }
    } catch (error) {
      console.error("Error:", error);
      setLoadingProgress(100);
      setTimeout(() => {
        setIsLoading(false);
      }, 300);
    }
  }

  useEffect(() => {
    getTransaction();
  }, [params]);

  console.log(transactionData);

  // Status badge configuration (Midtrans style)
  const statusConfig = {
    pending: {
      label: "⏳ Menunggu",
      color: "bg-yellow-100 text-yellow-800",
      icon: "⌛",
    },
    settlement: {
      label: "✓ Settlement",
      color: "bg-green-100 text-green-800",
      icon: "✓",
    },
    paid: {
      label: "✓ Terbayar",
      color: "bg-green-100 text-green-800",
      icon: "✓",
    },
    success: {
      label: "✓ Terbayar",
      color: "bg-green-100 text-green-800",
      icon: "✓",
    },
    expired: {
      label: "✗ Expired",
      color: "bg-red-100 text-red-800",
      icon: "✗",
    },
    failed: {
      label: "✗ Gagal",
      color: "bg-red-100 text-red-800",
      icon: "✗",
    },
    cancelled: {
      label: "⊘ Dibatalkan",
      color: "bg-gray-100 text-gray-800",
      icon: "⊘",
    },
    refund: {
      label: "⟲ Refund",
      color: "bg-blue-100 text-blue-800",
      icon: "⟲",
    },
    partial_refund: {
      label: "⟲ Partial Refund",
      color: "bg-blue-100 text-blue-800",
      icon: "⟲",
    },
    chargeback: {
      label: "⚠ Chargeback",
      color: "bg-orange-100 text-orange-800",
      icon: "⚠",
    },
    partial_chargeback: {
      label: "⚠ Partial Chargeback",
      color: "bg-orange-100 text-orange-800",
      icon: "⚠",
    },
    authorize: {
      label: "🔒 Authorized",
      color: "bg-blue-100 text-blue-800",
      icon: "🔒",
    },
    deny: {
      label: "✗ Ditolak",
      color: "bg-red-100 text-red-800",
      icon: "✗",
    },
    capture: {
      label: "✓ Captured",
      color: "bg-green-100 text-green-800",
      icon: "✓",
    },
  };

  const getStatusConfig = (status) => {
    return statusConfig[status] || {
      label: status?.toUpperCase() || "Unknown",
      color: "bg-gray-100 text-gray-800",
      icon: "?",
    };
  };

  const currentStatus = getStatusConfig(transactionData?.status);

  // Loading Screen
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-600 to-green-600">
        {/* Logo/Icon Animation */}
        <div className="mb-8">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 bg-white rounded-full opacity-10 animate-ping"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <svg
                className="w-12 h-12 text-white animate-spin"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Loading Text */}
        <h2 className="mb-2 text-3xl font-bold text-white">
          Memproses Transaksi
        </h2>
        <p className="max-w-xs mb-12 text-center text-blue-100">
          Mohon tunggu sebentar, kami sedang mengkonfirmasi pesanan Anda...
        </p>

        {/* Progress Bar */}
        <div className="w-64 h-2 mb-8 overflow-hidden bg-white rounded-full bg-opacity-20">
          <div
            className="h-full transition-all duration-300 ease-out bg-white rounded-full"
            style={{ width: `${Math.min(loadingProgress, 100)}%` }}
          ></div>
        </div>

        {/* Progress Text */}
        <p className="text-sm text-white opacity-75">
          {Math.round(Math.min(loadingProgress, 100))}%
        </p>

        {/* Loading Steps */}
        <div className="mt-12 space-y-3">
          <div className="flex items-center gap-3 text-white">
            <svg
              className={`w-5 h-5 ${
                loadingProgress >= 33 ? "text-green-300" : "text-white opacity-30"
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm">Memvalidasi data pesanan</span>
          </div>

          <div className="flex items-center gap-3 text-white">
            <svg
              className={`w-5 h-5 ${
                loadingProgress >= 66 ? "text-green-300" : "text-white opacity-30"
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm">Memproses pembayaran</span>
          </div>

          <div className="flex items-center gap-3 text-white">
            <svg
              className={`w-5 h-5 ${
                loadingProgress >= 100 ? "text-green-300" : "text-white opacity-30"
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm">Mengonfirmasi pesanan</span>
          </div>
        </div>
      </div>
    );
  }

  // Conditional header messages based on status
  const getHeaderMessage = () => {
    const status = transactionData?.status;
    const messages = {
      pending: {
        title: "Pembayaran Menunggu",
        subtitle: "Mohon selesaikan pembayaran Anda",
      },
      settlement: {
        title: "Transaksi Berhasil!",
        subtitle: "Terima kasih telah memesan dengan Wild Track",
      },
      paid: {
        title: "Pembayaran Diterima!",
        subtitle: "Terima kasih telah memesan dengan Wild Track",
      },
      success: {
        title: "Pembayaran Diterima!",
        subtitle: "Terima kasih telah memesan dengan Wild Track",
      },
      expired: {
        title: "Transaksi Expired",
        subtitle: "Waktu pembayaran telah habis, silakan buat pesanan baru",
      },
      failed: {
        title: "Pembayaran Gagal",
        subtitle: "Transaksi tidak dapat diproses, silakan coba kembali",
      },
      cancelled: {
        title: "Transaksi Dibatalkan",
        subtitle: "Pesanan Anda telah dibatalkan",
      },
      refund: {
        title: "Refund Diproses",
        subtitle: "Dana akan dikembalikan ke rekening Anda",
      },
      partial_refund: {
        title: "Partial Refund",
        subtitle: "Sebagian dana akan dikembalikan ke rekening Anda",
      },
      chargeback: {
        title: "Chargeback",
        subtitle: "Terjadi permasalahan dengan pembayaran Anda",
      },
      partial_chargeback: {
        title: "Partial Chargeback",
        subtitle: "Terjadi permasalahan dengan sebagian pembayaran Anda",
      },
      authorize: {
        title: "Authorized",
        subtitle: "Pembayaran telah diotorisasi",
      },
      deny: {
        title: "Pembayaran Ditolak",
        subtitle: "Transaksi Anda ditolak oleh sistem",
      },
      capture: {
        title: "Pembayaran Tercapture",
        subtitle: "Transaksi berhasil diproses",
      },
    };

    return messages[status] || {
      title: "Status Transaksi",
      subtitle: "Transaksi Anda sedang diproses",
    };
  };

  const headerMessage = getHeaderMessage();

  // Determine icon color based on status
  const getHeaderIconColor = () => {
    const status = transactionData?.status;
    if (["settlement", "paid", "capture", "success"].includes(status)) return "bg-green-100 text-green-600";
    if (["pending", "authorize"].includes(status)) return "bg-blue-100 text-blue-600";
    if (["failed", "expired", "denied", "chargeback"].includes(status)) return "bg-red-100 text-red-600";
    if (["refund", "partial_refund"].includes(status)) return "bg-purple-100 text-purple-600";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className="min-h-screen pt-24 pb-12 bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-4xl px-4 mx-auto">
        {/* Success Header */}
        <div className="mb-12 text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full ${getHeaderIconColor()}`}>
            <svg
              className="w-10 h-10"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <h1 className="mb-3 text-4xl font-bold text-gray-900">
            {headerMessage.title}
          </h1>
          <p className="mb-2 text-lg text-gray-600">
            {headerMessage.subtitle}
          </p>
          <p className="text-gray-500">
            Nomor Transaksi: <span className="font-bold text-gray-900">{transactionData?.order_id}</span>
          </p>
        </div>

        {/* Status Info - Show if status is pending or other waiting status */}
        {["pending", "authorize"].includes(transactionData?.status) && (
          <div className="p-6 mb-8 border-l-4 border-blue-500 rounded bg-blue-50">
            <div className="flex gap-4">
              <div>
                <svg
                  className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zm-11-1h2v2H7V4zm2 4H7v2h2V8zm2-4h2v2h-2V4zm2 4h-2v2h2V8z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-blue-900">
                  ℹ️ Pembayaran Menunggu
                </h3>
                <p className="text-sm text-blue-800">
                  Mohon selesaikan pembayaran Anda dalam waktu yang telah ditentukan. Anda akan menerima notifikasi
                  ketika pembayaran berhasil diproses. Link pembayaran dikirim ke email Anda.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Info - Show if status is failed or expired */}
        {["failed", "expired", "cancelled", "deny"].includes(transactionData?.status) && (
          <div className="p-6 mb-8 border-l-4 border-red-500 rounded bg-red-50">
            <div className="flex gap-4">
              <div>
                <svg
                  className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h3 className="mb-2 font-bold text-red-900">
                  ⚠️ Transaksi Gagal
                </h3>
                <p className="text-sm text-red-800">
                  Transaksi Anda tidak dapat diproses. Silakan hubungi customer service kami atau coba lakukan pemesanan kembali.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Transaction Details Card */}
        <div className="p-8 mb-8 bg-white rounded-lg shadow-md">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">
            Detail Transaksi
          </h2>

          <div className="grid grid-cols-1 gap-6 pb-8 mb-8 border-b border-gray-200 md:grid-cols-3">
            {/* Transaction ID */}
            <div>
              <p className="mb-2 text-sm text-gray-600">Nama</p>
              <p className="font-bold text-gray-900 break-all">{transactionData?.name}</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-600">Email</p>
              <p className="font-bold text-gray-900 break-all">{transactionData?.email}</p>
            </div>
            
            <div>
              <p className="mb-2 text-sm text-gray-600">Nomor Transaksi</p>
              <p className="font-bold text-gray-900 break-all">{transactionData?.order_id}</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-600">Nomor Telepon/WA</p>
              <p className="font-bold text-gray-900 break-all">{transactionData?.phone}</p>
            </div>

            {/* Date & Time */}
            <div>
              <p className="mb-2 text-sm text-gray-600">Tanggal & Waktu</p>
              <p className="font-bold text-gray-900">
                {new Date(transactionData?.created_at).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            {/* Status */}
            <div>
              <p className="mb-2 text-sm text-gray-600">Status</p>
              <div className={`inline-block px-3 py-1 text-sm font-bold rounded-full ${currentStatus.color}`}>
                {currentStatus.label}
              </div>
            </div>
          </div>

          {/* Package Details */}
          {transactionData?.package_name ? (
            <div>
              <h3 className="mb-6 text-xl font-bold text-gray-900">
                Detail
              </h3>

              <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-gray-600">
                      {transactionData.package_name} x {transactionData.package_qty}
                    </p>
                    <p className="text-sm text-gray-600">
                      (
                      {transactionData.participants.map((participant, index) => (
                          <span key={index} className="text-sm text-gray-600">
                            {participant + (index < transactionData.participants.length - 1 ? ", " : "")}
                          </span>
                      ))}
                      : {transactionData.participants.length} orang)
                    </p>
                    <p className="mt-5 text-sm font-bold">
                      Checkin: {new Date(transactionData?.checkin).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-sm font-bold">
                      Checkout: {new Date(transactionData?.checkout).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <p className="text-gray-600">
                    {formatRupiah(transactionData.total)}
                  </p>
              </div>

              {/* Price Summary */}
              <div className="pt-8 mt-8 border-t border-gray-200">
                <div className="flex items-baseline justify-between">
                  <p className="text-gray-600">Total</p>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-secondary">
                      {formatRupiah(transactionData?.total)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <p className="text-gray-600">Tidak ada data paket yang tersedia</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className={`grid ${
          ["settlement", "paid", "capture"].includes(transactionData?.status)
            ? "grid-cols-1 md:grid-cols-1"
            : "grid-cols-1 md:grid-cols-1"
        } gap-4`}>

          <button
            onClick={handleBackHome}
            className="flex items-center justify-center gap-2 px-6 py-3 font-bold text-white transition duration-300 bg-gray-600 rounded-lg hover:bg-gray-700"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h3m10-11l2 3m-2-3V9m0 0a1 1 0 00-1-1h-4a1 1 0 00-1 1m4 0a1 1 0 001 1h3a1 1 0 001-1m-17 6a1 1 0 001 1h2a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h2a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h1"
              />
            </svg>
            Kembali Ke Home
          </button>
        </div>
      </div>
    </div>
  );
}
