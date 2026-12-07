import { View, Text, StyleSheet } from 'react-native';
import { File } from 'expo-file-system';

function midaEnKB(asset) {
  if (asset.fileSize) return Math.round(asset.fileSize / 1024);
  try {
    const fitxer = new File(asset.uri);
    return fitxer.exists ? Math.round(fitxer.size / 1024) : null;
  } catch {
    return null;
  }
}

export default function FitxaImatge({ imatge }) {
  const megapixels = ((imatge.width * imatge.height) / 1_000_000).toFixed(1);
  const kb = midaEnKB(imatge);

  return (
    <View style={styles.fitxa}>
      <Text style={styles.titol}>Fitxa de la imatge</Text>
      <Text>Resolució: {imatge.width} × {imatge.height} px</Text>
      <Text>Megapíxels: {megapixels} Mpx</Text>
      <Text>Tipus: {imatge.mimeType ?? 'desconegut'}</Text>
      <Text>Mida: {kb !== null ? `${kb} KB` : 'desconeguda'}</Text>
      <Text>Origen: {imatge.origen}</Text>
      <Text>Ubicació: {imatge.desada ? 'documents (permanent)' : 'memòria cau (temporal)'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fitxa: { marginTop: 12, padding: 12, backgroundColor: '#f2f4f7', borderRadius: 8, gap: 2 },
  titol: { fontWeight: 'bold', marginBottom: 4 },
});