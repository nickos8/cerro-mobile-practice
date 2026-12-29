import Box from 'lucide-react-native/icons/box';
import CircleX from 'lucide-react-native/icons/circle-x';
import Clock from 'lucide-react-native/icons/clock';
import Info from 'lucide-react-native/icons/info';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import Wrench from 'lucide-react-native/icons/wrench';

export const INCIDENT_TYPES = [
  { id: 'breakdown', name: 'Breakdown', hint: "Engine won't start, flat tire, overheating…", Icon: Wrench },
  { id: 'accident', name: 'Accident', hint: 'What happened, anyone hurt, other vehicle plate…', Icon: TriangleAlert },
  { id: 'damage', name: 'Shipment damage', hint: 'Which pieces, how they were damaged…', Icon: Box },
  { id: 'delay', name: 'Delay', hint: 'Traffic, road closure, waiting at site…', Icon: Clock },
  { id: 'failed', name: 'Failed attempt', hint: 'Closed, no one to receive, wrong address…', Icon: CircleX },
  { id: 'other', name: 'Other', hint: 'Tell dispatch what happened…', Icon: Info },
];
