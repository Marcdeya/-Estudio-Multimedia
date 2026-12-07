import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { File } from 'expo-file-system';

const VELOCITATS = [1, 1.5, 2];

// 65.3 s → "1:05"
function formatSegons(segons) {
  const s = Math.floor(segons ?? 0);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function NotaVeu({ nota, onEsborrar }) {
  const reproductor = useAudioPlayer(nota.uri); // un reproductor per nota (demo 3b)
  const estat = useAudioPlayerStatus(reproductor); // playing, currentTime, duration, isLoaded…
  const [error, setError] = useState('');

  async function reproduirPausa() {
    setError('');
    try {
      if (!new File(nota.uri).exists) throw new Error('el fitxer de la nota ja no existeix');
      if (estat.playing) {
        reproductor.pause();
        return;
      }
      // Quan acaba no torna a l'inici sol: hi tornam nosaltres
      if (estat.didJustFinish || estat.currentTime >= estat.duration) {
        await reproductor.seekTo(0);
      }
      reproductor.play();
    } catch (e) {
      setError(`No es pot reproduir: ${e.message}`);
    }
  }

  function canviarVelocitat(v) {
    reproductor.setPlaybackRate(v);
  }

  function esborrar() {
    Alert.alert('Esborrar nota', `Segur que vols esborrar "${nota.nom}"? No es pot desfer.`, [
      { text: 'Cancel·lar', style: 'cancel' },
      {
        text: 'Esborrar',
        style: 'destructive',
        onPress: () => {
          try {
            reproductor.pause();
            const fitxer = new File(nota.uri);
            if (fitxer.exists) fitxer.delete(); // esborram també el fitxer .m4a
          } catch {
            // si el fitxer ja no hi és, només el treim de la llista
          }
          onEsborrar(nota.id);
        },
      },
    ]);
  }

  const durada = estat.duration || (nota.durada ?? 0) / 1000;
  const progres = durada ? Math.min(estat.currentTime / durada, 1) : 0;
  const textEstat = !estat.isLoaded
    ? 'Carregant…'
    : estat.isBuffering
    ? 'Carregant…'
    : estat.playing
    ? 'Reproduint'
    : 'Aturat';

  return (
    <View style={styles.nota}>
      <View style={styles.capcalera}>
        <Text style={styles.nom}>{nota.nom}</Text>
        <Text style={styles.estat}>{textEstat}</Text>
      </View>

      <View style={styles.barra}>
        <View style={[styles.progres, { width: `${progres * 100}%` }]} />
      </View>

      <View style={styles.fila}>
        <Pressable style={[styles.boto, !estat.isLoaded && styles.desactivat]} onPress={reproduirPausa} disabled={!estat.isLoaded}>
          <Text style={styles.textBoto}>{estat.playing ? '❚❚ Pausa' : '▶ Reproduir'}</Text>
        </Pressable>
        <Text style={styles.temps}>
          {formatSegons(estat.currentTime)} / {formatSegons(durada)}
        </Text>
      </View>

      <View style={styles.fila}>
        {VELOCITATS.map((v) => (
          <Pressable
            key={v}
            onPress={() => canviarVelocitat(v)}
            style={[styles.opcio, estat.playbackRate === v && styles.opcioActiva]}
          >
            <Text style={estat.playbackRate === v ? styles.textActiu : null}>{v}×</Text>
          </Pressable>
        ))}
        <Pressable onPress={esborrar} style={styles.esborrar}>
          <Text style={styles.textEsborrar}>Esborrar</Text>
        </Pressable>
      </View>

      {error !== '' && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  nota: { padding: 12, backgroundColor: '#f2f4f7', borderRadius: 8, gap: 8 },
  capcalera: { flexDirection: 'row', justifyContent: 'space-between' },
  nom: { fontWeight: 'bold' },
  estat: { color: '#555', fontSize: 12 },
  barra: { height: 6, backgroundColor: '#dde1e7', borderRadius: 3, overflow: 'hidden' },
  progres: { height: 6, backgroundColor: '#1e6fd9' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  boto: { backgroundColor: '#1e6fd9', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 6 },
  desactivat: { opacity: 0.4 },
  textBoto: { color: '#fff', fontWeight: '600' },
  temps: { fontVariant: ['tabular-nums'] },
  opcio: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: '#1e6fd9' },
  opcioActiva: { backgroundColor: '#1e6fd9' },
  textActiu: { color: '#fff', fontWeight: '600' },
  esborrar: { marginLeft: 'auto' },
  textEsborrar: { color: '#b3261e', fontWeight: '600' },
  error: { color: '#b3261e' },
});