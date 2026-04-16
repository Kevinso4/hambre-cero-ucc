import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';
import FadeInView from '../components/FadeInView';

const iniciales = (nombre) =>
  nombre.split(' ').slice(0, 2).map((p) => p[0].toUpperCase()).join('');

const historialConfig = {
  'Donación': { emoji: '💛', color: '#F59E0B', bg: '#FFFBEB' },
  'Solicitud de ayuda': { emoji: '🤲', color: '#3B82F6', bg: '#EFF6FF' },
};

export default function PerfilScreen({ navigation }) {
  const { usuario, logout } = useAuth();
  const { historial, cargarHistorial } = useData();
  const [filtro, setFiltro] = useState('todos');

  useFocusEffect(
    useCallback(() => {
      cargarHistorial();
    }, [])
  );

  const totalDonado = historial
    .filter((h) => h.tipo === 'Donación')
    .reduce((sum, h) => sum + Number(h.monto?.replace('$', '') || 0), 0);
  const cantDonaciones = historial.filter((h) => h.tipo === 'Donación').length;
  const cantSolicitudes = historial.filter((h) => h.tipo === 'Solicitud de ayuda').length;

  const historialFiltrado = historial.filter((h) => {
    if (filtro === 'donaciones') return h.tipo === 'Donación';
    if (filtro === 'solicitudes') return h.tipo === 'Solicitud de ayuda';
    return true;
  });

  const diasEnComunidad = usuario?.fechaRegistro
    ? Math.max(1, Math.floor((Date.now() - new Date(usuario.fechaRegistro).getTime()) / (1000 * 60 * 60 * 24)) + 1)
    : 1;

  const handleCerrarSesion = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Cerrar Sesión', '¿Estás seguro que deseas cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar Sesión', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Mi Perfil" emoji="👤" backgroundColor={colors.blue} />

      <FadeInView>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          {usuario?.foto
            ? <Image source={{ uri: usuario.foto }} style={styles.avatarFoto} />
            : (
              <View style={styles.avatar}>
                <Text style={styles.avatarIniciales}>{iniciales(usuario?.nombre || 'U')}</Text>
              </View>
            )
          }
          <Text style={styles.nombre}>{usuario?.nombre}</Text>
          <Text style={styles.email}>{usuario?.email}</Text>
          <View style={styles.diasBadge}>
            <Text style={styles.diasEmoji}>🌟</Text>
            <Text style={styles.diasTexto}>Día {diasEnComunidad} en la comunidad</Text>
          </View>
        </View>

        {/* Estadísticas */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValor}>{cantDonaciones}</Text>
            <Text style={styles.statLabel}>Donaciones</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Text style={[styles.statValor, { color: colors.primary }]}>${totalDonado}</Text>
            <Text style={styles.statLabel}>Total donado</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValor}>{cantSolicitudes}</Text>
            <Text style={styles.statLabel}>Solicitudes</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Historial */}
        <View style={styles.historialContainer}>
          <Text style={styles.historialTitulo}>Historial</Text>

          {/* Filtros */}
          <View style={styles.filtrosRow}>
            {[['todos', 'Todos'], ['donaciones', 'Donaciones'], ['solicitudes', 'Solicitudes']].map(([val, label]) => (
              <TouchableOpacity
                key={val}
                style={[styles.filtroBtn, filtro === val && styles.filtroBtnActivo]}
                onPress={() => setFiltro(val)}
              >
                <Text style={[styles.filtroBtnText, filtro === val && styles.filtroBtnTextActivo]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {historialFiltrado.length === 0 && (
            <View style={styles.sinHistorial}>
              <Text style={styles.sinHistorialEmoji}>📋</Text>
              <Text style={styles.sinHistorialTexto}>
                {filtro === 'todos' ? 'Aún no tienes actividad registrada.' : 'No hay registros en esta categoría.'}
              </Text>
            </View>
          )}
          {historialFiltrado.map((item) => {
            const cfg = historialConfig[item.tipo] || { emoji: '📋', color: colors.text, bg: colors.inputBg };
            return (
              <View key={item.id} style={[styles.historialItem, { backgroundColor: cfg.bg }]}>
                <Text style={styles.historialEmoji}>{cfg.emoji}</Text>
                <View style={styles.historialInfo}>
                  <Text style={[styles.historialTipo, { color: cfg.color }]}>{item.tipo}</Text>
                  <Text style={styles.historialDetalle}>
                    {item.monto ? item.monto : item.estado} · {item.fecha}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Botones */}
        {usuario?.esAdmin && (
          <TouchableOpacity style={styles.btnAdmin} onPress={() => navigation.navigate('Admin')}>
            <Text style={styles.btnAdminEmoji}>⚙️</Text>
            <Text style={styles.btnAdminText}>Panel de Administrador</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.btnEditar}
          onPress={() => navigation.navigate('EditarPerfil', { usuario })}
        >
          <Text style={styles.btnEditarText}>Editar Perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnPassword}
          onPress={() => navigation.navigate('CambiarPassword')}
        >
          <Text style={styles.btnPasswordText}>Cambiar Contraseña</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btnCerrar} onPress={handleCerrarSesion}>
          <Text style={styles.btnCerrarText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        <View style={styles.linksLegales}>
          <TouchableOpacity onPress={() => navigation.navigate('SobreNosotros')}>
            <Text style={styles.linkLegal}>Sobre Nosotros</Text>
          </TouchableOpacity>
          <Text style={styles.linkSeparador}>·</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Terminos')}>
            <Text style={styles.linkLegal}>Términos y Privacidad</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </FadeInView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, alignItems: 'center' },
  avatarContainer: { alignItems: 'center', marginBottom: 16, marginTop: 8 },
  avatarFoto: { width: 80, height: 80, borderRadius: 40, marginBottom: 8 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarIniciales: { fontSize: 28, fontWeight: 'bold', color: colors.white },
  nombre: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  email: { fontSize: 14, color: colors.textLight },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 1,
    marginBottom: 4,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  statCardMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
  },
  statValor: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  statLabel: { fontSize: 11, color: colors.textLight, marginTop: 2 },
  divider: {
    width: '80%',
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  historialContainer: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    elevation: 1,
  },
  diasBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 8,
    gap: 4,
  },
  diasEmoji: { fontSize: 14 },
  diasTexto: { fontSize: 12, color: '#B45309', fontWeight: '600' },
  filtrosRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filtroBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 20,
    alignItems: 'center',
    backgroundColor: colors.inputBg,
  },
  filtroBtnActivo: { backgroundColor: colors.primary },
  filtroBtnText: { fontSize: 12, color: colors.textLight, fontWeight: '600' },
  filtroBtnTextActivo: { color: colors.white },
  historialTitulo: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 10 },
  sinHistorial: { alignItems: 'center', paddingVertical: 16 },
  sinHistorialEmoji: { fontSize: 28, marginBottom: 6 },
  sinHistorialTexto: { fontSize: 13, color: colors.textLight, textAlign: 'center' },
  historialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  historialEmoji: { fontSize: 22, marginRight: 10 },
  historialInfo: { flex: 1 },
  historialTipo: { fontSize: 14, fontWeight: '600' },
  historialDetalle: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  btnEditar: {
    width: '100%',
    backgroundColor: colors.blue,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnEditarText: { color: colors.white, fontSize: 15, fontWeight: 'bold' },
  btnPassword: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: colors.blue,
  },
  btnPasswordText: { color: colors.blue, fontSize: 15, fontWeight: 'bold' },
  btnAdmin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6B21A8',
    borderRadius: 8,
    paddingVertical: 14,
    marginBottom: 10,
    gap: 8,
    width: '100%',
  },
  btnAdminEmoji: { fontSize: 18 },
  btnAdminText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  btnCerrar: {
    width: '100%',
    backgroundColor: colors.red,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnCerrarText: { color: colors.white, fontSize: 15, fontWeight: 'bold' },
  linksLegales: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 8,
  },
  linkLegal: { fontSize: 12, color: colors.textLight },
  linkSeparador: { fontSize: 12, color: colors.textLight },
});
