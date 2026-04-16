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
import ScreenHeader from '../components/ScreenHeader';

export default function CambiarPasswordScreen({ navigation }) {
  const { changePassword } = useAuth();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [verActual, setVerActual] = useState(false);
  const [verNueva, setVerNueva] = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const nuevaRef = useRef(null);
  const confirmarRef = useRef(null);

  const handleGuardar = async () => {
    const errs = {};
    if (!actual) errs.actual = 'Ingresa tu contraseña actual';
    if (!nueva || nueva.length < 6) errs.nueva = 'Mínimo 6 caracteres';
    if (nueva === actual) errs.nueva = 'La nueva contraseña debe ser diferente';
    if (!confirmar) errs.confirmar = 'Confirma la nueva contraseña';
    else if (confirmar !== nueva) errs.confirmar = 'Las contraseñas no coinciden';
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;

    setCargando(true);
    const result = await changePassword(actual, nueva);
    setCargando(false);

    if (!result.success) {
      setErrores({ actual: result.error });
      return;
    }

    Alert.alert('Listo', 'Contraseña actualizada correctamente.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const inputContainerStyle = (campo, valor) => [
    styles.inputContainer,
    errores[campo] ? styles.inputError : (valor && !errores[campo] ? styles.inputOk : null),
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="Cambiar Contraseña"
        showBack
        onBack={() => navigation.goBack()}
        backgroundColor={colors.blue}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.descripcion}>
          Ingresa tu contraseña actual y luego la nueva contraseña.
        </Text>

        <View style={inputContainerStyle('actual', actual)}>
          <TextInput
            style={styles.input}
            placeholder="Contraseña actual"
            placeholderTextColor={colors.textLight}
            value={actual}
            onChangeText={(v) => { setActual(v); setErrores((p) => ({ ...p, actual: '' })); }}
            secureTextEntry={!verActual}
            returnKeyType="next"
            onSubmitEditing={() => nuevaRef.current?.focus()}
          />
          <TouchableOpacity onPress={() => setVerActual((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={verActual ? 'eye-off' : 'eye'} size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>
        {errores.actual ? <Text style={styles.errorTexto}>{errores.actual}</Text> : null}

        <View style={inputContainerStyle('nueva', nueva)}>
          <TextInput
            ref={nuevaRef}
            style={styles.input}
            placeholder="Nueva contraseña"
            placeholderTextColor={colors.textLight}
            value={nueva}
            onChangeText={(v) => { setNueva(v); setErrores((p) => ({ ...p, nueva: '' })); }}
            secureTextEntry={!verNueva}
            returnKeyType="next"
            onSubmitEditing={() => confirmarRef.current?.focus()}
          />
          <TouchableOpacity onPress={() => setVerNueva((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={verNueva ? 'eye-off' : 'eye'} size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>
        {errores.nueva ? <Text style={styles.errorTexto}>{errores.nueva}</Text> : null}

        <View style={inputContainerStyle('confirmar', confirmar)}>
          <TextInput
            ref={confirmarRef}
            style={styles.input}
            placeholder="Confirmar nueva contraseña"
            placeholderTextColor={colors.textLight}
            value={confirmar}
            onChangeText={(v) => { setConfirmar(v); setErrores((p) => ({ ...p, confirmar: '' })); }}
            secureTextEntry={!verConfirmar}
            returnKeyType="done"
            onSubmitEditing={handleGuardar}
          />
          <TouchableOpacity onPress={() => setVerConfirmar((v) => !v)} style={styles.eyeBtn}>
            <Ionicons name={verConfirmar ? 'eye-off' : 'eye'} size={20} color={colors.textLight} />
          </TouchableOpacity>
        </View>
        {errores.confirmar ? <Text style={styles.errorTexto}>{errores.confirmar}</Text> : null}

        <TouchableOpacity style={styles.btnGuardar} onPress={handleGuardar} disabled={cargando}>
          {cargando
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.btnGuardarText}>Guardar Contraseña</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 24 },
  descripcion: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 24,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
    marginBottom: 4,
  },
  inputError: { borderColor: '#E53935' },
  inputOk: { borderColor: '#43A047' },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },
  eyeBtn: { paddingHorizontal: 14 },
  errorTexto: { color: '#E53935', fontSize: 12, marginBottom: 10 },
  btnGuardar: {
    backgroundColor: colors.blue,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  btnGuardarText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});
