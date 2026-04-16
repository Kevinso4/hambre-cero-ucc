/**
 * Servicio de datos Firestore
 * Usado por DataContext cuando USAR_FIREBASE = true
 *
 * Estructura de colecciones:
 *   /usuarios/{uid}          - perfil del usuario
 *   /transacciones/{autoId}  - historial de donaciones y solicitudes
 *   /noticias/{autoId}       - articulos y eventos
 *   /config/metaDonaciones   - { actual: number, meta: number }
 */

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  doc,
  getDoc,
  updateDoc,
  increment,
} from 'firebase/firestore';
import { db } from './firebase';

export const agregarTransaccion = async (uid, transaccion) => {
  await addDoc(collection(db, 'transacciones'), {
    ...transaccion,
    uid,
    fecha: new Date().toISOString(),
  });
};

export const obtenerHistorial = async (uid) => {
  const q = query(
    collection(db, 'transacciones'),
    where('uid', '==', uid),
    orderBy('fecha', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const obtenerNoticias = async () => {
  const q = query(
    collection(db, 'noticias'),
    orderBy('fecha', 'desc'),
    limit(10)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const obtenerMeta = async () => {
  const snap = await getDoc(doc(db, 'config', 'metaDonaciones'));
  return snap.exists() ? snap.data() : { actual: 0, meta: 10000 };
};

export const incrementarMeta = async (monto) => {
  await updateDoc(doc(db, 'config', 'metaDonaciones'), {
    actual: increment(Number(monto)),
  });
};
