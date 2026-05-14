import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type LocationPayload = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

export interface Spec extends TurboModule {
  startTracking(): void;
  stopTracking(): void;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeLocation');