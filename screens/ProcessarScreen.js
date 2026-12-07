import { View, Text, StyleSheet } from 'react-native';

export default function ProcessarScreen() {
  return (
    <View style={styles.contenidor}>
      <Text style={styles.titol}>Processar</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenidor: { flex: 1, padding: 16 },
  titol: { fontSize: 22, fontWeight: 'bold' },
});