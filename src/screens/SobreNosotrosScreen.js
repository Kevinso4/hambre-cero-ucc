import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';

const stats = [
  { valor: '500+', label: 'Familias\nayudadas' },
  { valor: '12K+', label: 'Kilos de\nalimentos' },
  { valor: '80+', label: 'Voluntarios\nactivos' },
];

const equipo = [
  { nombre: 'María González', rol: 'Directora Ejecutiva' },
  { nombre: 'Carlos Ruiz', rol: 'Coordinador de Campo' },
  { nombre: 'Laura Méndez', rol: 'Relaciones Comunitarias' },
];

export default function SobreNosotrosScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <ScreenHeader title="Sobre Nosotros" emoji="🍚" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Misión */}
        <View style={styles.seccion}>
          <Text style={styles.logoGrande}>🍚</Text>
          <Text style={styles.nombre}>Hambre Cero</Text>
          <Text style={styles.tagline}>Erradicando el hambre, una familia a la vez.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Nuestra Misión</Text>
          <Text style={styles.cardTexto}>
            Hambre Cero es una organización sin fines de lucro comprometida con garantizar el
            acceso a alimentos nutritivos para las comunidades más vulnerables. Trabajamos
            conectando donantes generosos con familias que necesitan apoyo alimentario.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Nuestra Visión</Text>
          <Text style={styles.cardTexto}>
            Un mundo donde ninguna persona se vaya a dormir con hambre. Creemos que con
            solidaridad colectiva y acción organizada, el hambre puede ser erradicado.
          </Text>
        </View>

        {/* Estadísticas */}
        <View style={styles.statsRow}>
          {stats.map((s, i) => (
            <View key={i} style={[styles.statCard, i === 1 && styles.statCardMiddle]}>
              <Text style={styles.statValor}>{s.valor}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Cómo funciona */}
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>¿Cómo funcionamos?</Text>
          <View style={styles.paso}>
            <Text style={styles.pasoNumero}>1</Text>
            <Text style={styles.pasoTexto}>Recibimos donaciones de personas y empresas comprometidas.</Text>
          </View>
          <View style={styles.paso}>
            <Text style={styles.pasoNumero}>2</Text>
            <Text style={styles.pasoTexto}>Identificamos familias en situación de vulnerabilidad alimentaria.</Text>
          </View>
          <View style={styles.paso}>
            <Text style={styles.pasoNumero}>3</Text>
            <Text style={styles.pasoTexto}>Distribuimos alimentos nutritivos directamente en las comunidades.</Text>
          </View>
          <View style={styles.paso}>
            <Text style={styles.pasoNumero}>4</Text>
            <Text style={styles.pasoTexto}>Reportamos el impacto a nuestros donantes con total transparencia.</Text>
          </View>
        </View>

        {/* Equipo */}
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Nuestro Equipo</Text>
          {equipo.map((p, i) => (
            <View key={i} style={styles.miembro}>
              <View style={styles.miembroAvatar}>
                <Text style={styles.miembroInicial}>{p.nombre[0]}</Text>
              </View>
              <View>
                <Text style={styles.miembroNombre}>{p.nombre}</Text>
                <Text style={styles.miembroRol}>{p.rol}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Contacto */}
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Contacto</Text>
          <TouchableOpacity
            style={styles.contactoFila}
            onPress={() => Linking.openURL('mailto:contacto@hambrecero.org')}
          >
            <Text style={styles.contactoEmoji}>📧</Text>
            <Text style={styles.contactoTexto}>contacto@hambrecero.org</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.contactoFila}
            onPress={() => Linking.openURL('https://www.instagram.com/hambrecero')}
          >
            <Text style={styles.contactoEmoji}>📱</Text>
            <Text style={styles.contactoTexto}>@hambrecero en Instagram</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>Hambre Cero v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 32 },
  seccion: { alignItems: 'center', paddingVertical: 24 },
  logoGrande: { fontSize: 60, marginBottom: 8 },
  nombre: { fontSize: 26, fontWeight: 'bold', color: colors.text },
  tagline: { fontSize: 14, color: colors.textLight, marginTop: 6, textAlign: 'center' },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
  },
  cardTitulo: { fontSize: 16, fontWeight: 'bold', color: colors.text, marginBottom: 10 },
  cardTexto: { fontSize: 14, color: colors.textLight, lineHeight: 22 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 1,
    marginBottom: 12,
  },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statCardMiddle: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.border },
  statValor: { fontSize: 22, fontWeight: 'bold', color: colors.primary },
  statLabel: { fontSize: 11, color: colors.textLight, textAlign: 'center', marginTop: 2 },
  paso: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  pasoNumero: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    color: colors.white,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: 'bold',
    fontSize: 13,
    marginRight: 10,
    marginTop: 1,
  },
  pasoTexto: { flex: 1, fontSize: 14, color: colors.textLight, lineHeight: 20 },
  miembro: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  miembroAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  miembroInicial: { color: colors.white, fontWeight: 'bold', fontSize: 16 },
  miembroNombre: { fontSize: 14, fontWeight: '600', color: colors.text },
  miembroRol: { fontSize: 12, color: colors.textLight },
  contactoFila: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  contactoEmoji: { fontSize: 18, marginRight: 10 },
  contactoTexto: { fontSize: 14, color: colors.primary },
  version: { textAlign: 'center', fontSize: 12, color: colors.textLight, marginTop: 8 },
});
