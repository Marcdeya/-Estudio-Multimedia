import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEvent, useEventListener } from 'expo';

// Fonts de vídeo: local, remot (descàrrega progressiva), HLS (streaming) i una de trencada
const FONTS = [
  {
    id: 'local',
    nom: 'Local',
    descripcio: 'MP4 (H.264 + AAC) inclòs a l\'app',
    font: require('../assets/video.mp4'),
  },
  {
    id: 'remot',
    nom: 'Remot',
    descripcio: 'MP4 per HTTP, descàrrega progressiva',
    font: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',  },
  {
    id: 'hls',
    nom: 'HLS',
    descripcio: 'Streaming adaptatiu (.m3u8)',
    font: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    id: 'trencat',
    nom: 'Trencat',
    descripcio: 'URL inexistent per provar els errors',
    font: 'https://example.com/no-existeix.mp4',
  },
];

const TEXT_ESTAT = {
  idle: 'Inactiu',
  loading: 'Carregant…',
  readyToPlay: 'Preparat',
  error: 'Error',
};

function formatSegons(segons) {
  const s = Math.max(0, Math.floor(segons ?? 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function VideoScreen() {
  const [fontActual, setFontActual] = useState(FONTS[0]);
  const [temps, setTemps] = useState(0);
  const [finals, setFinals] = useState(0);
  const [errorCanvi, setErrorCanvi] = useState('');

  // Demo 4: reproductor amb esdeveniments
  const player = useVideoPlayer(FONTS[0].font, (p) => {
    p.timeUpdateEventInterval = 0.5; // timeUpdate cada mig segon
  });

  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status, error } = useEvent(player, 'statusChange', { status: player.status });
  useEventListener(player, 'timeUpdate', (e) => setTemps(e.currentTime));
  useEventListener(player, 'playToEnd', () => setFinals((n) => n + 1));

  // Canviar de font sense crear un altre reproductor
  async function canviarFont(f) {
    setErrorCanvi('');
    setFontActual(f);
    setTemps(0);
    try {
      player.pause();
      await player.replaceAsync(f.font);
    } catch (e) {
      setErrorCanvi(`No s'ha pogut carregar la font "${f.nom}": ${e.message}`);
    }
  }

  function reproduirPausa() {
    if (isPlaying) {
      player.pause();
      return;
    }
    // Si ha acabat, tornam a l'inici
    if (player.duration > 0 && player.currentTime >= player.duration - 0.2) {
      player.currentTime = 0;
    }
    player.play();
  }

  const hiHaError = status === 'error' || errorCanvi !== '';
  const preparat = status === 'readyToPlay';

  return (
    <ScrollView contentContainerStyle={styles.contenidor}>
      <Text style={styles.titol}>Vídeo</Text>

      {/* Selector de font */}
      <View style={styles.fila}>
        {FONTS.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => canviarFont(f)}
            style={[styles.opcio, fontActual.id === f.id && styles.opcioActiva]}
          >
            <Text style={fontActual.id === f.id ? styles.textActiu : null}>{f.nom}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.descripcio}>{fontActual.descripcio}</Text>

      {/* Vídeo sense controls natius */}
      <View style={styles.marc}>
        <VideoView player={player} nativeControls={false} contentFit="contain" style={styles.video} />
        {status === 'loading' && (
          <View style={styles.capa}>
            <ActivityIndicator size="large" color="#fff" />
          </View>
        )}
      </View>

      {/* Controls propis */}
      <View style={styles.fila}>
        <Pressable style={[styles.boto, !preparat && styles.desactivat]} onPress={() => player.seekBy(-10)} disabled={!preparat}>
          <Text style={styles.textBoto}>−10 s</Text>
        </Pressable>
        <Pressable style={[styles.boto, styles.botoPrincipal, !preparat && styles.desactivat]} onPress={reproduirPausa} disabled={!preparat}>
          <Text style={styles.textBoto}>{isPlaying ? '❚❚ Pausa' : '▶ Reproduir'}</Text>
        </Pressable>
        <Pressable style={[styles.boto, !preparat && styles.desactivat]} onPress={() => player.seekBy(10)} disabled={!preparat}>
          <Text style={styles.textBoto}>+10 s</Text>
        </Pressable>
      </View>

      {/* Estat i esdeveniments */}
      <View style={styles.info}>
        <Text>
          <Text style={styles.negreta}>Estat: </Text>
          {TEXT_ESTAT[status] ?? status}
          {isPlaying ? ' · reproduint' : ''}
        </Text>
        <Text>
          <Text style={styles.negreta}>Temps: </Text>
          {formatSegons(temps)} / {formatSegons(player.duration)}
        </Text>
        <Text>
          <Text style={styles.negreta}>Reproduccions completes: </Text>
          {finals}
        </Text>
      </View>

      {/* Gestió d'errors */}
      {hiHaError && (
        <View style={styles.error}>
          <Text style={styles.textError}>
            {errorCanvi ||
              `No s'ha pogut reproduir el vídeo. Comprova la connexió o que el recurs existeixi.${error?.message ? `\n(${error.message})` : ''}`}
          </Text>
          <View style={styles.fila}>
            <Pressable style={styles.botoPetit} onPress={() => canviarFont(fontActual)}>
              <Text style={styles.textBoto}>Reintentar</Text>
            </Pressable>
            <Pressable style={styles.botoPetit} onPress={() => canviarFont(FONTS[0])}>
              <Text style={styles.textBoto}>Tornar al vídeo local</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenidor: { padding: 16, gap: 12 },
  titol: { fontSize: 22, fontWeight: 'bold' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcio: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: '#1e6fd9' },
  opcioActiva: { backgroundColor: '#1e6fd9' },
  textActiu: { color: '#fff', fontWeight: '600' },
  descripcio: { color: '#555', fontStyle: 'italic' },
  marc: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: 8, overflow: 'hidden' },
  video: { width: '100%', height: '100%' },
  capa: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  boto: { flex: 1, backgroundColor: '#1e6fd9', padding: 12, borderRadius: 8, alignItems: 'center' },
  botoPrincipal: { flex: 2 },
  botoPetit: { backgroundColor: '#b3261e', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 },
  desactivat: { opacity: 0.4 },
  textBoto: { color: '#fff', fontWeight: '600' },
  info: { padding: 12, backgroundColor: '#f2f4f7', borderRadius: 8, gap: 4 },
  negreta: { fontWeight: 'bold' },
  error: { backgroundColor: '#fdecea', padding: 12, borderRadius: 8, gap: 8 },
  textError: { color: '#b3261e' },
});