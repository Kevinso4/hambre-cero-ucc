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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function VoluntariadoScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [diasSeleccionados, setDiasSeleccionados] = useState([]);
  const [motivacion, setMotivacion] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const toggleDia = (dia) => {
    setDiasSeleccionados((prev) =>
      prev.includes(dia) ? prev.filter((d) => d !== dia) : [...prev, dia]
    );
  };

  const validar = () => {
    const e = {};
    if (!nombre.trim()) e.nombre = 'El nombre es requerido';
    if (!telefono.trim()) e.telefono = 'El teléfono es requerido';
    if (!ciudad.trim()) e.ciudad = 'La ciudad es requerida';
    if (diasSeleccionados.length === 0) e.dias = 'Selecciona al menos un día';
    if (!motivacion.trim()) e.motivacion = 'Cuéntanos tu motivación';
    return e;
  };

  const handleEnviar = async () => {
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    setCargando(true);
    await new Promise((r) => setTimeout(r, 800));
    // Save volunteer data for admin
    const adminVol = await AsyncStorage.getItem('voluntarios_admin');
    const listaVol = adminVol ? JSON.parse(adminVol) : [];
    const nuevoVol = { nombre, telefono, ciudad, dias: diasSeleccionados, motivacion, fecha: new Date().toLocaleDateString('es-ES') };
    await AsyncStorage.setItem('voluntarios_admin', JSON.stringify([nuevoVol, ...listaVol]));
    setCargando(false);

    navigation.navigate('Confirmacion', { tipo: 'voluntariado' });
  };

  const inputStyle = (campo) => [
    styles.input,
    errores[campo] ? styles.inputError : null,
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="Ser Voluntario"
        emoji="🙌"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.descripcion}>
          Únete a nuestro equipo de voluntarios y ayuda a distribuir alimentos en tu comunidad. ¡Tu tiempo vale mucho!
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            style={inputStyle('nombre')}
            placeholder="Tu nombre"
            placeholderTextColor={colors.textLight}
            value={nombre}
            onChangeText={(v) => { setNombre(v); setErrores((p) => ({ ...p, nombre: '' })); }}
          />
          {errores.nombre ? <Text style={styles.errorTexto}>{errores.nombre}</Text> : null}

          <Text style={styles.label}>Teléfono</Text>
          <TextInput
            style={inputStyle('telefono')}
            placeholder="Tu número de teléfono"
            placeholderTextColor={colors.textLight}
            value={telefono}
            onChangeText={(v) => { setTelefono(v); setErrores((p) => ({ ...p, telefono: '' })); }}
            keyboardType="phone-pad"
          />
          {errores.telefono ? <Text style={styles.errorTexto}>{errores.telefono}</Text> : null}

          <Text style={styles.label}>Ciudad</Text>
          <TextInput
            style={inputStyle('ciudad')}
            placeholder="Tu ciudad"
            placeholderTextColor={colors.textLight}
            value={ciudad}
            onChangeText={(v) => { setCiudad(v); setErrores((p) => ({ ...p, ciudad: '' })); }}
          />
          {errores.ciudad ? <Text style={styles.errorTexto}>{errores.ciudad}</Text> : null}

          <Text style={styles.label}>Días disponibles</Text>
          <View style={styles.diasContainer}>
            {DIAS.map((dia) => (
              <TouchableOpacity
                key={dia}
                style={[styles.diaBtn, diasSeleccionados.includes(dia) && styles.diaBtnActivo]}
                onPress={() => { toggleDia(dia); setErrores((p) => ({ ...p, dias: '' })); }}
              >
                <Text style={[styles.diaBtnText, diasSeleccionados.includes(dia) && styles.diaBtnTextActivo]}>
                  {dia.slice(0, 3)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errores.dias ? <Text style={styles.errorTexto}>{errores.dias}</Text> : null}

          <Text style={styles.label}>¿Por qué quieres ser voluntario?</Text>
          <TextInput
            style={[inputStyle('motivacion'), styles.inputMultiline]}
            placeholder="Cuéntanos tu motivación..."
            placeholderTextColor={colors.textLight}
            value={motivacion}
            onChangeText={(v) => { setMotivacion(v); setErrores((p) => ({ ...p, motivacion: '' })); }}
            multiline
            numberOfLines={4}
          />
          {errores.motivacion ? <Text style={styles.errorTexto}>{errores.motivacion}</Text> : null}

          <TouchableOpacity style={styles.btnEnviar} onPress={handleEnviar} disabled={cargando}>
            {cargando
              ? <ActivityIndicator color={colors.white} />
              : <Text style={styles.btnEnviarText}>Enviar Solicitud</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 32 },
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
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6, marginTop: 4 },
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
  inputMultiline: { height: 90, textAlignVertical: 'top', marginBottom: 4 },
  errorTexto: { color: '#E53935', fontSize: 12, marginBottom: 8 },
  diasContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  diaBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.inputBg,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  diaBtnActivo: { backgroundColor: '#FFF8EC', borderColor: colors.primary },
  diaBtnText: { fontSize: 13, color: colors.textLight, fontWeight: '500' },
  diaBtnTextActivo: { color: colors.primary, fontWeight: '700' },
  btnEnviar: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  btnEnviarText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});
