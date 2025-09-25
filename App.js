import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Alert, Platform, TouchableOpacity } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';
import './firebase';

export default function App() {
  const [fcmToken, setFcmToken] = useState('');
  const [notificationCount, setNotificationCount] = useState(0);

  const requestUserPermissions = async () => {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Authorization status:', authStatus);
        return true;
      } else {
        console.log('Permission not granted');
        return false;
      }
    } catch (error) {
      console.log('Permission request error:', error);
      return false;
    }
  }

  const getFCMToken = async () => {
    try {
      const token = await messaging().getToken();
      console.log('FCM Token:', token);
      setFcmToken(token);
      return token;
    } catch (error) {
      console.log('Error getting FCM token:', error);
      return null;
    }
  }

  const setupMessageHandlers = () => {
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Message handled in the background!', remoteMessage);
    });

    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Foreground message:', remoteMessage);
      setNotificationCount(prev => prev + 1);
      Alert.alert(
        remoteMessage.notification?.title || 'New Message',
        remoteMessage.notification?.body || 'You have a new message'
      );
    });

    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('Notification caused app to open from background state:', remoteMessage.notification);
    });

    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('Notification caused app to open from quit state:', remoteMessage.notification);
        }
      })
      .catch(error => {
        console.log('Error getting initial notification:', error);
      });

    return unsubscribe;
  }

  useEffect(() => {
    const initializeMessaging = async () => {
      try {
        getApp();
        console.log('Firebase app is ready');

        const permissionGranted = await requestUserPermissions();
        
        if (permissionGranted) {
          await getFCMToken();
          const unsubscribe = setupMessageHandlers();
          
          messaging().onTokenRefresh(token => {
            console.log('FCM Token refreshed:', token);
            setFcmToken(token);
          });

          return unsubscribe;
        } else {
          console.log("Permission denied - can't get FCM token");
        }
      } catch (error) {
        console.log('Error initializing messaging:', error);
      }
    };

    let unsubscribe;
    initializeMessaging().then(unsub => {
      unsubscribe = unsub;
    });

    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>🚀 My Awesome App</Text>
      <Text style={styles.subtitle}>Firebase Push Notifications Ready!</Text>
      <StatusBar style="auto" />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 30,
  },
});