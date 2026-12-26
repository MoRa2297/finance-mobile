import { Redirect } from 'expo-router';
import { useSessionStatus } from '@/stores';
import { ROUTES } from '@/config/constants';

export default function Index() {
  const sessionStatus = useSessionStatus();

  if (sessionStatus === 'reading') return null;

  if (sessionStatus === 'signedIn') {
    return <Redirect href={ROUTES.HOME} />;
  }

  return <Redirect href={ROUTES.LOGIN} />;
}
