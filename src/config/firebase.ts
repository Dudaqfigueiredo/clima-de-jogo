    import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

    // @ts-expect-error: declaração de tipos React Native ausente na resolução atual
    import { getReactNativePersistence } from 'firebase/auth';

    const firebaseConfig = {
    apiKey: "AIzaSyBKnGuC9Sa8Its0zt8LKdYPH2jf_q05_Fk",
    authDomain: "clima-de-jogo.firebaseapp.com",
    projectId: "clima-de-jogo",
    storageBucket: "clima-de-jogo.firebasestorage.app",
    messagingSenderId: "867145192600",
    appId: "1:867145192600:web:5592b265a3f293117d2ced"
    };

    export const app = initializeApp(firebaseConfig);

    export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
    });

    export const db = getFirestore(app);