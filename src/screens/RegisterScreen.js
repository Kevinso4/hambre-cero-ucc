import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validar = {
  nombre: (v) => (!v.trim() ? 'El nombre es requerido' : ''),
  email: (v) => (!v.trim() ? 'El correo es requerido' : !emailRegex.test(v.trim()) ? 'Correo no válido' : ''),
  password: (v) => (!v ? 'La contraseña es requerida' : v.length < 6 ? 'Mínimo 6 caracteres' : ''),
  confirmPassword: (v, pw) => (!v ? 'Confirma tu contraseña' : v !== pw ? 'Las contraseñas no coinciden' : ''),
};

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [verConfirm, setVerConfirm] = useState(false);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const handleRegister = async () => {
    const nuevosErrores = {
      nombre: validar.nombre(nombre),
      email: validar.email(email),
      password: validar.password(password),
      confirmPassword: validar.confirmPassword(confirmPassword, password),
    };
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) return;

    setCargando(true);
    const result = await register(nombre.trim(), email.trim(), password);
    setCargando(false);

    if (!result.success) {
      Alert.alert('Error', result.error);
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

        <Text style={styles.title}>Crear Cuenta</Text>

        {/* Nombre */}
        <View style={inputContainerStyle('nombre', nombre)}>
          <TextInput
            style={styles.input}
            placeholder="Nombre"
            placeholderTextColor={colors.textLight}
            value={nombre}
            onChangeText={(v) => { setNombre(v); setErrores((p) => ({ ...p, nombre: validar.nombre(v) })); }}
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
          />
        </View>
        {errores.nombre ? <Text style={styles.errorTexto}>{errores.nombre}</Text> : null}

        {/* Email */}
        <View style={inputContainerStyle('email', email)}>
          <TextInput
            ref={emailRef}
            style={styles.input}
            placeholder="Correo electrónico"
            placeholderTextColor={colors.textLight}
            value={email}
            onChangeText={(v) => { setEmail(v); setErrores((p) => ({ ...p, email: validar.email(v) })); }}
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
            onChangeText={(v) => {
              setPassword(v);
              setErrores((p) => ({
                ...p,
                password: validar.password(v),
                confirmPassword: validar.confirmPassword(confirmPassword, v),
              }));
            }}
            secureTextEntry={!verPassword}
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
          />
          <TouchableOpacity onPress={() => setVerPassword((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={verPassword ? 'eye-off' : 'eye'} size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>
        {errores.password ? <Text style={styles.errorTexto}>{errores.password}</Text> : null}

        {/* Confirmar contraseña */}
        <View style={inputContainerStyle('confirmPassword', confirmPassword)}>
          <TextInput
            ref={confirmRef}
            style={styles.input}
            placeholder="Confirmar contraseña"
            placeholderTextColor={colors.textLight}
            value={confirmPassword}
            onChangeText={(v) => {
              setConfirmPassword(v);
              setErrores((p) => ({ ...p, confirmPassword: validar.confirmPassword(v, password) }));
            }}
            secureTextEntry={!verConfirm}
            returnKeyType="done"
            onSubmitEditing={handleRegister}
          />
          <TouchableOpacity onPress={() => setVerConfirm((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={verConfirm ? 'eye-off' : 'eye'} size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>
        {errores.confirmPassword ? <Text style={styles.errorTexto}>{errores.confirmPassword}</Text> : null}

        <TouchableOpacity style={styles.btnPrimary} onPress={handleRegister} disabled={cargando}>
          {cargando
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.btnPrimaryText}>Crear Cuenta</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkYaTengo}>Ya tengo cuenta</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Terminos')} style={styles.linkTerminos}>
          <Text style={styles.linkTerminosTexto}>
            Al crear tu cuenta aceptas nuestros{' '}
            <Text style={styles.linkTerminosEnfasis}>Términos y Política de Privacidad</Text>
          </Text>
        </TouchableOpacity>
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  logoEmoji: { fontSize: 38 },
  appName: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 24 },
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
  btnPrimary: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  btnPrimaryText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
  linkYaTengo: { fontSize: 15, color: colors.primary, fontWeight: '600' },
  linkTerminos: { marginTop: 16, paddingHorizontal: 8 },
  linkTerminosTexto: { fontSize: 11, color: colors.textLight, textAlign: 'center', lineHeight: 16 },
  linkTerminosEnfasis: { color: colors.primary, fontWeight: '600' },
});
