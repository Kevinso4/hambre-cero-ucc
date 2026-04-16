import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Modal, Image, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';

const NOTICIA_VACIA = { titulo: '', descripcion: '', imagen: '', fecha: '' };

export default function AdminNoticiasScreen({ navigation }) {
  const { noticias, agregarNoticia, editarNoticia, eliminarNoticia } = useData();
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null); // null = nueva, objeto = editar
  const [form, setForm] = useState(NOTICIA_VACIA);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const abrirNueva = () => {
    setEditando(null);
    setForm({ ...NOTICIA_VACIA, fecha: new Date().toLocaleDateString('es-ES') });
    setErrores({});
    setModal(true);
  };

  const abrirEditar = (noticia) => {
    setEditando(noticia);
    setForm({ titulo: noticia.titulo, descripcion: noticia.descripcion, imagen: noticia.imagen, fecha: noticia.fecha });
    setErrores({});
    setModal(true);
  };

  const validar = () => {
    const e = {};
    if (!form.titulo.trim()) e.titulo = 'El título es requerido';
    if (!form.descripcion.trim()) e.descripcion = 'La descripción es requerida';
    return e;
  };

  const handleGuardar = async () => {
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    setCargando(true);
    const payload = {
      ...(editando ? { id: editando.id } : {}),
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim(),
      imagen: form.imagen.trim() || 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400',
      fecha: form.fecha || new Date().toLocaleDateString('es-ES'),
    };

    const result = editando ? await editarNoticia(payload) : await agregarNoticia(payload);
    setCargando(false);

    if (!result.success) {
      Alert.alert('Error', result.error);
      return;
    }
    setModal(false);
  };

  const handleEliminar = (noticia) => {
    Alert.alert(
      'Eliminar noticia',
      `¿Seguro que deseas eliminar "${noticia.titulo}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar', style: 'destructive',
          onPress: async () => {
            const result = await eliminarNoticia(noticia.id);
            if (!result.success) Alert.alert('Error', result.error);
          },
        },
      ]
    );
  };

  const campo = (key, label, opciones = {}) => (
    <View style={styles.campoContainer}>
      <Text style={styles.campoLabel}>{label}</Text>
      <TextInput
        style={[styles.input, opciones.multiline && styles.inputMultiline, errores[key] && styles.inputError]}
        value={form[key]}
        onChangeText={(v) => { setForm((p) => ({ ...p, [key]: v })); setErrores((p) => ({ ...p, [key]: '' })); }}
        placeholder={opciones.placeholder || ''}
        placeholderTextColor={colors.textLight}
        multiline={opciones.multiline}
        numberOfLines={opciones.multiline ? 3 : 1}
        autoCapitalize="none"
        {...opciones}
      />
      {errores[key] ? <Text style={styles.errorTexto}>{errores[key]}</Text> : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Gestionar Noticias"
        emoji="📰"
        showBack
        onBack={() => navigation.goBack()}
        backgroundColor="#6B21A8"
      />

      <TouchableOpacity style={styles.btnAgregar} onPress={abrirNueva}>
        <Ionicons name="add-circle" size={20} color={colors.white} />
        <Text style={styles.btnAgregarText}>Nueva Noticia</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scroll}>
        {noticias.length === 0 && (
          <View style={styles.vacio}>
            <Text style={styles.vacioEmoji}>📭</Text>
            <Text style={styles.vacioTexto}>No hay noticias aún.</Text>
          </View>
        )}
        {noticias.map((noticia) => (
          <View key={noticia.id} style={styles.noticiaCard}>
            <Image
              source={{ uri: noticia.imagen }}
              style={styles.noticiaImg}
              resizeMode="cover"
            />
            <View style={styles.noticiaInfo}>
              <Text style={styles.noticiaTitulo} numberOfLines={2}>{noticia.titulo}</Text>
              <Text style={styles.noticiaDesc} numberOfLines={2}>{noticia.descripcion}</Text>
              <Text style={styles.noticiaFecha}>{noticia.fecha}</Text>
            </View>
            <View style={styles.noticiaBtns}>
              <TouchableOpacity style={styles.btnEditar} onPress={() => abrirEditar(noticia)}>
                <Ionicons name="pencil" size={16} color="#6B21A8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnEliminar} onPress={() => handleEliminar(noticia)}>
                <Ionicons name="trash" size={16} color={colors.red} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Modal agregar/editar */}
      <Modal visible={modal} transparent animationType="slide">
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>{editando ? 'Editar Noticia' : 'Nueva Noticia'}</Text>
              <TouchableOpacity onPress={() => setModal(false)}>
                <Ionicons name="close" size={24} color={colors.textLight} />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              {campo('titulo', 'Título', { placeholder: 'Título de la noticia' })}
              {campo('descripcion', 'Descripción', { placeholder: 'Descripción breve...', multiline: true })}
              {campo('imagen', 'URL de imagen', { placeholder: 'https://... (opcional)' })}
              {campo('fecha', 'Fecha', { placeholder: 'ej: 07.04.2026' })}

              {form.imagen ? (
                <Image
                  source={{ uri: form.imagen }}
                  style={styles.previewImg}
                  resizeMode="cover"
                />
              ) : null}

              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setModal(false)}>
                  <Text style={styles.modalBtnCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtnOk, cargando && { opacity: 0.6 }]}
                  onPress={handleGuardar}
                  disabled={cargando}
                >
                  <Text style={styles.modalBtnOkText}>{editando ? 'Guardar cambios' : 'Publicar'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  btnAgregar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#6B21A8', margin: 16, borderRadius: 10,
    paddingVertical: 12, gap: 8,
  },
  btnAgregarText: { color: colors.white, fontWeight: 'bold', fontSize: 15 },
  scroll: { paddingHorizontal: 16, paddingBottom: 32 },
  vacio: { alignItems: 'center', paddingVertical: 60 },
  vacioEmoji: { fontSize: 40, marginBottom: 8 },
  vacioTexto: { fontSize: 14, color: colors.textLight },
  noticiaCard: {
    flexDirection: 'row', backgroundColor: colors.white, borderRadius: 12,
    marginBottom: 10, overflow: 'hidden', elevation: 1,
  },
  noticiaImg: { width: 80, height: 80 },
  noticiaInfo: { flex: 1, padding: 10, justifyContent: 'space-between' },
  noticiaTitulo: { fontSize: 13, fontWeight: '700', color: colors.text },
  noticiaDesc: { fontSize: 11, color: colors.textLight, marginTop: 2 },
  noticiaFecha: { fontSize: 10, color: colors.textLight, marginTop: 4 },
  noticiaBtns: { justifyContent: 'space-around', paddingHorizontal: 10 },
  btnEditar: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#F3E8FF',
    alignItems: 'center', justifyContent: 'center',
  },
  btnEliminar: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#FEE2E2',
    alignItems: 'center', justifyContent: 'center',
  },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: '90%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  campoContainer: { marginBottom: 14 },
  campoLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    backgroundColor: colors.inputBg, borderRadius: 8, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 14, color: colors.text,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  inputMultiline: { height: 80, textAlignVertical: 'top' },
  inputError: { borderColor: colors.red },
  errorTexto: { color: colors.red, fontSize: 11, marginTop: 4 },
  previewImg: { width: '100%', height: 140, borderRadius: 10, marginBottom: 14 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8, marginBottom: 16 },
  modalBtnCancel: {
    flex: 1, borderRadius: 8, paddingVertical: 13, alignItems: 'center',
    borderWidth: 1.5, borderColor: colors.border,
  },
  modalBtnCancelText: { color: colors.textLight, fontWeight: '600' },
  modalBtnOk: {
    flex: 2, backgroundColor: '#6B21A8', borderRadius: 8,
    paddingVertical: 13, alignItems: 'center',
  },
  modalBtnOkText: { color: colors.white, fontWeight: 'bold', fontSize: 15 },
});
