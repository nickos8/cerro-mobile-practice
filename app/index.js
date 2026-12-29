import { Redirect } from 'expo-router';
import { ROLES } from '../src/constants/roles';
import { useSession } from '../src/store/session';

// Shows nothing itself: it sends you to sign-in or to your role's home.
export default function Index() {
  const role = useSession((s) => s.role);
  const home = ROLES.find((r) => r.id === role)?.home;

  return <Redirect href={home ?? '/sign-in'} />;
}
