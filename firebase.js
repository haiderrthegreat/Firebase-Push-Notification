import { initializeApp, getApps } from '@react-native-firebase/app';

const firebaseConfig = {
  projectId: 'fcmapp-1f83d',
  storageBucket: 'fcmapp-1f83d.firebasestorage.app',
  apiKey: 'AIzaSyC69M46bDvr-6Kbqy2qziDzzc5I1h2ZI7A',
  authDomain: 'fcmapp-1f83d.firebaseapp.com',
  messagingSenderId: '458985339742',
  appId: '1:458985339742:android:a01a55f3aec2af392aadcf',
};


if (getApps().length === 0) {
  initializeApp(firebaseConfig);
  console.log('Firebase initialized successfully');
} else {
  console.log('Firebase already initialized');
}

export default firebaseConfig;