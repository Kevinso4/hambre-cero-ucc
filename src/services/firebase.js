/**
 * CONFIGURACION FIREBASE
 * =====================
 * 1. Ve a https://console.firebase.google.com
 * 2. Crea un proyecto nuevo o abre el tuyo
 * 3. Ve a Configuracion del proyecto > Tus apps > Agrega una app web
 * 4. Copia los valores de firebaseConfig y pegaelos aqui abajo
 * 5. En Firebase Console habilita:
 *    - Authentication > Sign-in method > Email/Password
 *    - Firestore Database > Crear base de datos (modo prueba al inicio)
 */

import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'TU_API_KEY',
  authDomain: 'TU_PROJECT.firebaseapp.com',
  projectId: 'TU_PROJECT_ID',
  storageBucket: 'TU_PROJECT.appspot.com',
  messagingSenderId: 'TU_SENDER_ID',
  appId: 'TU_APP_ID',
};

// Evitar re-inicializacion en hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
