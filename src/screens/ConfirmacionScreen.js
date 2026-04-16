import { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';

export default function ConfirmacionScreen({ route, navigation }) {
  const { tipo, monto, metodo } = route.params || {};
  const esDonacion = tipo === 'donacion';
  const esVoluntariado = tipo === 'voluntariado';
  const escala = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(escala, {
      toValue: 1,
      friction: 5,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.iconContainer, { transform: [{ scale: escala }] }]}>
        <Text style={styles.icon}>{esDonacion ? '💛' : esVoluntariado ? '🙌' : '✅'}</Text>
      </Animated.View>

      <Text style={styles.titulo}>
        {esDonacion ? '¡Gracias por tu donación!' : esVoluntariado ? '¡Solicitud de voluntariado enviada!' : '¡Solicitud enviada!'}
      </Text>
      <Text style={styles.descripcion}>
        {esDonacion
          ? `Tu donación de ${monto} a través de ${metodo} fue procesada exitosamente. Tu apoyo ayuda a combatir el hambre.`
          : esVoluntariado
          ? 'Hemos recibido tu solicitud de voluntariado. Nuestro equipo te contactará pronto para coordinar.'
          : 'Hemos recibido tu solicitud de ayuda. Nuestro equipo la revisará y te contactaremos pronto.'}
      </Text>

      <TouchableOpacity
        style={styles.btnVolver}
        onPress={() => navigation.navigate('MainTabs')}
      >
        <Text style={styles.btnVolverText}>Volver al Inicio</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  icon: { fontSize: 52 },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  descripcion: {
    fontSize: 15,
    color: colors.textLight,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  btnVolver: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  btnVolverText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});
