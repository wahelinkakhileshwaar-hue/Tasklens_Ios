import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';


// =======================================================
// 📍 TYPES
// =======================================================

export type LocationRow = {
  id: number;
  lat: number;
  lng: number;
  accuracy: number;
  speed: number;
  timestamp: number;
  time: string;
};


// =======================================================
// 🧠 TURBO SPEC (MATCHES NativeLocationSpec.h)
// =======================================================

export interface Spec extends TurboModule {
  // Tracking
  startTracking(): void;
  stopTracking(): void;

  // SQLite pull model
  getPendingLocations(): Promise<LocationRow[]>;

  markLocationsSynced(ids: number[]): void;

  clearAll(): void;
}


// =======================================================
// 🚀 LOAD TURBO MODULE ONLY
// =======================================================

const NativeLocation =
  TurboModuleRegistry.getEnforcing<Spec>('NativeLocation');


// =======================================================
// 🔗 EXPORT SAFE WRAPPERS
// =======================================================

export const startTracking = () => {
  return NativeLocation.startTracking();
};

export const stopTracking = () => {
  return NativeLocation.stopTracking();
};

export const getPendingLocations = async (): Promise<LocationRow[]> => {
  return NativeLocation.getPendingLocations();
};

export const markLocationsSynced = (ids: number[]) => {
  return NativeLocation.markLocationsSynced(ids);
};

export const clearAll = () => {
  return NativeLocation.clearAll();
};

export default NativeLocation;
