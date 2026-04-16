import { useState } from 'react';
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
  Alert,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EditProfileScreen({ navigation }) {
  const { usuario, updateProfile } = useAuth();
  const [nombre, setNombre] = useState(usuario?.nombre || '');
  const [email, setEmail] = useState(usuario?.email || '');
  const [foto, setFoto] = useState(usuario?.foto || null);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const validar = {
    nombre: (v) => (!v.trim() ? 'El nombre es requerido' : ''),
    email: (v) => (!v ? 'El correo es requerido' : !emailRegex.test(v) ? 'Correo no válido' : ''),
  };

  const handleChange = (campo, val, setter) => {
    setter(val);
    setErrores((prev) => ({ ...prev, [campo]: validar[campo](val) }));
  };

  const abrirFuente = async (fuente) => {
    const opciones = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 };
    let resultado;
    if (fuente === 'camara') {
      const permiso = await ImagePicker.requestCameraPermissionsAsync();
      if (!permiso.granted) { Alert.alert('Permiso requerido', 'Necesitamos acceso a tu cámara.'); return; }
      resultado = await ImagePicker.launchCameraAsync(opciones);
    } else {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) { Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería.'); return; }
      resultado = await ImagePicker.launchImageLibraryAsync(opciones);
    }
    if (!resultado.canceled) setFoto(resultado.assets[0].uri);
  };

  const handleSeleccionarFoto = () => {
    Alert.alert('Foto de perfil', '¿Cómo quieres cambiar tu foto?', [
      { text: '📷 Tomar foto', onPress: () => abrirFuente('camara') },
      { text: '🖼️ Elegir de galería', onPress: () => abrirFuente('galeria') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const handleGuardar = async () => {
    const nuevosErrores = {
      nombre: validar.nombre(nombre),
      email: validar.email(email),
    };
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) return;

    setCargando(true);
    const result = await updateProfile({ nombre, email, foto });
    setCargando(false);

    if (!result.success) {
      Alert.alert('Error', result.error);
      return;
    }

    Alert.alert('Listo', 'Perfil actualizado correctamente.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const inputStyle = (campo) => [
    styles.input,
    errores[campo] ? styles.inputError : ({ nombre, email }[campo] && !errores[campo] ? styles.inputOk : null),
  ];

  const iniciales = nombre
    ? nombre.split(' ').slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')
    : '?';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="Editar Perfil"
        showBack
        onBack={() => navigation.goBack()}
        backgroundColor={colors.blue}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.avatarContainer} onPress={handleSeleccionarFoto}>
          {foto
            ? <Image source={{ uri: foto }} style={styles.avatarFoto} />
            : (
              <View style={styles.avatarIniciales}>
                <Text style={styles.avatarInicialesText}>{iniciales}</Text>
              </View>
            )
          }
          <View style={styles.camaraBtn}>
            <Text style={styles.camaraEmoji}>📷</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.cambiarFotoLabel}>Toca para cambiar foto</Text>

        <TextInput
          style={inputStyle('nombre')}
          placeholder="Nombre"
          placeholderTextColor={colors.textLight}
          value={nombre}
          onChangeText={(v) => handleChange('nombre', v, setNombre)}
        />
        {errores.nombre ? <Text style={styles.errorTexto}>{errores.nombre}</Text> : null}

        <TextInput
          style={inputStyle('email')}
          placeholder="Correo electrónico"
          placeholderTextColor={colors.textLight}
          value={email}
          onChangeText={(v) => handleChange('email', v, setEmail)}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errores.email ? <Text style={styles.errorTexto}>{errores.email}</Text> : null}

        <TouchableOpacity style={styles.btnGuardar} onPress={handleGuardar} disabled={cargando}>
          {cargando
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.btnGuardarText}>Guardar Cambios</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 24, alignItems: 'center' },
  avatarContainer: { position: 'relative', marginBottom: 8 },
  avatarFoto: { width: 90, height: 90, borderRadius: 45 },
  avatarIniciales: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInicialesText: { fontSize: 32, fontWeight: 'bold', color: colors.white },
  camaraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.white,
    borderRadius: 14,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  camaraEmoji: { fontSize: 14 },
  cambiarFotoLabel: { fontSize: 13, color: colors.textLight, marginBottom: 24 },
  input: {
    width: '100%',
    backgroundColor: colors.white,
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
  inputOk: { borderColor: '#43A047' },
  errorTexto: { color: '#E53935', fontSize: 12, marginBottom: 8, alignSelf: 'flex-start' },
  btnGuardar: {
    width: '100%',
    backgroundColor: colors.blue,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  btnGuardarText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});
