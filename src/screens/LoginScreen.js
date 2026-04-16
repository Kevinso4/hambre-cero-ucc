import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ navigation }) {
  const { login, loginBiometrico } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(false);
  const [biometriaActiva, setBiometriaActiva] = useState(false);

  const passwordRef = useRef(null);

  useEffect(() => {
    const checkBiometria = async () => {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      const inscrito = await LocalAuthentication.isEnrolledAsync();
      const activa = await AsyncStorage.getItem('biometria_activa');
      if (hardware && inscrito && activa === 'true') setBiometriaActiva(true);
    };
    checkBiometria();
  }, []);

  const validarEmail = (val) => {
    if (!val.trim()) return 'El correo es requerido';
    if (!emailRegex.test(val.trim())) return 'Correo no válido';
    return '';
  };

  const validarPassword = (val) => {
    if (!val) return 'La contraseña es requerida';
    if (val.length < 6) return 'Mínimo 6 caracteres';
    return '';
  };

  const handleChangeEmail = (val) => {
    setEmail(val);
    setErrorGeneral('');
    setErrores((prev) => ({ ...prev, email: validarEmail(val) }));
  };

  const handleChangePassword = (val) => {
    setPassword(val);
    setErrorGeneral('');
    setErrores((prev) => ({ ...prev, password: validarPassword(val) }));
  };

  const handleLogin = async () => {
    const eEmail = validarEmail(email);
    const ePassword = validarPassword(password);
    setErrores({ email: eEmail, password: ePassword });
    if (eEmail || ePassword) return;

    setCargando(true);
    const result = await login(email.trim(), password);
    setCargando(false);

    if (!result.success) {
      setErrorGeneral(result.error);
      return;
    }

    const hardware = await LocalAuthentication.hasHardwareAsync();
    const inscrito = await LocalAuthentication.isEnrolledAsync();
    const yaActiva = await AsyncStorage.getItem('biometria_activa');
    if (hardware && inscrito && !yaActiva) {
      Alert.alert(
        'Inicio rápido',
        '¿Quieres usar tu huella dactilar para entrar más rápido la próxima vez?',
        [
          { text: 'Ahora no', style: 'cancel' },
          {
            text: 'Activar',
            onPress: async () => {
              await AsyncStorage.setItem('biometria_activa', 'true');
              setBiometriaActiva(true);
            },
          },
        ]
      );
    }
  };

  const handleBiometria = async () => {
    const resultado = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirma tu identidad para entrar',
      fallbackLabel: 'Usar contraseña',
      cancelLabel: 'Cancelar',
    });
    if (resultado.success) {
      const result = await loginBiometrico();
      if (!result.success) setErrorGeneral(result.error);
    }
  };

  const inputContainerStyle = (campo, valor) => [
    styles.inputContainer,
    errores[campo] ? styles.inputContainerError : (valor && !errores[campo] ? styles.inputContainerOk : null),
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🍚</Text>
          </View>
          <Text style={styles.appName}>Hambre Cero</Text>
        </View>

        <Text style={styles.title}>Iniciar Sesión</Text>

        {/* Email */}
        <View style={inputContainerStyle('email', email)}>
          <TextInput
            style={styles.input}
            placeholder="Correo electrónico"
            placeholderTextColor={colors.textLight}
            value={email}
            onChangeText={handleChangeEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        </View>
        {errores.email ? <Text style={styles.errorTexto}>{errores.email}</Text> : null}

        {/* Contraseña */}
        <View style={inputContainerStyle('password', password)}>
          <TextInput
            ref={passwordRef}
            style={styles.input}
            placeholder="Contraseña"
            placeholderTextColor={colors.textLight}
            value={password}
            onChangeText={handleChangePassword}
            secureTextEntry={!verPassword}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
          />
          <TouchableOpacity onPress={() => setVerPassword((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={verPassword ? 'eye-off' : 'eye'} size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>
        {errores.password ? <Text style={styles.errorTexto}>{errores.password}</Text> : null}

        {/* Error general */}
        {errorGeneral ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color="#E53935" style={{ marginRight: 6 }} />
            <Text style={styles.errorBannerText}>{errorGeneral}</Text>
          </View>
        ) : null}

        <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin} disabled={cargando}>
          {cargando
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.btnPrimaryText}>Iniciar Sesión</Text>}
        </TouchableOpacity>

        {biometriaActiva && (
          <TouchableOpacity style={styles.btnBiometria} onPress={handleBiometria}>
            <Ionicons name="finger-print" size={22} color={colors.primary} />
            <Text style={styles.btnBiometriaText}>Entrar con huella dactilar</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={styles.linkText}>¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={[styles.linkText, { marginTop: 16 }]}>
            ¿No tienes cuenta?{' '}
            <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Crear cuenta</Text>
          </Text>
        </TouchableOpacity>

        <View style={styles.redesContainer}>
          <Text style={styles.redesLabel}>Síguenos</Text>
          <View style={styles.redesIconos}>
            <TouchableOpacity
              style={styles.redesBtn}
              onPress={() => Linking.openURL('https://instagram.com/hambrecero')}
            >
              <Ionicons name="logo-instagram" size={28} color="#E1306C" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.redesBtn}
              onPress={() => Linking.openURL('https://facebook.com/hambrecero')}
            >
              <Ionicons name="logo-facebook" size={28} color="#1877F2" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.redesBtn}
              onPress={() => Linking.openURL('https://tiktok.com/@hambrecero')}
            >
              <Ionicons name="logo-tiktok" size={28} color="#010101" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.redesBtn}
              onPress={() => Linking.openURL('https://wa.me/573053275615')}
            >
              <Ionicons name="logo-whatsapp" size={28} color="#25D366" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  logoContainer: { alignItems: 'center', marginBottom: 24 },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  logoEmoji: { fontSize: 42 },
  appName: { fontSize: 26, fontWeight: 'bold', color: colors.text },
  title: { fontSize: 20, fontWeight: '600', color: colors.text, marginBottom: 24 },
  inputContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
    marginBottom: 4,
  },
  inputContainerError: { borderColor: '#E53935' },
  inputContainerOk: { borderColor: '#43A047' },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },
  eyeBtn: { paddingHorizontal: 14 },
  errorTexto: { color: '#E53935', fontSize: 12, alignSelf: 'flex-start', marginBottom: 8 },
  errorBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#E53935',
  },
  errorBannerText: { color: '#E53935', fontSize: 13, flex: 1 },
  btnPrimary: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 12,
  },
  btnPrimaryText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
  btnBiometria: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    width: '100%',
    marginBottom: 12,
  },
  btnBiometriaText: { fontSize: 15, color: colors.primary, fontWeight: '600' },
  linkText: { fontSize: 14, color: colors.textLight, textAlign: 'center', marginBottom: 12 },
  redesContainer: { alignItems: 'center', marginTop: 24 },
  redesLabel: { fontSize: 12, color: colors.textLight, marginBottom: 12, letterSpacing: 0.5 },
  redesIconos: { flexDirection: 'row', gap: 16 },
  redesBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
