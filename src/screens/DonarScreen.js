import { useState } from 'react';
import * as Haptics from 'expo-haptics';
import * as StoreReview from 'expo-store-review';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FadeInView from '../components/FadeInView';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Linking,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';

const MONTOS_RAPIDOS = [7, 10, 20, 50];

const BANCOLOMBIA_CUENTA = '912-957951-29';
const NEQUI_NUMERO = '305 327 5615';
const PAYPAL_EMAIL = 'kevin-ayaso@hotmail.com';

const metodosPago = [
  {
    id: 'tarjeta',
    label: 'Tarjeta de Crédito / Débito',
    subtitulo: 'Visa, Mastercard — pago seguro vía PayPal',
    emoji: '💳',
  },
  {
    id: 'paypal',
    label: 'PayPal',
    subtitulo: PAYPAL_EMAIL,
    emoji: '🅿️',
  },
  {
    id: 'bancolombia',
    label: 'Bancolombia / Nequi',
    subtitulo: 'Transferencia o Nequi',
    emoji: '🏦',
  },
  {
    id: 'davivienda',
    label: 'Davivienda',
    subtitulo: 'Próximamente',
    emoji: '🏧',
    proximamente: true,
  },
  {
    id: 'bbva',
    label: 'BBVA',
    subtitulo: 'Próximamente',
    emoji: '🏧',
    proximamente: true,
  },
  {
    id: 'bogota',
    label: 'Banco de Bogotá',
    subtitulo: 'Próximamente',
    emoji: '🏧',
    proximamente: true,
  },
  {
    id: 'nacion',
    label: 'Banco de la Nación',
    subtitulo: 'Próximamente',
    emoji: '🏧',
    proximamente: true,
  },
];

export default function DonarScreen({ navigation }) {
  const { agregarDonacion } = useData();
  const { usuario } = useAuth();
  const [monto, setMonto] = useState('');
  const [metodoSeleccionado, setMetodoSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [modalBancolombia, setModalBancolombia] = useState(false);

  const pedirRating = async () => {
    try {
      const ratingPedido = await AsyncStorage.getItem('rating_pedido');
      if (!ratingPedido) {
        const histData = await AsyncStorage.getItem('historial');
        const lista = histData ? JSON.parse(histData) : [];
        const totalDonaciones = lista.filter((h) => h.tipo === 'Donación').length;
        if (totalDonaciones >= 3) {
          await AsyncStorage.setItem('rating_pedido', 'true');
          const disponible = await StoreReview.isAvailableAsync();
          if (disponible) StoreReview.requestReview();
        }
      }
    } catch (_) {}
  };

  const copiar = async (texto, label) => {
    await Clipboard.setStringAsync(texto);
    Alert.alert('Copiado', `${label} copiado al portapapeles.`);
  };

  const handleDonar = async () => {
    if (!monto || isNaN(Number(monto)) || Number(monto) <= 0) {
      Alert.alert('Error', 'Por favor ingresa un monto válido.');
      return;
    }
    if (!metodoSeleccionado) {
      Alert.alert('Error', 'Por favor selecciona un método de pago.');
      return;
    }

    const metodo = metodosPago.find((m) => m.id === metodoSeleccionado);

    if (metodo?.proximamente) {
      Alert.alert('Próximamente', 'Este método de pago estará disponible pronto. ¡Gracias por tu interés!');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (metodoSeleccionado === 'paypal') {
      Linking.openURL(
        `https://www.paypal.com/send?recipient=${encodeURIComponent(PAYPAL_EMAIL)}&amount=${monto}&currencyCode=USD`
      );
      return;
    }

    if (metodoSeleccionado === 'tarjeta') {
      Linking.openURL(
        `https://www.paypal.com/donate/?business=${encodeURIComponent(PAYPAL_EMAIL)}&amount=${monto}&currency_code=USD&item_name=${encodeURIComponent('Donacion Hambre Cero')}`
      );
      return;
    }

    if (metodoSeleccionado === 'bancolombia') {
      setModalBancolombia(true);
      return;
    }
  };

  const confirmarPagoBancolombia = async () => {
    setModalBancolombia(false);
    setCargando(true);
    const result = await agregarDonacion(monto, 'Bancolombia / Nequi', usuario?.nombre);
    setCargando(false);

    if (!result.success) {
      Alert.alert('Error', result.error);
      return;
    }

    await pedirRating();
    navigation.navigate('Confirmacion', {
      tipo: 'donacion',
      monto: `$${monto}`,
      metodo: 'Bancolombia / Nequi',
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader title="Donar" emoji="🍚" />

      <FadeInView>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.descripcion}>
            Con tu donación, ayudamos a llevar alimentos a quienes más lo necesitan.
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Cantidad a Donar</Text>

            <View style={styles.montosRapidos}>
              {MONTOS_RAPIDOS.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.montoBtn, monto === String(m) && styles.montoBtnActivo]}
                  onPress={() => setMonto(String(m))}
                >
                  <Text style={[styles.montoBtnText, monto === String(m) && styles.montoBtnTextActivo]}>
                    ${m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Otro monto ($)"
              placeholderTextColor={colors.textLight}
              value={monto}
              onChangeText={setMonto}
              keyboardType="numeric"
            />

            <Text style={styles.seccionLabel}>Método de pago</Text>

            {metodosPago.map((metodo) => (
              <TouchableOpacity
                key={metodo.id}
                style={[
                  styles.metodoPago,
                  metodoSeleccionado === metodo.id && styles.metodoPagoActivo,
                  metodo.proximamente && styles.metodoPagoProximo,
                ]}
                onPress={() => !metodo.proximamente && setMetodoSeleccionado(metodo.id)}
                activeOpacity={metodo.proximamente ? 0.5 : 0.7}
              >
                <Text style={styles.metodoPagoEmoji}>{metodo.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[
                    styles.metodoPagoLabel,
                    metodoSeleccionado === metodo.id && styles.metodoPagoLabelActivo,
                    metodo.proximamente && styles.metodoPagoLabelProximo,
                  ]}>
                    {metodo.label}
                  </Text>
                  <Text style={styles.metodoPagoSub}>{metodo.subtitulo}</Text>
                </View>
                {metodo.proximamente && (
                  <View style={styles.badgeProximo}>
                    <Text style={styles.badgeProximoText}>Pronto</Text>
                  </View>
                )}
                {metodoSeleccionado === metodo.id && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={styles.btnDonar} onPress={handleDonar} disabled={cargando}>
              {cargando
                ? <ActivityIndicator color={colors.white} />
                : <Text style={styles.btnDonarText}>Donar{monto ? ` $${monto}` : ''}</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </FadeInView>

      {/* Modal Bancolombia / Nequi */}
      <Modal visible={modalBancolombia} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitulo}>Datos para transferencia</Text>
            <Text style={styles.modalSub}>
              Realiza tu donación de <Text style={{ fontWeight: 'bold', color: colors.primary }}>${monto}</Text> a cualquiera de estas cuentas:
            </Text>

            {/* Bancolombia */}
            <View style={styles.cuentaCard}>
              <View style={styles.cuentaHeader}>
                <Text style={styles.cuentaEmoji}>🏦</Text>
                <Text style={styles.cuentaNombre}>Bancolombia</Text>
              </View>
              <Text style={styles.cuentaTipo}>Cuenta de Ahorros</Text>
              <View style={styles.cuentaNumeroRow}>
                <Text style={styles.cuentaNumero}>{BANCOLOMBIA_CUENTA}</Text>
                <TouchableOpacity onPress={() => copiar(BANCOLOMBIA_CUENTA, 'Número de cuenta')} style={styles.btnCopiar}>
                  <Ionicons name="copy-outline" size={18} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Nequi */}
            <View style={styles.cuentaCard}>
              <View style={styles.cuentaHeader}>
                <Text style={styles.cuentaEmoji}>📱</Text>
                <Text style={styles.cuentaNombre}>Nequi</Text>
              </View>
              <View style={styles.cuentaNumeroRow}>
                <Text style={styles.cuentaNumero}>{NEQUI_NUMERO}</Text>
                <TouchableOpacity onPress={() => copiar(NEQUI_NUMERO.replace(/\s/g, ''), 'Número Nequi')} style={styles.btnCopiar}>
                  <Ionicons name="copy-outline" size={18} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.modalNota}>
              Una vez realizada la transferencia, presiona "Ya pagué" para registrar tu donación.
            </Text>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setModalBancolombia(false)}>
                <Text style={styles.modalBtnCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnOk} onPress={confirmarPagoBancolombia}>
                <Text style={styles.modalBtnOkText}>Ya pagué ✓</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 12 },
  montosRapidos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  montoBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  montoBtnActivo: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  montoBtnText: { fontSize: 15, fontWeight: '600', color: colors.textLight },
  montoBtnTextActivo: { color: colors.primary },
  input: {
    backgroundColor: colors.inputBg,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
    marginBottom: 16,
  },
  seccionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textLight,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metodoPago: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  metodoPagoActivo: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  metodoPagoProximo: {
    opacity: 0.55,
  },
  metodoPagoEmoji: { fontSize: 20, marginRight: 12 },
  metodoPagoLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  metodoPagoLabelActivo: { color: colors.primary },
  metodoPagoLabelProximo: { color: colors.textLight },
  metodoPagoSub: { fontSize: 11, color: colors.textLight, marginTop: 2 },
  badgeProximo: {
    backgroundColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeProximoText: { fontSize: 10, color: colors.textLight, fontWeight: '600' },
  btnDonar: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  btnDonarText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  modalTitulo: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 8 },
  modalSub: { fontSize: 14, color: colors.textLight, marginBottom: 16, lineHeight: 20 },
  cuentaCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cuentaHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  cuentaEmoji: { fontSize: 18, marginRight: 8 },
  cuentaNombre: { fontSize: 15, fontWeight: '700', color: colors.text },
  cuentaTipo: { fontSize: 12, color: colors.textLight, marginBottom: 6 },
  cuentaNumeroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cuentaNumero: { fontSize: 18, fontWeight: 'bold', color: colors.primary, letterSpacing: 1 },
  btnCopiar: {
    padding: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
  },
  modalNota: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
    lineHeight: 18,
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalBtnCancel: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  modalBtnCancelText: { fontSize: 15, color: colors.textLight, fontWeight: '600' },
  modalBtnOk: {
    flex: 2,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalBtnOkText: { color: colors.white, fontSize: 15, fontWeight: 'bold' },
});
