import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import ScreenHeader from '../components/ScreenHeader';

const TABS = ['Términos de Uso', 'Privacidad'];

const terminos = `Última actualización: marzo 2026

1. ACEPTACIÓN DE TÉRMINOS

Al usar Hambre Cero aceptas estos términos. Si no estás de acuerdo, no uses la aplicación.

2. USO DE LA APLICACIÓN

Hambre Cero es una plataforma para facilitar donaciones alimentarias y solicitudes de ayuda. El uso debe ser honesto y de buena fe.

3. REGISTRO Y CUENTA

Debes proporcionar información veraz al registrarte. Eres responsable de mantener la confidencialidad de tu contraseña. Notifícanos de inmediato cualquier uso no autorizado.

4. DONACIONES

Las donaciones realizadas a través de la app son voluntarias e irrevocables. Hambre Cero garantiza que los fondos se destinarán a programas de ayuda alimentaria. Se emitirán comprobantes de donación para fines fiscales cuando aplique.

5. SOLICITUDES DE AYUDA

Las solicitudes de ayuda alimentaria están sujetas a verificación y disponibilidad de recursos. Hambre Cero se reserva el derecho de aprobar o rechazar solicitudes según criterios de elegibilidad.

6. CONDUCTA PROHIBIDA

Está prohibido usar la aplicación para fines fraudulentos, proporcionar información falsa, o acosar a otros usuarios.

7. MODIFICACIONES

Podemos modificar estos términos en cualquier momento. Te notificaremos cambios importantes por correo electrónico.

8. CONTACTO

Para consultas: contacto@hambrecero.org`;

const privacidad = `Última actualización: marzo 2026

1. INFORMACIÓN QUE RECOPILAMOS

Recopilamos la información que proporcionas al registrarte (nombre, correo electrónico), el historial de donaciones y solicitudes, y la foto de perfil si la subes voluntariamente.

No recopilamos información de pago — los pagos son procesados por terceros certificados (MercadoPago / Stripe).

2. USO DE LA INFORMACIÓN

Usamos tu información para gestionar tu cuenta, procesar donaciones y solicitudes, enviarte confirmaciones y actualizaciones importantes.

3. COMPARTIR INFORMACIÓN

No vendemos ni compartimos tu información personal con terceros salvo cuando sea necesario para procesar pagos (procesadores certificados) o cuando lo exija la ley.

4. SEGURIDAD

Protegemos tu información con medidas de seguridad estándar de la industria. Las contraseñas se almacenan encriptadas y nunca en texto plano.

5. TUS DERECHOS

Tienes derecho a acceder, corregir o eliminar tu información personal en cualquier momento desde la sección Perfil, o contactándonos en contacto@hambrecero.org.

6. COOKIES Y ANALYTICS

Podemos usar herramientas de análisis anónimas para mejorar la experiencia de la app. No usamos cookies de seguimiento con fines publicitarios.

7. MENORES DE EDAD

La aplicación no está dirigida a menores de 13 años. No recopilamos datos de menores de forma consciente.

8. CAMBIOS A ESTA POLÍTICA

Te notificaremos cualquier cambio significativo por correo electrónico o mediante aviso en la app.

9. CONTACTO

Para ejercer tus derechos o consultas de privacidad: contacto@hambrecero.org`;

export default function TerminosScreen({ navigation }) {
  const [tabActiva, setTabActiva] = useState(0);

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Legal"
        showBack
        onBack={() => navigation.goBack()}
        backgroundColor={colors.blue}
      />

      <View style={styles.tabs}>
        {TABS.map((tab, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.tab, tabActiva === i && styles.tabActiva]}
            onPress={() => setTabActiva(i)}
          >
            <Text style={[styles.tabTexto, tabActiva === i && styles.tabTextoActivo]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.contenido}>{tabActiva === 0 ? terminos : privacidad}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActiva: { borderBottomColor: colors.blue },
  tabTexto: { fontSize: 14, color: colors.textLight, fontWeight: '500' },
  tabTextoActivo: { color: colors.blue, fontWeight: '700' },
  scroll: { padding: 20, paddingBottom: 40 },
  contenido: { fontSize: 13, color: colors.text, lineHeight: 22 },
});
