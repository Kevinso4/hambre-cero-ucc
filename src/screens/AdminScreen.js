import { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Alert, TextInput, Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';
import FadeInView from '../components/FadeInView';

export default function AdminScreen({ navigation }) {
  const { metaDonaciones } = useData();
  const [solicitudes, setSolicitudes] = useState([]);
  const [voluntarios, setVoluntarios] = useState([]);
  const [historialGlobal, setHistorialGlobal] = useState([]);
  const [notificaciones, setNotificaciones] = useState([]);
  const [modalMeta, setModalMeta] = useState(false);
  const [nuevaMeta, setNuevaMeta] = useState('');
  const [seccion, setSeccion] = useState('donaciones');

  useFocusEffect(useCallback(() => {
    cargarDatos();
  }, []));

  const cargarDatos = async () => {
    try {
      const sol = await AsyncStorage.getItem('solicitudes_admin');
      const vol = await AsyncStorage.getItem('voluntarios_admin');
      const hist = await AsyncStorage.getItem('historial');
      const notif = await AsyncStorage.getItem('admin_notificaciones');
      setSolicitudes(sol ? JSON.parse(sol) : []);
      setVoluntarios(vol ? JSON.parse(vol) : []);
      setHistorialGlobal(hist ? JSON.parse(hist) : []);
      setNotificaciones(notif ? JSON.parse(notif) : []);
    } catch (e) {}
  };

  const marcarTodasLeidas = async () => {
    const actualizadas = notificaciones.map((n) => ({ ...n, leida: true }));
    await AsyncStorage.setItem('admin_notificaciones', JSON.stringify(actualizadas));
    setNotificaciones(actualizadas);
  };

  const borrarNotificaciones = () => {
    Alert.alert('Borrar notificaciones', '¿Deseas borrar todas las notificaciones?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar', style: 'destructive', onPress: async () => {
          await AsyncStorage.removeItem('admin_notificaciones');
          setNotificaciones([]);
        }
      },
    ]);
  };

  const totalDonaciones = historialGlobal.filter(h => h.tipo === 'Donación').length;
  const totalMonto = historialGlobal
    .filter(h => h.tipo === 'Donación')
    .reduce((sum, h) => sum + Number(h.monto?.replace('$', '') || 0), 0);
  const noLeidas = notificaciones.filter(n => !n.leida).length;

  const SECCIONES = [
    { id: 'donaciones', label: 'Donaciones', icon: 'notifications' },
    { id: 'solicitudes', label: 'Solicitudes', icon: 'hand-left' },
    { id: 'voluntarios', label: 'Voluntarios', icon: 'people' },
    { id: 'resumen', label: 'Resumen', icon: 'stats-chart' },
  ];

  return (
    <View style={styles.container}>
      <ScreenHeader title="Panel Admin" emoji="⚙️" showBack onBack={() => navigation.goBack()} backgroundColor="#6B21A8" />
      <FadeInView>
        {/* Tab bar */}
        <View style={styles.tabBar}>
          {SECCIONES.map(s => (
            <TouchableOpacity
              key={s.id}
              style={[styles.tab, seccion === s.id && styles.tabActivo]}
              onPress={() => {
                setSeccion(s.id);
                if (s.id === 'donaciones') marcarTodasLeidas();
              }}
            >
              <View style={{ position: 'relative' }}>
                <Ionicons name={s.icon} size={16} color={seccion === s.id ? '#6B21A8' : colors.textLight} />
                {s.id === 'donaciones' && noLeidas > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{noLeidas}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.tabText, seccion === s.id && styles.tabTextActivo]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>

          {/* DONACIONES / NOTIFICACIONES */}
          {seccion === 'donaciones' && (
            <>
              <View style={styles.seccionHeaderRow}>
                <Text style={styles.seccionTitulo}>
                  Donaciones recibidas ({notificaciones.filter(n => n.tipo === 'donacion').length})
                </Text>
                {notificaciones.length > 0 && (
                  <TouchableOpacity onPress={borrarNotificaciones}>
                    <Text style={styles.linkBorrar}>Borrar todo</Text>
                  </TouchableOpacity>
                )}
              </View>

              {notificaciones.length === 0 ? (
                <View style={styles.vacio}>
                  <Text style={styles.vacioEmoji}>🔔</Text>
                  <Text style={styles.vacioTexto}>Aún no hay donaciones registradas.</Text>
                </View>
              ) : (
                notificaciones
                  .filter(n => n.tipo === 'donacion')
                  .map((n) => (
                    <View key={n.id} style={[styles.notifCard, !n.leida && styles.notifCardNueva]}>
                      {!n.leida && <View style={styles.puntito} />}
                      <View style={styles.notifIcono}>
                        <Text style={{ fontSize: 22 }}>💛</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.notifTitulo}>
                          <Text style={{ color: colors.primary }}>{n.usuario}</Text>
                          {' '}donó{' '}
                          <Text style={{ fontWeight: 'bold', color: '#10B981' }}>{n.monto}</Text>
                        </Text>
                        <Text style={styles.notifSub}>Método: {n.metodo}</Text>
                        <Text style={styles.notifFecha}>{n.fecha}</Text>
                      </View>
                    </View>
                  ))
              )}
            </>
          )}

          {/* SOLICITUDES */}
          {seccion === 'solicitudes' && (
            <>
              <Text style={styles.seccionTitulo}>Solicitudes de Ayuda ({solicitudes.length})</Text>
              {solicitudes.length === 0 ? (
                <View style={styles.vacio}>
                  <Text style={styles.vacioEmoji}>📋</Text>
                  <Text style={styles.vacioTexto}>No hay solicitudes aún.</Text>
                </View>
              ) : solicitudes.map((s, i) => (
                <View key={i} style={styles.itemCard}>
                  <Text style={styles.itemTitulo}>{s.nombre}</Text>
                  <Text style={styles.itemSub}>📍 {s.ubicacion}</Text>
                  <Text style={styles.itemSub}>📝 {s.necesidades}</Text>
                  <Text style={styles.itemFecha}>{s.fecha}</Text>
                </View>
              ))}
            </>
          )}

          {/* VOLUNTARIOS */}
          {seccion === 'voluntarios' && (
            <>
              <Text style={styles.seccionTitulo}>Voluntarios Registrados ({voluntarios.length})</Text>
              {voluntarios.length === 0 ? (
                <View style={styles.vacio}>
                  <Text style={styles.vacioEmoji}>🙌</Text>
                  <Text style={styles.vacioTexto}>No hay voluntarios registrados aún.</Text>
                </View>
              ) : voluntarios.map((v, i) => (
                <View key={i} style={styles.itemCard}>
                  <Text style={styles.itemTitulo}>{v.nombre}</Text>
                  <Text style={styles.itemSub}>📞 {v.telefono}</Text>
                  <Text style={styles.itemSub}>📍 {v.ciudad}</Text>
                  <Text style={styles.itemSub}>📅 {v.dias?.join(', ')}</Text>
                </View>
              ))}
            </>
          )}

          {/* RESUMEN */}
          {seccion === 'resumen' && (
            <>
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { borderLeftColor: colors.primary }]}>
                  <Text style={styles.statValor}>{totalDonaciones}</Text>
                  <Text style={styles.statLabel}>Donaciones</Text>
                </View>
                <View style={[styles.statCard, { borderLeftColor: '#10B981' }]}>
                  <Text style={[styles.statValor, { color: '#10B981' }]}>${totalMonto}</Text>
                  <Text style={styles.statLabel}>Total recaudado</Text>
                </View>
                <View style={[styles.statCard, { borderLeftColor: '#3B82F6' }]}>
                  <Text style={[styles.statValor, { color: '#3B82F6' }]}>{solicitudes.length}</Text>
                  <Text style={styles.statLabel}>Solicitudes</Text>
                </View>
                <View style={[styles.statCard, { borderLeftColor: '#F59E0B' }]}>
                  <Text style={[styles.statValor, { color: '#F59E0B' }]}>{voluntarios.length}</Text>
                  <Text style={styles.statLabel}>Voluntarios</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.btnAccion} onPress={() => { setNuevaMeta(String(metaDonaciones?.meta || '')); setModalMeta(true); }}>
                <Ionicons name="flag" size={20} color="#6B21A8" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.btnAccionTitulo}>Ajustar meta de donaciones</Text>
                  <Text style={styles.btnAccionSub}>Meta actual: ${metaDonaciones?.meta?.toLocaleString()}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </FadeInView>

      {/* Modal meta */}
      <Modal visible={modalMeta} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitulo}>Ajustar Meta</Text>
            <TextInput
              style={styles.modalInput}
              value={nuevaMeta}
              onChangeText={setNuevaMeta}
              keyboardType="numeric"
              placeholder="Nueva meta ($)"
              placeholderTextColor={colors.textLight}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setModalMeta(false)}>
                <Text style={{ color: colors.textLight }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtnOk}
                onPress={async () => {
                  const meta = Number(nuevaMeta);
                  if (!meta || meta <= 0) return;
                  const actual = await AsyncStorage.getItem('metaDonaciones');
                  const obj = actual ? JSON.parse(actual) : { actual: 0 };
                  await AsyncStorage.setItem('metaDonaciones', JSON.stringify({ ...obj, meta }));
                  setModalMeta(false);
                  Alert.alert('Listo', `Meta actualizada a $${meta.toLocaleString()}`);
                }}
              >
                <Text style={{ color: colors.white, fontWeight: 'bold' }}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabBar: { flexDirection: 'row', backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, flexDirection: 'row', justifyContent: 'center', gap: 4 },
  tabActivo: { borderBottomWidth: 2, borderBottomColor: '#6B21A8' },
  tabText: { fontSize: 11, color: colors.textLight },
  tabTextActivo: { color: '#6B21A8', fontWeight: '600' },
  badge: {
    position: 'absolute', top: -5, right: -8,
    backgroundColor: '#E03131', borderRadius: 8,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },
  scroll: { padding: 16, paddingBottom: 32 },
  seccionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seccionTitulo: { fontSize: 15, fontWeight: '700', color: colors.text },
  linkBorrar: { fontSize: 12, color: '#E03131' },
  notifCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.white, borderRadius: 12,
    padding: 14, marginBottom: 8, elevation: 1,
    borderLeftWidth: 4, borderLeftColor: 'transparent',
  },
  notifCardNueva: {
    borderLeftColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  puntito: {
    position: 'absolute', top: -4, left: -4,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: colors.primary,
  },
  notifIcono: { marginRight: 12 },
  notifTitulo: { fontSize: 14, color: colors.text, marginBottom: 2 },
  notifSub: { fontSize: 12, color: colors.textLight },
  notifFecha: { fontSize: 11, color: colors.textLight, marginTop: 3 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  statCard: {
    width: '47%', backgroundColor: colors.white, borderRadius: 10, padding: 14,
    borderLeftWidth: 4, elevation: 1,
  },
  statValor: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  statLabel: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  btnAccion: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
    borderRadius: 12, padding: 16, marginBottom: 10, elevation: 1,
  },
  btnAccionTitulo: { fontSize: 14, fontWeight: '600', color: colors.text },
  btnAccionSub: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  itemCard: {
    backgroundColor: colors.white, borderRadius: 10, padding: 14,
    marginBottom: 10, elevation: 1,
  },
  itemTitulo: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  itemSub: { fontSize: 13, color: colors.textLight, marginBottom: 2 },
  itemFecha: { fontSize: 11, color: colors.textLight, marginTop: 4 },
  vacio: { alignItems: 'center', paddingVertical: 40 },
  vacioEmoji: { fontSize: 40, marginBottom: 8 },
  vacioTexto: { fontSize: 14, color: colors.textLight },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: colors.white, borderRadius: 16, padding: 24, width: '80%' },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 16 },
  modalInput: {
    backgroundColor: colors.inputBg, borderRadius: 8, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: 16, color: colors.text, marginBottom: 16,
  },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  modalBtnCancel: { paddingVertical: 10, paddingHorizontal: 16 },
  modalBtnOk: { backgroundColor: '#6B21A8', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 20 },
});
