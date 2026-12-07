import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Linking } from 'react-native';
import {
  useAudioRecorder,
  useAudioRecorderState,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from 'expo-audio';
import NotaVeu from '../components/NotaVeu';

// 65000 ms → "1:05"
export function formatTemps(millis) {
  const segons = Math.floor((millis ?? 0) / 1000);
  return `${Math.floor(segons / 60)}:${String(segons % 60).padStart(2, '0')}`;
}

export default function AudioScreen({ notes, setNotes }) {
  // HIGH_QUALITY: 44 100 Hz, estèreo, AAC dins .m4a (diapositiva 20)
  const gravadora = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const estatGravadora = useAudioRecorderState(gravadora); // isRecording, durationMillis

  const [permis, setPermis] = useState(null); // null = comprovant · true · false
  const [potTornarAPreguntar, setPotTornarAPreguntar] = useState(true);
  const [error, setError] = useState(null); // { text, reintentar }

  // Demanar permís de micròfon en obrir la pantalla (demo 3a)
  async function demanarPermis() {
    setError(null);
    try {
      const resposta = await requestRecordingPermissionsAsync();
      setPermis(resposta.granted);
      setPotTornarAPreguntar(resposta.canAskAgain);
      if (resposta.granted) {
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      }
    } catch (e) {
      setError({ text: `No s'ha pogut comprovar el permís: ${e.message}`, reintentar: demanarPermis });
    }
  }

  useEffect(() => {
    demanarPermis();
  }, []);

  // Estats: inactiu → prepareToRecordAsync() → preparat → record() → gravant
  async function iniciar() {
    if (estatGravadora.isRecording) return; // evita gravar dues vegades seguides
    setError(null);
    try {
      await gravadora.prepareToRecordAsync();
      gravadora.record();
    } catch (e) {
      setError({ text: `No es pot gravar: ${e.message}`, reintentar: iniciar });
    }
  }

  // gravant → stop() → aturat → uri
  async function aturar() {
    try {
      const durada = estatGravadora.durationMillis; // la llegim abans d'aturar
      await gravadora.stop();
      if (!gravadora.uri) throw new Error('no s\'ha generat cap fitxer');
      const nova = {
        id: Date.now().toString(),
        uri: gravadora.uri,
        durada,
        nom: `Nota ${notes.length + 1}`,
      };
      setNotes((anteriors) => [nova, ...anteriors]);
    } catch (e) {
      setError({ text: `No s'ha pogut desar la gravació: ${e.message}`, reintentar: aturar });
    }
  }
  function esborrarNota(id) {
    setNotes((anteriors) => anteriors.filter((n) => n.id !== id));
  }

  const gravant = estatGravadora.isRecording;

  return (
    <ScrollView contentContainerStyle={styles.contenidor}>
      <Text style={styles.titol}>Àudio</Text>

      {/* Permís denegat: el botó Gravar queda desactivat i s'explica per què */}
      {permis === false && (
        <View style={styles.error}>
          <Text style={styles.textError}>
            Sense permís de micròfon no es poden gravar notes de veu.
          </Text>
          <View style={styles.fila}>
            {potTornarAPreguntar ? (
              <Pressable style={styles.botoPetit} onPress={demanarPermis}>
                <Text style={styles.textBoto}>Tornar a demanar</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.botoPetit} onPress={() => Linking.openSettings()}>
                <Text style={styles.textBoto}>Obrir configuració</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}

      {/* Estat de la gravació */}
      <View style={styles.estat}>
        <View style={[styles.punt, gravant && styles.puntActiu]} />
        <Text style={styles.textEstat}>
          {permis === null ? 'Comprovant permís…' : gravant ? 'Gravant' : 'Inactiu'}
        </Text>
        <Text style={styles.comptador}>{formatTemps(estatGravadora.durationMillis)}</Text>
      </View>

      <Pressable
        style={[styles.boto, gravant && styles.botoAturar, !permis && styles.desactivat]}
        onPress={gravant ? aturar : iniciar}
        disabled={!permis}
      >
        <Text style={styles.textBoto}>{gravant ? '■ Aturar' : '● Gravar'}</Text>
      </Pressable>

      {error && (
        <View style={styles.error}>
          <Text style={styles.textError}>{error.text}</Text>
          <Pressable style={styles.botoPetit} onPress={error.reintentar}>
            <Text style={styles.textBoto}>Reintentar</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.subtitol}>Notes de veu ({notes.length})</Text>
      {notes.length === 0 ? (
        <Text style={styles.missatge}>Encara no hi ha cap nota gravada.</Text>
      ) : (
                notes.map((nota) => <NotaVeu key={nota.id} nota={nota} onEsborrar={esborrarNota} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenidor: { padding: 16, gap: 12 },
  titol: { fontSize: 22, fontWeight: 'bold' },
  subtitol: { fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  missatge: { color: '#555', fontStyle: 'italic' },
  fila: { flexDirection: 'row', gap: 8 },
  estat: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: '#f2f4f7', borderRadius: 8 },
  punt: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#bbb' },
  puntActiu: { backgroundColor: '#d32f2f' },
  textEstat: { flex: 1, fontWeight: '600' },
  comptador: { fontSize: 20, fontVariant: ['tabular-nums'] },
  boto: { backgroundColor: '#1e6fd9', padding: 14, borderRadius: 8, alignItems: 'center' },
  botoAturar: { backgroundColor: '#d32f2f' },
  botoPetit: { backgroundColor: '#b3261e', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, alignSelf: 'flex-start' },
  desactivat: { opacity: 0.4 },
  textBoto: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { backgroundColor: '#fdecea', padding: 12, borderRadius: 8, gap: 8 },
  textError: { color: '#b3261e' },
  nota: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, backgroundColor: '#f2f4f7', borderRadius: 8 },
  negreta: { fontWeight: 'bold' },
});