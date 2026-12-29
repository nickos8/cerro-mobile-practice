import Battery from 'lucide-react-native/icons/battery-medium';
import CircleDot from 'lucide-react-native/icons/circle-dot';
import Cog from 'lucide-react-native/icons/cog';
import Droplet from 'lucide-react-native/icons/droplet';
import Fuel from 'lucide-react-native/icons/fuel';
import Gauge from 'lucide-react-native/icons/gauge';
import Lightbulb from 'lucide-react-native/icons/lightbulb';
import LifeBuoy from 'lucide-react-native/icons/life-buoy';
import UserCheck from 'lucide-react-native/icons/user-check';
import Waves from 'lucide-react-native/icons/waves';

export const BLOWBAGETS = [
  { name: 'Battery', hint: 'Terminals tight, no leaks, starts', Icon: Battery },
  { name: 'Lights', hint: 'Head, brake, signal, hazard', Icon: Lightbulb },
  { name: 'Oil', hint: 'Engine oil level and leaks', Icon: Droplet },
  { name: 'Water', hint: 'Radiator and wiper fluid', Icon: Waves },
  { name: 'Brakes', hint: 'Pedal, parking brake', Icon: CircleDot },
  { name: 'Air', hint: 'Tire pressure incl. spare', Icon: Gauge },
  { name: 'Gas', hint: 'Fuel level for the trip', Icon: Fuel },
  { name: 'Engine', hint: 'Unusual noise, belts, warning lights', Icon: Cog },
  { name: 'Tires', hint: 'Tread, cuts, lug nuts', Icon: LifeBuoy },
  { name: 'Self', hint: 'Fit to drive, license, PPE', Icon: UserCheck },
];
