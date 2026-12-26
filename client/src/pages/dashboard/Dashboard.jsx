import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import NotFound from '../NotFound';
import Bookings from '../Bookings';
import Saved from '../Saved';
import Calendar from '../Calendar';
import Notifications from '../Notifications';
import Profile from '../Profile';
import Admin from '../Admin';
import UserHome from './UserHome';
import OrgHome from './OrgHome';
import AdminHome from './AdminHome';
import OrgCreate from './OrgCreate';
import OrgEvents from './OrgEvents';
import OrgBookings from './OrgBookings';
import OrgRevenue from './OrgRevenue';
import Reports from './Reports';
import AdminUsers from './AdminUsers';
const VIEWS = {
  user: { '': <UserHome />, bookings: <Bookings />, saved: <Saved />, calendar: <Calendar embedded />, notifications: <Notifications />, profile: <Profile />, settings: <Profile /> },
  organizer: { '': <OrgHome />, create: <OrgCreate />, events: <OrgEvents />, bookings: <OrgBookings />, attendees: <OrgBookings mode="attendees" />, revenue: <OrgRevenue />, reports: <Reports role="organizer" />, settings: <Profile /> },
  admin: { '': <AdminHome />, users: <AdminUsers />, organizers: <AdminUsers organizersOnly />, create: <OrgCreate />, events: <OrgEvents />, bookings: <OrgBookings />, payments: <Admin />, revenue: <OrgRevenue />, attendees: <OrgBookings mode="attendees" />, reports: <Reports role="admin" />, settings: <Profile /> } };
// /dashboard and /dashboard/:section — shows the right dashboard for the signed-in role
export default function Dashboard() {
  const { section = '' } = useParams(), { user } = useAuth();
  if (!localStorage.getItem('ely_token')) return <Navigate to="/login" />;
  if (!user) return <p className="py-40 text-center">Loading your dashboard…</p>;
  const role = user.role === 'admin' ? 'admin' : user.role === 'organizer' ? 'organizer' : 'user', view = VIEWS[role][section];
  if (!view && ['create', 'events', 'revenue', 'attendees', 'reports'].includes(section)) return (
    <DashboardLayout role={role} section={section}>
      <div className="rounded-2xl border border-gold/30 bg-white p-8 text-center dark:bg-[#17223a]">
        <h1 className="text-2xl font-bold">For event organizers</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 dark:text-slate-300">Creating events, managing them and revenue reports need an organizer account. Ask us to upgrade yours.</p>
        <Link to="/contact" className="btn mt-6">Contact support</Link></div>
    </DashboardLayout>);
  if (!view) return <NotFound offset={false} message="That dashboard page doesn't exist." />;
  return <DashboardLayout role={role} section={section}>{view}</DashboardLayout>;
}
