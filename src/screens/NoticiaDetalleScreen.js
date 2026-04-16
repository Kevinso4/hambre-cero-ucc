import { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export default function NoticiaDetalleScreen({ route, navigation }) {
  const { noticia } = route.params;
  const [imagenError, setImagenError] = useState(false);

  const handleCompartir = async () => {
    await Share.share({
      title: noticia.titulo,
      message: `${noticia.titulo}\n\n${noticia.descripcion}\n\nCompartido desde Hambre Cero 🍚`,
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        {imagenError ? (
          <View style={[styles.imagen, styles.imagenFallback]}>
            <Text style={styles.imagenFallbackEmoji}>📰</Text>
          </View>
        ) : (
          <Image
            source={{ uri: noticia.imagen }}
            style={styles.imagen}
            resizeMode="cover"
            onError={() => setImagenError(true)}
          />
        )}
        <View style={styles.content}>
          <Text style={styles.fecha}>{noticia.fecha}</Text>
          <Text style={styles.titulo}>{noticia.titulo}</Text>
          <Text style={styles.descripcion}>{noticia.descripcion}</Text>
          <Text style={styles.cuerpo}>
            Hambre Cero es una organización comprometida con erradicar el hambre en comunidades
            vulnerables. A través de donaciones y voluntariado, trabajamos cada día para garantizar
            que todas las personas tengan acceso a alimentos nutritivos y suficientes.{'\n\n'}
            Con tu apoyo, podemos llegar a más familias y hacer una diferencia real en sus vidas.
            Únete a nuestra misión de construir un mundo sin hambre.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.botonesRow}>
        <TouchableOpacity style={styles.btnVolver} onPress={() => navigation.goBack()}>
          <Text style={styles.btnVolverText}>← Volver</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnCompartir} onPress={handleCompartir}>
          <Ionicons name="share-social" size={18} color={colors.white} />
          <Text style={styles.btnCompartirText}>Compartir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  imagen: { width: '100%', height: 220 },
  imagenFallback: {
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagenFallbackEmoji: { fontSize: 64 },
  content: { padding: 20 },
  fecha: { fontSize: 12, color: colors.textLight, marginBottom: 8 },
  titulo: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  descripcion: {
    fontSize: 15,
    color: colors.textLight,
    fontStyle: 'italic',
    marginBottom: 16,
    lineHeight: 22,
  },
  cuerpo: { fontSize: 14, color: colors.text, lineHeight: 22 },
  botonesRow: {
    flexDirection: 'row',
    gap: 10,
    margin: 16,
  },
  btnVolver: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  btnVolverText: { color: colors.primary, fontSize: 15, fontWeight: '600' },
  btnCompartir: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCompartirText: { color: colors.white, fontSize: 15, fontWeight: '600' },
});
