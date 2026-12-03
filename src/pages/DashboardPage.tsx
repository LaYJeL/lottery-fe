import { features } from '../config/features';
import LegacyDashboardPage from './LegacyDashboardPage';
import { PointsDashboard } from '../components/dashboard/PointsDashboard';

/** Points dashboard by default; the legacy money dashboard only behind the flag (spec 11.6). */
const DashboardPage = () => (features.legacyMoney ? <LegacyDashboardPage /> : <PointsDashboard />);

export default DashboardPage;
