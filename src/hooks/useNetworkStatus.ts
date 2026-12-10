import { useNetInfo } from '@react-native-community/netinfo';

/** true only when we know there is no connection (unknown at start-up counts as online). */
export function useIsOffline(): boolean {
  const net = useNetInfo();
  return net.isConnected === false || net.isInternetReachable === false;
}
