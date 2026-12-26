import { Route, Routes, useLocation, Navigate } from 'react-router-dom';
import './components/theme.css';
import Navbar from './components/Navbar';
import ScrollEffects from './components/ScrollEffects';
import ServerStatus from './components/ServerStatus';
import Footer from './components/Footer';
import Home from './pages/Home';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import Login from './pages/Login';
import Bookings from './pages/Bookings';
import Planner from './pages/Planner';
import Services from './pages/Services';
import About from './pages/About';
import Contact from './pages/Contact';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Calendar from './pages/Calendar';
import Scan from './pages/Scan';
import NotFound from './pages/NotFound';
import Dashboard from './pages/dashboard/Dashboard';
import Categories from './pages/Categories';
import Saved from './pages/Saved';
import Register from './pages/Register';
import Legal from './pages/Legal';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
export default function App() {
  const { pathname } = useLocation();
  const bare = pathname === '/' || /^\/(login|register|forgot-password|reset-password|events|categories|about|calendar|services|contact|privacy|terms|cookies|bookings|planner|saved|profile|notifications|scan)$/.test(pathname) || /^\/events\/[^/]+$/.test(pathname);   // these start with a full-bleed dark area
  return (<>
    <ScrollEffects />
    <ServerStatus />
    <Navbar />
    <main className={`min-h-[70vh] ${bare ? '' : 'pt-28'}`}>
      <Routes>
        <Route path="/" element={<Home />} /><Route path="/events" element={<Events />} /><Route path="/events/:id" element={<EventDetails />} />
        <Route path="/login" element={<Login />} /><Route path="/bookings" element={<Bookings />} /><Route path="/planner" element={<Planner />} />
        <Route path="/services" element={<Services />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} /><Route path="/calendar" element={<Calendar />} /><Route path="/organizer" element={<Navigate to="/dashboard/events" replace />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="/dashboard/:section" element={<Dashboard />} /><Route path="/scan" element={<Scan />} /><Route path="/admin" element={<Navigate to="/dashboard/payments" replace />} /><Route path="/categories" element={<Categories />} /><Route path="/saved" element={<Saved />} /><Route path="/register" element={<Register />} /><Route path="/privacy" element={<Legal />} /><Route path="/terms" element={<Legal />} /><Route path="/cookies" element={<Legal />} /><Route path="/forgot-password" element={<ForgotPassword />} /><Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
  </>);
}
