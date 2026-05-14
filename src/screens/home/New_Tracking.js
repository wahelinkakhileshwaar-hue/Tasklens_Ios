import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  Platform,
  RefreshControl,
  AppState,
  StatusBar,
} from 'react-native';

import { useQuery, useMutation } from '@tanstack/react-query';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BackgroundFetch from 'react-native-background-fetch';

import { useIsFocused, useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../store/store';

import { COLORS } from '../../utilities/Colors';
import { BaseURL } from '../../config';
import apiCall from '../../utilities/Helpers';

import { setAuthData } from '../../store/auth/authSlice';

import {
  startTracking,
  stopTracking,
  getPendingLocations,
  markLocationsSynced,
  clearAll,
} from '../../native/useNativeLocation';


// =======================================================

const HomeScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const appState = useRef(AppState.currentState);
  const [locations, setLocations] = useState([]);
  const [attendanceId, setAttendanceId] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState(false);

  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const userName = useAppSelector(state => state.auth.authData?.username);

  // =======================================================
  // 📍 LOAD FROM IOS SQLITE
  // =======================================================

  const loadData = async () => {
    try {
      console.log('📍 loadData() called');

      let rows = [];

      if (Platform.OS === 'ios') {
        rows = await getPendingLocations();
        console.log('📦 IOS SQLITE ROWS =>', rows);
      }

      if (Array.isArray(rows)) {
        setLocations(rows);
      } else {
        setLocations([]);
      }

    } catch (err) {
      console.error('❌ loadData error:', err);
      setLocations([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // =======================================================
  // 🌙 BACKGROUND FETCH
  // =======================================================

  const initializeBackgroundFetch = async () => {
    await BackgroundFetch.configure(
      {
        minimumInterval: 15,
        stopOnTerminate: false,
        startOnBoot: true,
        enableHeadless: true,
      },
      async taskId => {
        console.log('🌙 BG TASK RUNNING');

        try {
          if (Platform.OS === 'ios') {
            const rows = await getPendingLocations();

            if (rows?.length > 0) {
              await backendTrackingMutate({ locations: rows });
            }
          }
        } catch (e) {
          console.log('❌ BG ERROR', e);
        }

        BackgroundFetch.finish(taskId);
      },
      err => console.log('❌ BG config error', err),
    );
  };

  useEffect(() => {
    initializeBackgroundFetch();

    const sub = AppState.addEventListener('change', next => {
      appState.current = next;

      if (next === 'background') BackgroundFetch.start();
      if (next === 'active') BackgroundFetch.stop();
    });

    return () => sub.remove();
  }, []);

  // =======================================================
  // 🚀 SEND TO SERVER
  // =======================================================

  const { mutateAsync: backendTrackingMutate } = useMutation({
    mutationFn: ({ locations }) =>
      apiCall(
        '/iosTracking',
        {
          locations: locations.map(i => ({
            id: i.id,
            time: i.time,
            lat: i.lat,
            long: i.lng,
            speed: i.speed,
            accuracy: i.accuracy,
            atten_id: attendanceId,
          })),
        },
        token,
      ),

    onSuccess: (_, variables) => {
      console.log('✅ Sent to backend');

      const ids = variables.locations.map(i => i.id);

      if (ids.length) {
        markLocationsSynced(ids);
      }

      setLocations([]);
    },

    onError: err => {
      console.log('❌ SEND ERROR', err?.response?.data || err.message);
    },
  });

  // =======================================================
  // 📍 TRACKING CONTROL
  // =======================================================

//   useFocusEffect(
//     useCallback(() => {
//       if (checkInDate && !checkOutDate) {
//         console.log('🟢 JS calling startTracking()');
//         startTracking();
//         BackgroundFetch.start();
//       } else {
//         stopTracking();
//       }
//     }, [checkInDate, checkOutDate]),
//   );



// =======================================================
// 📍 TRACKING CONTROL (DEBUG MODE - FORCE START)
// =======================================================

useFocusEffect(
  useCallback(() => {
    console.log('🟢 DEBUG: forcing startTracking()');

    startTracking();
    BackgroundFetch.start();

    return () => {
      console.log('🛑 DEBUG: stopping tracking');
      stopTracking();
    };
  }, []),
);



  // =======================================================
  // 📡 DASHBOARD
  // =======================================================

  const fetchDashboardData = async () => {
    const res = await axios.get(`${BaseURL}/Home`, {
      headers: {
        authorization: token ? `Bearer ${token}` : '',
      },
    });

    dispatch(setAuthData(res.data.user));
    return res.data;
  };

  const { data: dashboardData, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardData,
  });

  useEffect(() => {
    if (dashboardData?.attendance?.attend_id) {
      setAttendanceId(dashboardData.attendance.attend_id.toString());
    }

    setCheckInDate(dashboardData?.attendance?.punch_in || '');
    setCheckOutDate(dashboardData?.attendance?.punch_out || '');
  }, [dashboardData]);

  // =======================================================
  // 🧹 CLEAR LOCAL DB
  // =======================================================

  const onClear = () => {
    if (Platform.OS === 'ios') {
      clearAll();
    }
    setLocations([]);
  };

  // =======================================================
  // 📱 UI
  // =======================================================

  return (
    <View style={{ flex: 1, backgroundColor: '#f2f4f7' }}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={refetch} />
        }
      >
        <View
          style={{
            backgroundColor: COLORS.primaryColor,
            padding: 20,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '600' }}>
            Welcome {userName || ''}
          </Text>
          <Text style={{ color: '#fff' }}>
            Native iOS Background Tracking Enabled
          </Text>
        </View>

        <View style={{ padding: 20 }}>
          <Text style={{ fontWeight: '600', marginBottom: 10 }}>
            Cached Locations : {locations.length}
          </Text>

          <TouchableOpacity
            onPress={loadData}
            style={{
              backgroundColor: '#333',
              padding: 14,
              borderRadius: 8,
              marginBottom: 10,
            }}
          >
            <Text style={{ color: '#fff', textAlign: 'center' }}>
              Reload SQLite
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onClear}
            style={{
              backgroundColor: '#cc0000',
              padding: 14,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: '#fff', textAlign: 'center' }}>
              Clear Local DB
            </Text>
          </TouchableOpacity>

          <View style={{ marginTop: 20 }}>
            {locations.map((l, idx) => (
              <View key={idx} style={{ marginBottom: 6 }}>
                <Text>
                  {l.lat},{l.lng} | {l.time} | {l.distance}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default HomeScreen;
