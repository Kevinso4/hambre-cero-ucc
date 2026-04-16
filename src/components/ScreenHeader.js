import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function ScreenHeader({
  title,
  emoji,
  showBack = false,
  onBack,
  backgroundColor = colors.primary,
}) {
  return (
    <View style={[styles.header, { backgroundColor }]}>
      {showBack && (
        <TouchableOpacity onPress={onBack} style={styles.btnVolver}>
          <Text style={styles.btnVolverText}>←</Text>
        </TouchableOpacity>
      )}
      {emoji ? <Text style={styles.emoji}>{emoji}</Text> : null}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  btnVolver: { marginRight: 12, padding: 4 },
  btnVolverText: { fontSize: 22, color: colors.white, fontWeight: 'bold' },
  emoji: { fontSize: 24, marginRight: 8 },
  title: { fontSize: 22, fontWeight: 'bold', color: colors.white },
});
