import { useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, StyleSheet, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { File, Directory, Paths } from 'expo-file-system';
import FitxaImatge from '../components/FitxaImatge';
import EntradaAnimada from '../components/EntradaAnimada';

export default function ImatgesScreen({ imatge, setImatge }) {
  const [missatge, setMissatge] = useState('');
  const [error, setError] = useState(null);
  const [ocupat, setOcupat] = useState(false);

  function mostrarError(text, reintentar, configuracio = false) {
    setMissatge('');
    setError({ text, reintentar, configuracio });
  }

  async function triarDeGaleria() {
    setError(null);
    const permis = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permis.granted) {
      mostrarError('Permís de galeria denegat. Sense aquest permís no es poden triar imatges.',
        triarDeGaleria, !permis.canAskAgain);
      return;
    }
    try {
      setOcupat(true);
      const resultat = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      if (resultat.canceled) {
        setMissatge('Cap imatge seleccionada');
        return;
      }
      setImatge({ ...resultat.assets[0], origen: 'galeria', desada: false });
      setMissatge('');
    } catch (e) {
      mostrarError(`No s'ha pogut obrir la galeria: ${e.message}`, triarDeGaleria);
    } finally {
      setOcupat(false);
    }
  }

  async function ferFoto() {
    setError(null);
    const permis = await ImagePicker.requestCameraPermissionsAsync();
    if (!permis.granted) {
      mostrarError('Permís de càmera denegat. Activa\'l per poder fer fotografies.',
        ferFoto, !permis.canAskAgain);
      return;
    }
    try {
      setOcupat(true);
      const resultat = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      if (resultat.canceled) {
        setMissatge('Cap foto feta');
        return;
      }
      setImatge({ ...resultat.assets[0], origen: 'càmera', desada: false });
      setMissatge('');
    } catch (e) {
      mostrarError(`Error de càmera: ${e.message}`, ferFoto);
    } finally {
      setOcupat(false);
    }
  }

  
  function desarCopia() {
    setError(null);
    try {
      const original = new File(imatge.uri);
      if (!original.exists) throw new Error('el fitxer ja no és a la memòria cau');

      const carpeta = new Directory(Paths.document, 'imatges');
      if (!carpeta.exists) carpeta.create();

      const extensio = imatge.uri.split('.').pop();
      const desti = new File(carpeta, `img_${Date.now()}.${extensio}`);
      original.copy(desti);

      setImatge({ ...imatge, uri: desti.uri, desada: true });
      setMissatge('Còpia desada a documents/imatges');
    } catch (e) {
      mostrarError(`No s'ha pogut desar la còpia: ${e.message}`, desarCopia);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenidor}>
      <Text style={styles.titol}>Imatges</Text>

      <View style={styles.fila}>
        <Pressable style={[styles.boto, ocupat && styles.desactivat]} onPress={triarDeGaleria} disabled={ocupat}>
          <Text style={styles.textBoto}>Galeria</Text>
        </Pressable>
        <Pressable style={[styles.boto, ocupat && styles.desactivat]} onPress={ferFoto} disabled={ocupat}>
          <Text style={styles.textBoto}>Càmera</Text>
        </Pressable>
      </View>

      {missatge !== '' && <Text style={styles.missatge}>{missatge}</Text>}

      {error && (
        <View style={styles.error}>
          <Text style={styles.textError}>{error.text}</Text>
          <View style={styles.fila}>
            <Pressable style={styles.botoPetit} onPress={error.reintentar}>
              <Text style={styles.textBoto}>Reintentar</Text>
            </Pressable>
            {error.configuracio && (
              <Pressable style={styles.botoPetit} onPress={() => Linking.openSettings()}>
                <Text style={styles.textBoto}>Obrir configuració</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}

      {imatge ? (
        <>
            <EntradaAnimada clau={imatge.uri} durada={600}>
            <Image
              source={{ uri: imatge.uri }}
              style={styles.imatge}
              resizeMode="contain"
              resizeMethod="resize"
              onError={(e) => setMissatge(`No s'ha pogut mostrar la imatge: ${e.nativeEvent?.error ?? 'error desconegut'}`)}
            />
            <FitxaImatge imatge={imatge} />
          </EntradaAnimada>
          {!imatge.desada && (
            <Pressable style={[styles.boto, styles.botoSecundari]} onPress={desarCopia}>
              <Text style={styles.textBoto}>Desar còpia permanent</Text>
            </Pressable>
          )}
        </>
      ) : (
        !missatge && !error && <Text style={styles.missatge}>Tria una imatge o fes una foto.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenidor: { padding: 16, gap: 12 },
  titol: { fontSize: 22, fontWeight: 'bold' },
  fila: { flexDirection: 'row', gap: 10 },
  boto: { flex: 1, backgroundColor: '#1e6fd9', padding: 12, borderRadius: 8, alignItems: 'center' },
  botoSecundari: { backgroundColor: '#2e8b57', flex: 0 },
  botoPetit: { backgroundColor: '#b3261e', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 },
  desactivat: { opacity: 0.5 },
  textBoto: { color: '#fff', fontWeight: '600' },
  missatge: { color: '#555', fontStyle: 'italic' },
  error: { backgroundColor: '#fdecea', padding: 12, borderRadius: 8, gap: 8 },
  textError: { color: '#b3261e' },
  imatge: { width: '100%', height: 260, backgroundColor: '#eee', borderRadius: 8 },
});