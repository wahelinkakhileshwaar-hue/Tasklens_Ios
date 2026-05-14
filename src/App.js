import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  PermissionsAndroid,
  Platform,
  Linking,
} from 'react-native';
import StackNavigation from './navigation/StackNavigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { persistor, store } from './store/store';
import { PersistGate } from 'redux-persist/integration/react';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import { setFcmToken } from './store/auth/authSlice';
import { MenuProvider } from 'react-native-popup-menu';
import Toast from 'react-native-toast-message';
import messaging from '@react-native-firebase/messaging';

// ✅ CRITICAL: Background message handler MUST be set at top level, outside any component
// This is required by Firebase for handling notifications when app is in background/quit state
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage);
  // You can perform background tasks here like updating local storage, etc.
});

// Handle background notification events
notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification, pressAction } = detail;
  if (type === EventType.PRESS) {
    Linking.openURL('myapp://Notification');
  }
});

const queryClient = new QueryClient();

const App = () => {
  const requestPermission = async () => {
    if (Platform.OS === 'ios') {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        await getFcmTokenAndStore();
      }
    } else if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          await getFcmTokenAndStore();
        }
      } else {
        await getFcmTokenAndStore();
      }
    }
  };

  const getFcmTokenAndStore = async () => {
    try {
      await messaging().registerDeviceForRemoteMessages();
      await messaging().registerDeviceForRemoteMessages();
      const apns = await messaging().getAPNSToken();
      // console.log('APNS TOKEN:', apns);
      const token = await messaging().getToken();
      console.log('FCM Token:----', token);
      if (token) {
        store.dispatch(setFcmToken(token));
      }
    } catch (error) {
      console.log('Error getting FCM token:', error);
    }
  };

  const showLocalNotification = async (title, body) => {
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: 'default',
        smallIcon: 'ic_launcher',
      },
    });
  };

  const createChannel = async () => {
    await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });
  };

  useEffect(() => {
    requestPermission();
    createChannel();

    // Handle foreground messages
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      if (remoteMessage.notification) {
        showLocalNotification(
          remoteMessage.notification.title,
          remoteMessage.notification.body,
        );
      }
    });

    // Handle notification that opened app from background
    const unsubscribeOpened = messaging().onNotificationOpenedApp(
      remoteMessage => {
        console.log(
          'Notification caused app to open from background state:',
          remoteMessage.notification,
        );
      },
    );

    // Handle notification that opened app from quit state
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage.notification,
          );
        }
      });

    return () => {
      unsubscribe();
      unsubscribeOpened();
    };
  }, []);

  useEffect(() => {
    const handleOpenURL = event => {
      console.log('Opened from notification:', event.url);
    };
    const subscription = Linking.addEventListener('url', handleOpenURL);
    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <MenuProvider>
              <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }} edges={['left', 'right', 'bottom']}>
                <StackNavigation />
                <Toast />
              </SafeAreaView>
            </MenuProvider>
          </PersistGate>
        </Provider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
};

export default App;