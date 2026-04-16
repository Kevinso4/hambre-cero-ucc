import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen({ navigation }) {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [cargando, setCargando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [errorEmail, setErrorEmail] = useState('');

  const handleEnviar = async () => {
    if (!email || !emailRegex.test(email)) {
      setErrorEmail('Por favor ingresa un correo válido.');
      return;
    }
    setErrorEmail('');
    setCargando(true);
    const result = await forgotPassword(email);
    setCargando(false);
    if (result.success) {
      setEnviado(true);
    } else {
      setErrorEmail(result.error);
    }
  };

  if (enviado) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.icon}>✅</Text>
          <Text style={styles.titulo}>¡Instrucciones enviadas!</Text>
          <Text style={styles.descripcion}>
            Si el correo <Text style={{ fontWeight: 'bold' }}>{email}</Text> existe en nuestro sistema,
            recibirás instrucciones para restablecer tu contraseña.
          </Text>
          <TouchableOpacity style={styles.btnEnviar} onPress={() => navigation.goBack()}>
            <Text style={styles.btnEnviarText}>Volver al inicio de sesión</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.icon}>🔒</Text>
        <Text style={styles.titulo}>¿Olvidaste tu contraseña?</Text>
        <Text style={styles.descripcion}>
          Ingresa tu correo y te enviaremos instrucciones para restablecerla.
        </Text>

        <TextInput
          style={[styles.input, errorEmail ? styles.inputError : null]}
          placeholder="Correo electrónico"
          placeholderTextColor={colors.textLight}
          value={email}
          onChangeText={(v) => { setEmail(v); setErrorEmail(''); }}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errorEmail ? <Text style={styles.errorTexto}>{errorEmail}</Text> : null}

        <TouchableOpacity style={styles.btnEnviar} onPress={handleEnviar} disabled={cargando}>
          {cargando
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.btnEnviarText}>Enviar instrucciones</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.linkVolver}>← Volver al inicio de sesión</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  icon: { fontSize: 52, marginBottom: 16 },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  descripcion: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 20,
  },
  input: {
    width: '100%',
    backgroundColor: colors.inputBg,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
    marginBottom: 4,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  inputError: { borderColor: '#E53935' },
  errorTexto: { color: '#E53935', fontSize: 12, alignSelf: 'flex-start', marginBottom: 8 },
  btnEnviar: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  btnEnviarText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
  linkVolver: { fontSize: 14, color: colors.primary },
});
