import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { hashPassword } from '../utils/hash';

export const AuthContext = createContext(null);

const VERSION_KEY = 'app_version';
const CURRENT_VERSION = '2';

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const version = await AsyncStorage.getItem(VERSION_KEY);
        if (version !== CURRENT_VERSION) {
          await AsyncStorage.multiRemove(['usuario', 'sesion', 'historial']);
          await AsyncStorage.setItem(VERSION_KEY, CURRENT_VERSION);
        } else {
          const sesion = await AsyncStorage.getItem('sesion');
          const datos = await AsyncStorage.getItem('usuario');
          if (sesion && datos) setUsuario(JSON.parse(datos));
        }
      } catch (e) {
        // silent
      } finally {
        setCargandoAuth(false);
      }
    };
    init();
  }, []);

  const login = async (email, password) => {
    try {
      // Admin hardcoded account
      if (email === 'admin@hambrecero.org') {
        const hashed = await hashPassword(password);
        const ADMIN_HASH = await hashPassword('Admin2024!');
        if (hashed !== ADMIN_HASH) {
          return { success: false, error: 'Correo o contraseña incorrectos' };
        }
        const adminUser = { nombre: 'Administrador', email: 'admin@hambrecero.org', esAdmin: true, foto: null };
        await AsyncStorage.setItem('sesion', JSON.stringify({ email }));
        setUsuario(adminUser);
        return { success: true };
      }

      const datos = await AsyncStorage.getItem('usuario');
      if (!datos) return { success: false, error: 'No existe ninguna cuenta registrada' };
      const stored = JSON.parse(datos);
      const hashed = await hashPassword(password);
      if (stored.email !== email || stored.password !== hashed) {
        return { success: false, error: 'Correo o contraseña incorrectos' };
      }
      await AsyncStorage.setItem('sesion', JSON.stringify({ email }));
      setUsuario(stored);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Ocurrió un error al iniciar sesión.' };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('sesion');
    } catch (e) {
      // silent
    } finally {
      setUsuario(null);
    }
  };

  const loginBiometrico = async () => {
    try {
      const datos = await AsyncStorage.getItem('usuario');
      if (!datos) return { success: false, error: 'No hay cuenta guardada.' };
      const stored = JSON.parse(datos);
      await AsyncStorage.setItem('sesion', JSON.stringify({ email: stored.email }));
      setUsuario(stored);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Error al iniciar sesión.' };
    }
  };

  const register = async (nombre, email, password) => {
    try {
      const hashed = await hashPassword(password);
      const perfil = { nombre, email, password: hashed, foto: null, fechaRegistro: new Date().toISOString() };
      await AsyncStorage.setItem('usuario', JSON.stringify(perfil));
      await AsyncStorage.setItem('sesion', JSON.stringify({ email }));
      setUsuario(perfil);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo crear la cuenta. Intenta de nuevo.' };
    }
  };

  const updateProfile = async (datos) => {
    try {
      const current = await AsyncStorage.getItem('usuario');
      const currentObj = current ? JSON.parse(current) : {};
      const updated = { ...currentObj, ...datos };
      await AsyncStorage.setItem('usuario', JSON.stringify(updated));
      setUsuario(updated);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo guardar el perfil.' };
    }
  };

  const changePassword = async (passwordActual, passwordNueva) => {
    try {
      const datos = await AsyncStorage.getItem('usuario');
      if (!datos) return { success: false, error: 'No hay sesión activa.' };
      const stored = JSON.parse(datos);
      const hashedActual = await hashPassword(passwordActual);
      if (stored.password !== hashedActual) {
        return { success: false, error: 'La contraseña actual es incorrecta.' };
      }
      const hashedNueva = await hashPassword(passwordNueva);
      const updated = { ...stored, password: hashedNueva };
      await AsyncStorage.setItem('usuario', JSON.stringify(updated));
      setUsuario(updated);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'No se pudo cambiar la contraseña.' };
    }
  };

  const forgotPassword = async (email) => {
    // En modo demo siempre retorna exito
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{ usuario, cargandoAuth, login, logout, register, updateProfile, forgotPassword, changePassword, loginBiometrico }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
