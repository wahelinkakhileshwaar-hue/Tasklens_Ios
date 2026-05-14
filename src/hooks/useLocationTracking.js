import { useEffect, useRef, useState, useCallback } from 'react';
import Geolocation from '@react-native-community/geolocation';
import BackgroundFetch from 'react-native-background-fetch';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../utilities/Helpers';
import { useAppSelector } from '../store/store';
import moment from 'moment';

const DISTANCE_THRESHOLD = 20; // meters - triggers location update API
const BACKGROUND_UPDATE_INTERVAL = 30000; // 30 seconds - update check in background

export const useLocationTracking = (onLocationUpdateBeyondThreshold) => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [distance, setDistance] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const watchId = useRef(null);
  const lastTrackedLocation = useRef(null);
  const lastApiCallLocation = useRef(null);
  const [accuracy, setAccuracy] = useState(null);
  const [speed, setSpeed] = useState(null);
  const [isMoving, setIsMoving] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const lastMovementAt = useRef(null);
  const idleTimer = useRef(null);
  const backgroundUpdateInterval = useRef(null);
  const isBackgroundTracking = useRef(false);
    const token = useAppSelector(state => state.auth.authData?.accessToken);

  const getDistance = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000;
  }, []);

const { mutateAsync: backendTrackingMutate } = useMutation({
  mutationFn: ({
    latitude,
    longitude,
    distance,
    timestamp,
    atten_id,
    speed,
    accuracy,
  }) =>
    apiCall(
      '/backendTracking',
      {
        time: moment(timestamp).format('YYYY-MM-DD HH:mm:ss'),
        lat: latitude,
        long: longitude,
        distance: distance || 0,
        atten_id,
        speed,
        accuracy,
      },
      token,
    ),
      onSuccess: res => {
        // console.log(res,'res--data----');
      },
      onError: async (error, variables) => {
        const message =
          error?.response?.data?.message || error?.message || 'Send failed';
      },
    });

const sendLocationUpdate = useCallback(
  async (location, dist, speed, accuracy) => {
    try {
      const res = await backendTrackingMutate({
        latitude: location.latitude,
        longitude: location.longitude,
        distance: dist,
        timestamp: new Date().toISOString(),
        atten_id: 525,
        speed,
        accuracy,
      });
      lastApiCallLocation.current = location;

      if (onLocationUpdateBeyondThreshold) {
        onLocationUpdateBeyondThreshold(location, dist);
      }
    } catch (error) {
      // console.error('❌ API failed:', error);
    }
  },
  [onLocationUpdateBeyondThreshold, backendTrackingMutate]
);


  const startTracking = useCallback(
    (onLocationUpdate) => {
      if (watchId.current !== null) {
        Geolocation.clearWatch(watchId.current);
      }

      watchId.current = Geolocation.watchPosition(
        position => {
          const newLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          const speed = position.coords.speed;
          const accuracy = position.coords.accuracy;
          setCurrentLocation(newLocation);
          setAccuracy(position.coords.accuracy ?? null);
          setSpeed(
            typeof position.coords.speed === 'number'
              ? position.coords.speed
              : null,
          );

          if (lastTrackedLocation.current) {
            const dist = getDistance(
              lastTrackedLocation.current.latitude,
              lastTrackedLocation.current.longitude,
              newLocation.latitude,
              newLocation.longitude,
            );
            setDistance(dist);
            const MOVEMENT_THRESHOLD = 5;

            if (dist >= MOVEMENT_THRESHOLD) {
              setIsMoving(true);
              setIsIdle(false);
              lastMovementAt.current = new Date();

              if (idleTimer.current) {
                clearTimeout(idleTimer.current);
                idleTimer.current = null;
              }
            } else {
              if (!idleTimer.current) {
                idleTimer.current = setTimeout(() => {
                  setIsIdle(true);
                  setIsMoving(false);

                  Geolocation.getCurrentPosition(
                    pos => {
                      const wakeLocation = {
                        latitude: pos.coords.latitude,
                        longitude: pos.coords.longitude,
                      };
                      setCurrentLocation(wakeLocation);
                      setAccuracy(pos.coords.accuracy ?? null);
                      setSpeed(
                        typeof pos.coords.speed === 'number'
                          ? pos.coords.speed
                          : null,
                      );
                    },
                    err => {
                      console.log('❌ Idle wake getCurrentPosition error:', err);
                    },
                    { enableHighAccuracy: true, timeout: 10000 },
                  );

                  idleTimer.current = null;
                }, 15 * 60 * 1000);
              }
            }

            if (dist >= DISTANCE_THRESHOLD) {
              sendLocationUpdate(newLocation, dist,speed,accuracy);
              lastTrackedLocation.current = newLocation;
            }
          } else {
            lastTrackedLocation.current = newLocation;
            lastApiCallLocation.current = newLocation;
            lastMovementAt.current = new Date();
          }

          if (onLocationUpdate) {
            onLocationUpdate(newLocation);
          }
        },
        error => console.log('❌ Location tracking error:', error),
        {
        enableHighAccuracy: true,
        distanceFilter: 5,      // 🔥 important
        interval: 3000,         // Android
        fastestInterval: 2000,  // Android
        showsBackgroundLocationIndicator: true, // iOS
        },
      );

      setIsTracking(true);
    },
    [getDistance, sendLocationUpdate],
  );

  const stopTracking = useCallback(() => {
    if (watchId.current !== null) {
      Geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    if (backgroundUpdateInterval.current) {
      clearInterval(backgroundUpdateInterval.current);
      backgroundUpdateInterval.current = null;
    }
    isBackgroundTracking.current = false;
    setIsTracking(false);
  }, []);

  const getBackgroundLocationUpdate = useCallback(async () => {
    return new Promise(resolve => {
      if (!isTracking) {
        resolve();
        return;
      }

      Geolocation.getCurrentPosition(
        position => {
          const newLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };

          setCurrentLocation(newLocation);
          setAccuracy(position.coords.accuracy ?? null);
          setSpeed(
            typeof position.coords.speed === 'number'
              ? position.coords.speed
              : null,
          );

          if (lastTrackedLocation.current) {
            const dist = getDistance(
              lastTrackedLocation.current.latitude,
              lastTrackedLocation.current.longitude,
              newLocation.latitude,
              newLocation.longitude,
            );
            setDistance(dist);
            if (dist >= DISTANCE_THRESHOLD) {
              sendLocationUpdate(newLocation, dist,speed,accuracy);
              lastTrackedLocation.current = newLocation;
            }
          } else {
            lastTrackedLocation.current = newLocation;
            lastApiCallLocation.current = newLocation;
          }

          resolve();
        },
        error => {
          // console.log('❌ [Background] Location update error:', error);
          resolve();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  }, [isTracking, getDistance, sendLocationUpdate]);

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  return {
    currentLocation,
    distance,
    accuracy,
    speed,
    isMoving,
    isIdle,
    isTracking,
    startTracking,
    stopTracking,
    getDistance,
    getBackgroundLocationUpdate,
  };
};
