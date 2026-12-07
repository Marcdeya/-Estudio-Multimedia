import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ImatgesScreen from './screens/ImatgesScreen';
import ProcessarScreen from './screens/ProcessarScreen';
import AudioScreen from './screens/AudioScreen';
import VideoScreen from './screens/VideoScreen';

const PANTALLES = [
  { id: 'imatges', nom: 'Imatges' },
  { id: 'processar', nom: 'Processar' },
  { id: 'audio', nom: 'Àudio' },
  { id: 'video', nom: 'Vídeo' },
];

export default function App() {
  const [pantalla, setPantalla] = useState('imatges');
  const [imatge, setImatge] = useState(null); 
  const [notes, setNotes] = useState([]); // notes de veu (es conserven en canviar de pestanya)

  return (
    <SafeAreaView style={styles.app}>
      <View style={styles.menu}>
        {PANTALLES.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => setPantalla(p.id)}
            style={[styles.boto, pantalla === p.id && styles.botoActiu]}
          >
            <Text style={[styles.textBoto, pantalla === p.id && styles.textActiu]}>
              {p.nom}
            </Text>
          </Pressable>
        ))}
      </View>

      {pantalla === 'imatges' && <ImatgesScreen imatge={imatge} setImatge={setImatge} />}
      {pantalla === 'processar' && <ProcessarScreen imatge={imatge} />}
      {pantalla === 'audio' && <AudioScreen notes={notes} setNotes={setNotes} />}
      {pantalla === 'video' && <VideoScreen />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#fff' },
  menu: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#ddd' },
  boto: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  botoActiu: { backgroundColor: '#1e6fd9' },
  textBoto: { fontWeight: '600', color: '#333' },
  textActiu: { color: '#fff' },
});