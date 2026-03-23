import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';

import hero1 from '../../assets/images/home/hero-1.jpg';
import hero2 from '../../assets/images/home/hero-2.jpg';
import hero3 from '../../assets/images/home/hero-3.jpg';
import hero4 from '../../assets/images/home/hero-4.jpg';
import hero5 from '../../assets/images/home/hero-5.jpg';
import hero6 from '../../assets/images/home/hero-6.jpg';
import hero7 from '../../assets/images/home/hero-7.jpg';
import hero8 from '../../assets/images/home/hero-8.jpg';
import hero9 from '../../assets/images/home/hero-9.jpg';

const heroImages = [hero1, hero2, hero3, hero4, hero5, hero6, hero7, hero8, hero9];

const Hero = () => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    return (
        <section className="relative flex items-center justify-center h-screen overflow-hidden">
            {/* Background Image Carousel */}
            {heroImages.map((image, index) => (
                <div
                    key={index}
                    className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out ${index === currentImageIndex ? 'opacity-100' : 'opacity-0'
                        }`}
                    style={{
                        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${image})`,
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70"></div>
                </div>
            ))}

            {/* Content */}
            <div className="relative z-10 text-center text-white container-custom">
                <div data-aos="fade-up" data-aos-duration="1000">
                    <p className="mb-4 text-sm font-semibold text-secondary md:text-xl">
                        Welcome To Wild Track Adventure
                    </p>
                    <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl lg:text-7xl font-display">
                        Explore The Wild Beauty<br />
                        Of <span className="text-secondary">Indonesia</span>
                    </h1>
                    <p className="max-w-3xl mx-auto mb-10 text-lg text-gray-200 md:text-xl">
                        Discover pristine islands, majestic volcanoes, and hidden gems across the archipelago.
                        Your adventure of a lifetime starts here.
                    </p>
                </div>

                <div
                    className="flex flex-col items-center justify-center gap-4 sm:flex-row"
                    data-aos="fade-up"
                    data-aos-duration="1000"
                    data-aos-delay="200"
                >
                    <Link
                        to="/glamping/bookatr"
                        className="flex items-center space-x-2 btn-primary group"
                    >
                        <span>Book Your Trip</span>
                        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                        to="/destinations"
                        className="flex items-center space-x-2 text-white border-white btn-outline bg-white/10 backdrop-blur-sm hover:bg-white hover:text-gray-900"
                    >
                        <Play className="w-5 h-5" />
                        <span>View Open Trips</span>
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default Hero;
