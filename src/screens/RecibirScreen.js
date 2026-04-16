import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useData } from '../context/DataContext';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';
import FadeInView from '../components/FadeInView';

export default function RecibirScreen({ navigation }) {
  const { agregarSolicitud } = useData();
  const [nombre, setNombre] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [necesidades, setNecesidades] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const validar = {
    nombre: (v) => (!v.trim() ? 'El nombre es requerido' : ''),
    ubicacion: (v) => (!v.trim() ? 'La ubicación es requerida' : ''),
    necesidades: (v) => (!v.trim() ? 'Describe tus necesidades' : ''),
  };

  const handleChange = (campo, val, setter) => {
    setter(val);
    setErrores((prev) => ({ ...prev, [campo]: validar[campo](val) }));
  };

  const handleEnviar = async () => {
    const nuevosErrores = {
      nombre: validar.nombre(nombre),
      ubicacion: validar.ubicacion(ubicacion),
      necesidades: validar.necesidades(necesidades),
    };
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) return;

    setCargando(true);
    const result = await agregarSolicitud({ nombre, ubicacion, necesidades });
    setCargando(false);

    if (!result.success) {
      Alert.alert('Error', result.error);
      return;
    }

    navigation.navigate('Confirmacion', { tipo: 'solicitud' });
  };

  const inputStyle = (campo) => [
    styles.input,
    errores[campo] ? styles.inputError : ({ nombre, ubicacion, necesidades }[campo] && !errores[campo] ? styles.inputOk : null),
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader title="Recibir ayuda" emoji="🤲" />

      <FadeInView>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.descripcion}>
          Solicita ayuda alimentaria llenando el formulario con tu información y necesidades.
        </Text>

        <View style={styles.card}>
          <TextInput
            style={inputStyle('nombre')}
            placeholder="Nombre"
            placeholderTextColor={colors.textLight}
            value={nombre}
            onChangeText={(v) => handleChange('nombre', v, setNombre)}
          />
          {errores.nombre ? <Text style={styles.errorTexto}>{errores.nombre}</Text> : null}

          <TextInput
            style={inputStyle('ubicacion')}
            placeholder="Ubicación"
            placeholderTextColor={colors.textLight}
            value={ubicacion}
            onChangeText={(v) => handleChange('ubicacion', v, setUbicacion)}
          />
          {errores.ubicacion ? <Text style={styles.errorTexto}>{errores.ubicacion}</Text> : null}

          <TextInput
            style={[inputStyle('necesidades'), styles.inputMultiline]}
            placeholder={'Necesidades\n(ej: alimentos, apoyo, etc.)'}
            placeholderTextColor={colors.textLight}
            value={necesidades}
            onChangeText={(v) => handleChange('necesidades', v, setNecesidades)}
            multiline
            numberOfLines={3}
          />
          {errores.necesidades ? <Text style={styles.errorTexto}>{errores.necesidades}</Text> : null}

          <TouchableOpacity style={styles.btnEnviar} onPress={handleEnviar} disabled={cargando}>
            {cargando
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.btnEnviarText}>Enviar Solicitud</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.comoFunciona}>
          <Text style={styles.comoTitulo}>¿Cómo funciona?</Text>
          <Text style={styles.paso}>1. Completa el formulario con tus datos.</Text>
          <Text style={styles.paso}>2. Nuestro equipo revisará tu solicitud.</Text>
          <Text style={styles.paso}>3. Si cumples los requisitos, recibirás ayuda alimentaria.</Text>
        </View>

        <TouchableOpacity
          style={styles.btnVoluntario}
          onPress={() => navigation.navigate('Voluntariado')}
        >
          <Text style={styles.btnVoluntarioEmoji}>🙌</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.btnVoluntarioTitulo}>¿Quieres ser voluntario?</Text>
            <Text style={styles.btnVoluntarioSub}>Únete a nuestro equipo y ayuda en tu comunidad</Text>
          </View>
          <Text style={styles.btnVoluntarioFlecha}>→</Text>
        </TouchableOpacity>
      </ScrollView>
      </FadeInView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16 },
  descripcion: {
    fontSize: 15,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    marginBottom: 20,
  },
  input: {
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
  inputOk: { borderColor: '#43A047' },
  inputMultiline: { height: 80, textAlignVertical: 'top' },
  errorTexto: { color: '#E53935', fontSize: 12, marginBottom: 8 },
  btnEnviar: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  btnEnviarText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
  comoFunciona: { paddingHorizontal: 4 },
  comoTitulo: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 8 },
  paso: { fontSize: 13, color: colors.textLight, marginBottom: 6, lineHeight: 20 },
  btnVoluntario: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    elevation: 1,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  btnVoluntarioEmoji: { fontSize: 24, marginRight: 12 },
  btnVoluntarioTitulo: { fontSize: 14, fontWeight: '700', color: colors.text },
  btnVoluntarioSub: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  btnVoluntarioFlecha: { fontSize: 18, color: colors.primary, fontWeight: 'bold' },
});
