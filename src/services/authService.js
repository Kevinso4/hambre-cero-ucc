/**
 * Servicio de autenticacion Firebase
 * Usado por AuthContext cuando USAR_FIREBASE = true
 */

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export const loginWithEmail = async (email, password) => {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, 'usuarios', cred.user.uid));
  return { uid: cred.user.uid, ...snap.data() };
};

export const registerWithEmail = async (nombre, email, password) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const perfil = {
    nombre,
    email,
    foto: null,
    creadoEn: new Date().toISOString(),
  };
  await setDoc(doc(db, 'usuarios', cred.user.uid), perfil);
  return { uid: cred.user.uid, ...perfil };
};

export const logoutFirebase = () => signOut(auth);

export const resetPasswordEmail = (email) => sendPasswordResetEmail(auth, email);

export const updatePerfilFirebase = async (uid, datos) => {
  await updateDoc(doc(db, 'usuarios', uid), datos);
};
