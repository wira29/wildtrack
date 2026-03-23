import heroBg from '../assets/images/services/hero-atr.jpeg';
import { Clock, Users, Star, Check, ArrowRight, Compass, MessageCircle, MapPin, Tag, X, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import paket1a from '../assets/images/services/paket-1a.jpeg';
import paket1b from '../assets/images/services/paket-1b.jpeg';
import paket2a from '../assets/images/services/paket-2a.jpeg';
import paket2b from '../assets/images/services/paket-2b.jpeg';
import paket3a from '../assets/images/services/paket-3a.jpeg';
import paket3b from '../assets/images/services/paket-3b.jpeg';
import paket4a from '../assets/images/services/paket-4a.jpeg';
import paket4b from '../assets/images/services/paket-4b.jpeg';
import { useAtrContext } from '../context/AtrContext';

const API_URL = import.meta.env.VITE_API_URL;

const atrPackages = [
    {
        id: 1,
        name: "Village Executive Package",
        tent: "VIP tent",
        capacity: "6-8 Pax",
        maxCapacity: 8,
        price: 1400000,
        // price: 10000,
        image: paket1a,
        image2: paket1b,
        itinerary: [
            "Good for 6-8 Pax",
            "VIP Tent",
            "Kasur busa, bantal & selimut",
            "Meja, kursi dan shelter dome",
            "Alat masak, makan & minum"
        ],
    },
    {
        id: 2,
        name: "Village Premium Package",
        tent: "Premium tent",
        capacity: "5-6 Pax",
        maxCapacity: 6,
        price: 1250000,
        // price: 10000,
        image: paket2a,
        image2: paket2b,
        itinerary: [
            "Good for 5-6 Pax",
            "VIP Tent",
            "Kasur busa, bantal & selimut",
            "Meja, kursi dan shelter dome",
            "Alat masak, makan & minum"
        ],
    },
    {
        id: 3,
        name: "Landy Package",
        tent: "VIP tent",
        capacity: "3-4 pack",
        maxCapacity: 4,
        price: 950000,
        // price: 10000,
        image: paket3a,
        image2: paket3b,
        itinerary: [
            "Good for 3-4 Pax",
            "VIP Tent",
            "Kasur busa, bantal & selimut",
            "MeJA dan kursi",
            "Alat masak, makan & minum"
        ],
    },
    {
        id: 4,
        name: "Dome Regular Package",
        tent: "Regular tent",
        capacity: "2-3 pack",
        maxCapacity: 3,
        price: 450000,
        // price: 10000,
        image: paket4a,
        image2: paket4b,
        itinerary: [
            "Good for 2-3 Pax",
            "Regular Tent",
            "Kasur busa, bantal & selimut",
            "Ground & toilet"
        ],
    }
]

const formatRupiah = (num) => {
    return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

const AtrPackage = () => {
    const navigate = useNavigate();
    const [selectedTrip, setSelectedTrip] = useState(null);
    const location = useLocation();
    const { setSelectedTrip: setSelectedTripContext } = useAtrContext();
    // Map package_name → { used, maxQuota }
    const [quotaMap, setQuotaMap] = useState({});

    useEffect(() => {
        window.scrollTo(0, 0);

        if (location.state?.tripId) {
            const tripToSelect = atrPackages.find(t => t.id === location.state.tripId);
            if (tripToSelect) {
                setSelectedTrip(tripToSelect);
                setSelectedTripContext(tripToSelect);
            }
        }
    }, [location.state]);

    // Fetch quota data
    useEffect(() => {
        (async () => {
            try {
                const res = await fetch(API_URL + "package-quota");
                if (!res.ok) return;
                const json = await res.json();
                const raw  = Array.isArray(json) ? json : (json.data ?? json.packages ?? []);
                // Build map keyed by package name
                const map = {};
                raw.forEach(p => {
                    const key = p.package_name ?? p.name ?? "";
                    map[key] = {
                        used:     p.used      ?? p.used_quota ?? 0,
                        maxQuota: p.maxQuota  ?? p.max_quota  ?? 0,
                    };
                });
                setQuotaMap(map);
            } catch {
                // Gagal fetch — semua tombol tetap aktif
            }
        })();
    }, []);

    const isQuotaFull = (packageName) => {
        const q = quotaMap[packageName];
        if (!q) return false;
        return q.used >= q.maxQuota;
    };

    return (
        <div className="min-h-screen">
            <section className="relative flex items-center justify-center h-64 md:h-96">
                <div className="absolute inset-0">
                    <div
                        className="absolute inset-0 bg-center bg-cover"
                        style={{
                            backgroundImage: `url(${heroBg})`,
                        }}
                    ></div>
                </div>
                <div className="relative z-10 text-center text-white container-custom">
                    {/* <h1 className="mb-4 text-4xl font-bold md:text-6xl font-display" data-aos="fade-up">
                        Alas Trail Run
                    </h1>
                    <p className="text-xl md:text-2xl" data-aos="fade-up" data-aos-delay="100">
                        Choose Your Perfect Adventure
                    </p> */}
                </div>
            </section>
            <section className="py-12 bg-gray-50">
                <div className="container-custom">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                        {atrPackages.map((trip, index) => {
                            const full = isQuotaFull(trip.name);
                            return (
                                <div
                                    key={trip.id}
                                    className="flex flex-col overflow-hidden bg-white shadow-lg rounded-2xl card-hover"
                                    data-aos="fade-up"
                                    data-aos-delay={index * 50}
                                >
                                    {/* Image */}
                                    <div className="relative h-64 overflow-hidden group">
                                        <div
                                            className="absolute inset-0 transition-transform duration-500 bg-center bg-cover group-hover:scale-110"
                                            style={{
                                                backgroundImage: `url('${trip.image}')`,
                                            }}
                                        ></div>
                                        <div className="overlay-gradient"></div>

                                        {/* Full badge */}
                                        {full && (
                                            <div className="absolute top-4 left-4 px-3 py-1.5 text-xs font-bold text-white bg-red-500 rounded-full shadow">
                                                Kuota Penuh
                                            </div>
                                        )}

                                        <div className="absolute px-4 py-2 font-bold rounded-full shadow-sm top-4 right-4 bg-white/90 backdrop-blur-sm text-secondary">
                                            {formatRupiah(trip.price)}
                                        </div>
                                        <div className="absolute bottom-4 left-6 right-6">
                                            <h3 className="mb-1 text-2xl font-bold leading-tight text-white md:text-3xl font-display">
                                                {trip.name}
                                            </h3>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="flex flex-col flex-1 p-8">
                                        {/* Trip Info */}
                                        <div className="flex items-center gap-4 pb-6 mb-6 overflow-x-auto text-sm text-gray-600 border-b border-gray-200 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <Users className="flex-shrink-0 w-4 h-4 text-secondary" />
                                                <span>Capacity {trip.capacity}</span>
                                            </div>
                                        </div>

                                        {/* Highlights */}
                                        <div className="mb-6">
                                            <h4 className="mb-3 text-lg font-bold text-gray-900">Packets:</h4>
                                            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                                {trip.itinerary.slice(0, 4).map((highlight, idx) => (
                                                    <div key={idx} className="flex items-start gap-2">
                                                        <Check className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                                                        <span className="text-sm text-gray-700 truncate" title={highlight}>{highlight}</span>
                                                    </div>
                                                ))}
                                                {trip.itinerary.length > 4 && (
                                                    <div className="text-sm italic text-gray-400 pl-7">
                                                        + {trip.itinerary.length - 4} more
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* View Details Button */}
                                        <button
                                            onClick={() => {
                                                setSelectedTripContext(trip);
                                                setSelectedTrip(trip);
                                            }}
                                            disabled={
                                                isQuotaFull(trip.name)
                                            }
                                            className="flex items-center justify-center w-full gap-2 mt-auto btn-primary group disabled:bg-gray-300 disabled:cursor-not-allowed"
                                        >
                                            <span>View Full Packets</span>
                                            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {selectedTrip && (
                <div
                    className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center p-4 backdrop-blur-sm"
                    onClick={() => setSelectedTrip(null)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] md:max-h-[90vh] overflow-y-auto relative animate-fade-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6 md:p-8">
                            <button
                                onClick={() => setSelectedTrip(null)}
                                className="absolute p-2 text-gray-400 transition-colors top-4 right-4 hover:text-gray-600"
                            >
                                <X className="w-8 h-8" />
                            </button>

                            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                                <div>
                                    <img src={selectedTrip.image2} alt="" className="w-full rounded-xl" />
                                </div>
                                <div>
                                    {selectedTrip.itinerary && selectedTrip.itinerary.length > 0 && (
                                        <div className="p-6 mb-8 border border-orange-100 bg-orange-50 rounded-xl">
                                            <h3 className="flex items-center gap-2 mb-4 text-lg font-bold text-orange-800 md:text-xl font-display">
                                                <AlertCircle className="w-5 h-5" />
                                                Packets
                                            </h3>
                                            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                {selectedTrip.itinerary.map((info, idx) => (
                                                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-800">
                                                        <div className="w-2 h-2 mt-2 bg-orange-400 rounded-full min-w-2"></div>
                                                        <span>{info}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Price & Book */}
                            <div className="flex flex-col items-center justify-between gap-4 pt-6 border-t border-gray-200 md:flex-row md:gap-0">
                                <div className="text-center md:text-left">
                                    <p className="mb-1 text-sm text-gray-500">Starting from</p>
                                    <div className="flex items-baseline justify-center gap-2 md:justify-start">
                                        <span className="text-3xl font-bold text-secondary">{formatRupiah(selectedTrip.price)}</span>
                                    </div>
                                </div>

                                {isQuotaFull(selectedTrip.name) ? (
                                    <div className="flex flex-col items-center w-full gap-1 md:w-auto">
                                        <button
                                            disabled
                                            className="flex items-center justify-center w-full gap-2 px-6 py-3 text-sm font-semibold text-white bg-gray-300 cursor-not-allowed rounded-xl md:w-auto"
                                        >
                                            <MessageCircle className="w-5 h-5" />
                                            Book Now
                                        </button>
                                        <p className="text-xs text-red-500">Kuota paket ini sudah penuh</p>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => navigate(`/checkout`)}
                                        className="flex items-center justify-center w-full gap-2 btn-primary md:w-auto"
                                    >
                                        <MessageCircle className="w-5 h-5" />
                                        Book Now
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AtrPackage;