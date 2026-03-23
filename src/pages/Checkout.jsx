import { useState, useEffect } from "react";
import { useAtrContext } from "../context/AtrContext";
import { Check, X } from "lucide-react";

const formatRupiah = (num) => {
  return "Rp " + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const MIDTRANS_CLIENT_KEY = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;
const API_URL = import.meta.env.VITE_API_URL;

export default function Checkout() {
  const { selectedTrip } = useAtrContext();
  const [isAgreed, setIsAgreed] = useState(false);
  const [termAndCondition, setTermAndCondition] = useState(false);

  const [customerDetails, setCustomerDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [ktpFile, setKtpFile] = useState(null);
  const [campMembers, setCampMembers] = useState([""]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSnapReady, setIsSnapReady] = useState(false);

  // Load Midtrans Snap.js
  useEffect(() => {
    const loadSnapScript = () => {
      return new Promise((resolve, reject) => {
        if (window.snap) {
          resolve(window.snap);
          return;
        }

        const script = document.createElement("script");
        script.src =
          "https://app.midtrans.com/snap/snap.js";
        script.setAttribute("data-client-key", MIDTRANS_CLIENT_KEY);
        script.async = true;

        script.onload = () => resolve(window.snap);
        script.onerror = reject;

        document.body.appendChild(script);
      });
    };

    loadSnapScript()
      .then(() => setIsSnapReady(true))
      .catch(() => {
        alert("Failed to load payment system.");
      });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleKtpChange = (e) => {
    setKtpFile(e.target.files[0]);
  };

  const handleMemberChange = (index, value) => {
    const updated = [...campMembers];
    updated[index] = value;
    setCampMembers(updated);
  };

  const addMember = () => {
    if (campMembers.length >= selectedTrip.maxCapacity) {
      alert("Max camp members reached.");
      return;
    }
    setCampMembers([...campMembers, ""]);
  };

  const removeMember = (index) => {
    const updated = campMembers.filter((_, i) => i !== index);
    setCampMembers(updated);
  };

  const checkout = async (e) => {
    e.preventDefault();

    if (!isSnapReady || !window.snap) {
      alert("Payment system is still loading.");
      return;
    }

    if (!ktpFile) {
      alert("Please upload KTP.");
      return;
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();

      formData.append("firstName", customerDetails.firstName);
      formData.append("lastName", customerDetails.lastName);
      formData.append("email", customerDetails.email);
      formData.append("phone", customerDetails.phone);

      formData.append("trip_id", selectedTrip.id);
      formData.append("trip_name", selectedTrip.name);
      formData.append("trip_price", selectedTrip.price);

      formData.append("file", ktpFile);

      campMembers.forEach((member, index) => {
        formData.append(`camp_members[${index}]`, member);
      });
      console.log(API_URL, MIDTRANS_CLIENT_KEY);
      const response = await fetch(
        API_URL + `transaction/create-transaction`,
        {
          method: "POST",
          body: formData,
          headers: {
            "Accept": "application/json"
          },
        }
      );

      if (!response.ok)
        throw new Error("Failed to create transaction");

      const data = await response.json();

      if (data.success && data.token) {
        window.snap.pay(data.token, {
          onSuccess: function (result) {
            window.location.href =
              result.finish_redirect_url;
          },
          onPending: function (result) {
            setIsProcessing(false);
            window.location.href =
              result.finish_redirect_url;
          },
          onError: function () {
            alert("Payment failed.");
            setIsProcessing(false);
          },
          onClose: function () {
            alert(
              "Link pembayaran dikirim ke email anda."
            );
            setIsProcessing(false);
            window.location.href = "/";
          },
        });
      } else {
        throw new Error("Transaction failed");
      }
    } catch (error) {
      alert(error.message);
      setIsProcessing(false);
    }
  };

  if (!selectedTrip || !selectedTrip.id) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-gray-50">
        <div className="max-w-6xl px-4 mx-auto">
          <div className="py-16 text-center">
            <h1 className="mb-4 text-3xl font-bold text-gray-900">
              Checkout
            </h1>
            <p className="text-lg text-gray-600">
              Please select a trip package first
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 bg-gray-50">
      <div className="max-w-6xl px-4 mx-auto">
        {!isSnapReady && (
          <div className="p-4 mb-4 text-center bg-yellow-100 border border-yellow-400 rounded">
            <p className="text-yellow-800">
              Loading payment system...
            </p>
          </div>
        )}

        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-gray-900">
            Checkout
          </h1>
          <p className="text-gray-600">
            Complete your booking details
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="p-8 bg-white rounded-lg shadow-md">
              <h2 className="mb-6 text-2xl font-bold text-gray-900">
                Customer Details
              </h2>

              <form onSubmit={checkout}>
                <div className="grid grid-cols-1 gap-6 mb-6 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      First Name{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      placeholder="firstname"
                      required
                      value={customerDetails.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 transition border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      Last Name{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      placeholder="lastname"
                      required
                      value={customerDetails.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 transition border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Email Address{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="email"
                    required
                    value={customerDetails.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 transition border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Phone Number/Whatsapp{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="phone number/whatsapp"
                    required
                    value={customerDetails.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 transition border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Upload KTP */}
                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    Upload KTP/SIM/Passport/Kitas{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf, image/heic,image/heic-sequence"
                    required
                    onChange={handleKtpChange}
                    className="w-full px-4 py-2 transition border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Orang dalam Tenda */}
                <div className="mb-8">
                  <label className="block mb-4 text-sm font-medium text-gray-700">
                    Camp Members{" "}
                  </label>

                  {campMembers.map((member, index) => (
                    <div key={index} className="flex gap-2 mb-3">
                      <input
                        type="text"
                        required
                        value={member}
                        onChange={(e) =>
                          handleMemberChange(
                            index,
                            e.target.value
                          )
                        }
                        placeholder={`Person ${
                          index + 1
                        }`}
                        className="w-full px-4 py-2 transition border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />

                      {campMembers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeMember(index)
                          }
                          className="px-3 py-2 text-white bg-red-500 rounded-lg"
                        >
                          -
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                        if (campMembers.length >= selectedTrip.maxCapacity) {
                            alert("Max camp members reached.");
                            return;
                        }
                        addMember();
                    }}
                    disabled={campMembers.length >= selectedTrip.maxCapacity}
                    className="px-4 py-2 text-white bg-blue-500 rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    + Tambah Orang
                  </button>
                </div>

                <div class="flex items-center space-x-3 mb-5">
                  <input type="checkbox" 
                    class="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 accent-blue-600 cursor-pointer" 
                    id="remember-me"
                    checked={isAgreed}
                  />
                  <label for="remember-me" class="text-sm font-medium text-gray-900 cursor-pointer select-none">
                    Saya telah menyetujui <span onClick={() => setTermAndCondition(true)} className="font-medium text-blue-600">Syarat dan Ketentuan</span> yang berlaku
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!isSnapReady || isProcessing || !isAgreed}
                  className="w-full px-4 py-3 font-bold text-white transition duration-300 btn-primary disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isProcessing
                    ? "Processing..."
                    : "Complete Booking"}
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar tetap sama */}
          <div className="lg:col-span-1">
            <div className="sticky p-8 bg-white rounded-lg shadow-md top-24">
              <h2 className="mb-6 text-2xl font-bold text-gray-900">
                Package Details
              </h2>

              {selectedTrip.image && (
                <div className="mb-6 overflow-hidden rounded-lg">
                  <img
                    src={selectedTrip.image}
                    alt={selectedTrip.name}
                    className="object-cover w-full h-48"
                  />
                </div>
              )}

              <div className="mb-6">
                <h3 className="mb-2 text-xl font-bold text-gray-900">
                  {selectedTrip.name}
                </h3>
                {selectedTrip.itinerary.map((highlight, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700 truncate" title={highlight}>{highlight}</span>
                    </div>
                ))}
              </div>

              <div className="mb-6">
                <p className="mb-2 text-sm text-gray-600">
                  Total Price
                </p>
                <span className="text-3xl font-bold text-secondary">
                  {formatRupiah(
                    selectedTrip.price
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {termAndCondition && (
                <div
                    className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center p-4 backdrop-blur-sm"
                    onClick={() => setTermAndCondition(false)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] md:max-h-[90vh] overflow-y-auto relative animate-fade-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6 md:p-8">
                            <button
                                onClick={() => setTermAndCondition(false)}
                                className="absolute p-2 text-gray-400 transition-colors top-4 right-4 hover:text-gray-600"
                            >
                                <X className="w-8 h-8" />
                            </button>

                            <div className="pr-12 mb-6">
                                <h2 className="mb-2 text-2xl font-bold md:text-3xl font-display">
                                   Syarat dan Ketentuan
                                </h2>
                                <p className="text-sm text-gray-600 md:text-base">
                                  Baca dengan seksama
                                </p>
                            </div>

                            <div>
                              <p className="text-sm font-bold md:text-base">
                                Syarat dan ketentuan :
                              </p>
                              <ol className="ml-5 text-sm text-gray-600 list-decimal md:text-base">
                                <li className="">
                                  Pastikan nama customer sama dengan identitas yang di upload
                                </li>
                                <li className="">
                                  Pastikan alamat email dan nomor hp aktif  karena notifikasi by email
                                </li>
                                <li className="">
                                  Pastikan jumlah camp member + nama sesuai sebelum klik complete booking (wajib tulis semua nama camp members termasuk nama peserta pemesan)
                                </li>
                                <li className="">
                                  Data yang diisikan wajib benar sebelum proses Checkout, maka pastikan semua terisi dengan benar
                                </li>
                                <li className="">
                                  E-Tiket resmi hanya dikirimkan oleh email wildtrackadventure@gmail.com dalam bentuk E-Voucher
                                </li>
                                <li className="">
                                  E-Tiket akan dikirimkan ke email yang digunakan pembeli pada saat transaksi setelah pembayaran transaksi anda sukses
                                </li>
                                <li className="">
                                  E-tiket / E-Voucher akan dikirimkan dalam waktu 5-10 menit setelah mebayaran berhasil
                                </li>
                                <li className="">
                                  Apabila terdapat masalah terkait pengiriman tiket , harap segera menghubungi kami melalui email wildtrackadventure@gmail.com
                                </li>
                                <li className="">
                                  E-tiket / kode booking tidak bisa di refund, kecuali di transfer ke client / peserta yang lain dengan konfirmasi melalui email : wildtrackadventure@gmail.com atau melalui official admin whatsapp : 082244308302
                                </li>
                              </ol>
                              <p className="mt-3 text-sm font-bold md:text-base">
                                Syarat dan ketentuan Checkin  :
                              </p>
                              <ol className="ml-5 text-sm text-gray-600 list-decimal md:text-base">
                                <li className="">
                                  Peserta checkin pada tgl 30 mei 2026 pkl 15.00 dengan menunjukkan E-Voucher
                                </li>
                                <li className="">
                                  Setelah menunjukkan E-Voucher peserta akan diberikan checkin card sebelum ke venue campsite
                                </li>
                                <li className="">
                                  Setelah sampai di venue campsite, tukarkan checkin card dengan kunci tenda dan selimut / Sleepingbag sesuai jumlah pax
                                </li>
                                <li className="">
                                  Jumlah camp members (peserta) harus sesuai dengan jumlah data yang diinput pada saat booking via website
                                </li>
                                <li className="">
                                  Dilarang menambah jumlah peserta melebihi kapasitas tenda yang sudah dipesan
                                </li>
                                <li className="">
                                  Dilarang membawa hewan peliharaan, benda tajam (pisau, gunting, jarum) ke dalam tenda
                                </li>
                                <li className="">
                                  Dilarang membawa barang elektronik high voltage (Sound, Rice Coocker, Hair dryer, Catok rambut dan setrika)
                                </li>
                              </ol>
                              <p className="mt-3 text-sm font-bold md:text-base">
                                Syarat dan ketentuan Checkout   :
                              </p>
                              <ol className="ml-5 text-sm text-gray-600 list-decimal md:text-base">
                                <li className="">
                                  Peserta checkout pada tgl 31 mei 2026 pkl 16.00 dengan mengembalikan kunci tenda dan selimut / Sleepinbag sesuai jumlah pax
                                </li>
                                <li className="">
                                  Pastikan barang bawaan yang berharga tidak ada yang tertinggal di dalam tenda
                                </li>
                                <li className="">
                                  Wajib mengembalikan semua alat seperti semula pada tempatnya sebelum melakukan checkout
                                </li>
                                <li className="">
                                  Barang yang tertinggal saat checkout akan diinfokan melaui whatsapp admin kantor, jika tidak ada konfirmasi sampai H+7 maka barang bukan tanggungjawab kami
                                </li>
                              </ol>
                            </div>

                            <div className="flex items-center mt-5 mb-3 space-x-3 col-md-12 col-lg-6">
                              <input type="checkbox" 
                                class="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 accent-blue-600 cursor-pointer" 
                                id="isAgree"
                                checked={isAgreed}
                                onChange={() => {
                                  setIsAgreed(!isAgreed)
                                  setTermAndCondition(false)
                                }}
                              />
                              <label for="isAgree" class="text-sm font-medium text-gray-900 cursor-pointer select-none">
                                Saya telah menyetujui Syarat dan Ketentuan yang berlaku
                              </label>
                            </div>
                        </div>
                    </div>
                </div>
            )}
    </div>
  );
}