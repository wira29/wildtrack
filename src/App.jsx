import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Destinations from './pages/Destinations';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import ScrollToTopButton from './components/common/ScrollToTopButton';
import WhatsAppButton from './components/common/WhatsAppButton';
import AtrPackage from './pages/AtrPackage';
import { AtrContextProvider } from './context/AtrContext';
import Checkout from './pages/Checkout';
import TransactionSuccess from './pages/TransactionSuccess';
import Login from './pages/Login';
import TransactionList from './pages/TransactionList';
import { GuestRoute, ProtectedRoute } from './middleware/RouteGuard';
import { AuthProvider } from './context/AuthContext';
import PackageQuota from './pages/PackageQuota';

// Scroll to top component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  useEffect(() => {
    // Initialize AOS
    AOS.init({
      duration: 1000,
      once: true,
      offset: 100,
      easing: 'ease-out',
    });
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <WhatsAppButton />
      <ScrollToTopButton />
      <AuthProvider>
      <Navbar />
        <AtrContextProvider>
        <div className="flex flex-col min-h-screen">
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home/>} />
              <Route path="/auth/login" element={<GuestRoute><Login/></GuestRoute>} />
              <Route path="/admin/transactions" element={<ProtectedRoute><TransactionList/></ProtectedRoute>} />
              <Route path="/admin/packages" element={<ProtectedRoute><PackageQuota/></ProtectedRoute>} />
              <Route path="/about" element={<About/>} />
              <Route path="/destinations" element={<Destinations/>} />
              <Route path="/gallery" element={<Gallery/>} />
              <Route path="/contact" element={<Contact/>} />
              <Route path="/glamping/bookatr" element={<AtrPackage/>} />
              <Route path="/checkout" element={<Checkout/>} />
              <Route path="/payment-success" element={<TransactionSuccess/>} />
              <Route path="*" element={<NotFound/>} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AtrContextProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
