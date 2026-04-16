import { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../theme/colors';

const SLIDES = [
  {
    emoji: '🍚',
    titulo: 'Bienvenido a Hambre Cero',
    descripcion: 'Unidos para erradicar el hambre y llevar alimentos a quienes más lo necesitan en nuestra comunidad.',
    color: colors.primary,
  },
  {
    emoji: '🤲',
    titulo: 'Pide Ayuda',
    descripcion: 'Si necesitas apoyo alimentario, solicita ayuda con solo unos pasos. Nuestro equipo te atenderá.',
    color: '#3B82F6',
  },
  {
    emoji: '💛',
    titulo: 'Dona con el Corazón',
    descripcion: 'Tu donación llega directo a familias vulnerables. Cada aporte, por pequeño que sea, hace una gran diferencia.',
    color: '#F59E0B',
  },
  {
    emoji: '🌟',
    titulo: 'Sé Parte del Cambio',
    descripcion: 'Únete a nuestra comunidad de voluntarios y donantes. Juntos construimos un mundo sin hambre.',
    color: '#10B981',
  },
];

export default function OnboardingScreen({ onComplete }) {
  const { width } = useWindowDimensions();
  const [actual, setActual] = useState(0);
  const scrollRef = useRef(null);

  const handleSiguiente = async () => {
    if (actual < SLIDES.length - 1) {
      const siguiente = actual + 1;
      scrollRef.current?.scrollTo({ x: siguiente * width, animated: true });
      setActual(siguiente);
    } else {
      await AsyncStorage.setItem('onboarding_done', 'true');
      onComplete();
    }
  };

  const handleSaltar = async () => {
    await AsyncStorage.setItem('onboarding_done', 'true');
    onComplete();
  };

  const slide = SLIDES[actual];

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
      >
        {SLIDES.map((s, i) => (
          <View key={i} style={[styles.slide, { width, backgroundColor: s.color }]}>
            <Text style={styles.emoji}>{s.emoji}</Text>
            <Text style={styles.titulo}>{s.titulo}</Text>
            <Text style={styles.descripcion}>{s.descripcion}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dotsContainer}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                actual === i && { backgroundColor: slide.color, width: 20 },
              ]}
            />
          ))}
        </View>

        <View style={styles.botonesRow}>
          {actual < SLIDES.length - 1 ? (
            <>
              <TouchableOpacity onPress={handleSaltar} style={styles.btnSaltar}>
                <Text style={styles.btnSaltarText}>Saltar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSiguiente}
                style={[styles.btnSiguiente, { backgroundColor: slide.color }]}
              >
                <Text style={styles.btnSiguienteText}>Siguiente →</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={handleSiguiente}
              style={[styles.btnComenzar, { backgroundColor: slide.color }]}
            >
              <Text style={styles.btnSiguienteText}>¡Comenzar ahora!</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 60,
  },
  emoji: { fontSize: 80, marginBottom: 32 },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.white,
    textAlign: 'center',
    marginBottom: 16,
  },
  descripcion: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 36,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  botonesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnSaltar: { paddingVertical: 14, paddingHorizontal: 8 },
  btnSaltarText: { fontSize: 15, color: colors.textLight },
  btnSiguiente: {
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  btnSiguienteText: { fontSize: 15, fontWeight: 'bold', color: colors.white },
  btnComenzar: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
});
