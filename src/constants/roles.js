import BarChart from 'lucide-react-native/icons/chart-column';
import Clipboard from 'lucide-react-native/icons/clipboard-list';
import Truck from 'lucide-react-native/icons/truck';
import User from 'lucide-react-native/icons/user';
import Warehouse from 'lucide-react-native/icons/warehouse';

// `home` is missing until we build that role.
export const ROLES = [
  { id: 'driver', name: 'Driver', about: 'Trips, pickups, deliveries, POD', Icon: Truck, home: '/driver/start' },
  { id: 'dispatcher', name: 'Dispatcher', about: 'Assign trips, tracking, vehicle checks', Icon: Clipboard },
  { id: 'warehouse', name: 'Warehouse', about: 'Accept, scan, load, transfer cargo', Icon: Warehouse },
  { id: 'customer', name: 'Customer', about: 'Track shipments and requests', Icon: User },
  { id: 'management', name: 'Management', about: 'KPIs, approvals, billing', Icon: BarChart },
];
