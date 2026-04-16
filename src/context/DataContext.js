import { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { noticias as mockNoticias, metaDonaciones as mockMeta } from '../data/mockData';

export const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [historial, setHistorial] = useState([]);
  const [noticias, setNoticias] = useState(mockNoticias);
  const [metaDonaciones, setMetaDonaciones] = useState(mockMeta);

  useEffect(() => {
    const init = async () => {
      try {
        const datosMeta = await AsyncStorage.getItem('metaDonaciones');
        if (datosMeta) setMetaDonaciones(JSON.parse(datosMeta));
        const datosNoticias = await AsyncStorage.getItem('noticias_admin');
        if (datosNoticias) setNoticias(JSON.parse(datosNoticias));
      } catch (e) {}
    };
    init();
  }, []);

  const agregarNoticia = async (noticia) => {
    try {
      const nueva = { ...noticia, id: Date.now().toString() };
      const lista = [nueva, ...noticias];
      await AsyncStorage.setItem('noticias_admin', JSON.stringify(lista));
      setNoticias(lista);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo guardar la noticia.' };
    }
  };

  const editarNoticia = async (noticia) => {
    try {
      const lista = noticias.map((n) => (n.id === noticia.id ? noticia : n));
      await AsyncStorage.setItem('noticias_admin', JSON.stringify(lista));
      setNoticias(lista);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo editar la noticia.' };
    }
  };

  const eliminarNoticia = async (id) => {
    try {
      const lista = noticias.filter((n) => n.id !== id);
      await AsyncStorage.setItem('noticias_admin', JSON.stringify(lista));
      setNoticias(lista);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo eliminar la noticia.' };
    }
  };

  const cargarHistorial = async () => {
    try {
      const datos = await AsyncStorage.getItem('historial');
      setHistorial(datos ? JSON.parse(datos) : []);
    } catch (e) {
      setHistorial([]);
    }
  };

  const agregarDonacion = async (monto, metodo, nombreUsuario = 'Usuario') => {
    try {
      const fecha = new Date().toLocaleDateString('es-ES');
      const nueva = {
        id: Date.now().toString(),
        tipo: 'Donación',
        monto: `$${monto}`,
        estado: null,
        fecha,
      };
      const nuevaLista = [nueva, ...historial];
      await AsyncStorage.setItem('historial', JSON.stringify(nuevaLista));
      setHistorial(nuevaLista);

      const nuevaMeta = {
        ...metaDonaciones,
        actual: Math.min(metaDonaciones.actual + Number(monto), metaDonaciones.meta),
      };
      await AsyncStorage.setItem('metaDonaciones', JSON.stringify(nuevaMeta));
      setMetaDonaciones(nuevaMeta);

      // Guardar notificacion para el admin
      const notifRaw = await AsyncStorage.getItem('admin_notificaciones');
      const notifLista = notifRaw ? JSON.parse(notifRaw) : [];
      const nuevaNotif = {
        id: Date.now().toString(),
        tipo: 'donacion',
        usuario: nombreUsuario,
        monto: `$${monto}`,
        metodo,
        fecha,
        leida: false,
      };
      await AsyncStorage.setItem('admin_notificaciones', JSON.stringify([nuevaNotif, ...notifLista]));

      // Notificacion push local al admin
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '💛 Nueva Donación',
            body: `${nombreUsuario} donó $${monto} vía ${metodo}`,
            sound: true,
          },
          trigger: null,
        });
      } catch (_) {}

      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo registrar la donación.' };
    }
  };

  const agregarSolicitud = async ({ nombre, ubicacion, necesidades }) => {
    try {
      const nueva = {
        id: Date.now().toString(),
        tipo: 'Solicitud de ayuda',
        monto: null,
        estado: 'En revisión',
        fecha: new Date().toLocaleDateString('es-ES'),
      };
      const nuevaLista = [nueva, ...historial];
      await AsyncStorage.setItem('historial', JSON.stringify(nuevaLista));
      setHistorial(nuevaLista);
      const adminSol = await AsyncStorage.getItem('solicitudes_admin');
      const listaSol = adminSol ? JSON.parse(adminSol) : [];
      const nuevaSol = { nombre, ubicacion, necesidades, fecha: new Date().toLocaleDateString('es-ES') };
      await AsyncStorage.setItem('solicitudes_admin', JSON.stringify([nuevaSol, ...listaSol]));
      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo enviar la solicitud.' };
    }
  };

  return (
    <DataContext.Provider
      value={{ historial, noticias, metaDonaciones, cargarHistorial, agregarDonacion, agregarSolicitud, agregarNoticia, editarNoticia, eliminarNoticia }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
