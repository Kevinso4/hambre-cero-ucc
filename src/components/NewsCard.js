import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function NewsCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={{ uri: item.imagen }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.titulo} numberOfLines={2}>{item.titulo}</Text>
        <Text style={styles.descripcion} numberOfLines={2}>{item.descripcion}</Text>
        <View style={styles.footer}>
          <Text style={styles.fecha}>{item.fecha}</Text>
          <Text style={styles.leerMas}>Leer más {'>'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 10,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  image: { width: 90, height: 90, backgroundColor: colors.inputBg },
  content: { flex: 1, padding: 10, justifyContent: 'space-between' },
  titulo: { fontSize: 13, fontWeight: 'bold', color: colors.text, marginBottom: 2 },
  descripcion: { fontSize: 11, color: colors.textLight, flex: 1 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  fecha: { fontSize: 10, color: colors.textLight },
  leerMas: { fontSize: 11, color: colors.primary, fontWeight: '600' },
});
