import { useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { ImageManipulator, SaveFormat, FlipType } from 'expo-image-manipulator';
import { File } from 'expo-file-system';

const AMPLADES = [
  { etiqueta: 'Original', valor: null },
  { etiqueta: '1600 px', valor: 1600 },
  { etiqueta: '800 px', valor: 800 },
  { etiqueta: '400 px', valor: 400 },
];
const FORMATS = [
  { etiqueta: 'JPEG', valor: SaveFormat.JPEG },
  { etiqueta: 'PNG', valor: SaveFormat.PNG },
  { etiqueta: 'WebP', valor: SaveFormat.WEBP },
];
const QUALITATS = [
  { etiqueta: '1.0', valor: 1 },
  { etiqueta: '0.8', valor: 0.8 },
  { etiqueta: '0.6', valor: 0.6 },
  { etiqueta: '0.4', valor: 0.4 },
];
const ROTACIONS = [
  { etiqueta: '0°', valor: 0 },
  { etiqueta: '90°', valor: 90 },
  { etiqueta: '180°', valor: 180 },
  { etiqueta: '270°', valor: 270 },
];
const SI_NO = [
  { etiqueta: 'No', valor: false },
  { etiqueta: 'Sí', valor: true },
];

function midaEnKB(uri) {
  try {
    const fitxer = new File(uri);
    return fitxer.exists ? Math.round(fitxer.size / 1024) : null;
  } catch {
    return null;
  }
}

function nomFormat(valor) {
  return FORMATS.find((f) => f.valor === valor)?.etiqueta ?? valor;
}

// Fila de botons per triar una opció
function Selector({ titol, opcions, valor, onCanvi, desactivat }) {
  return (
    <View style={styles.selector}>
      <Text style={styles.etiqueta}>{titol}</Text>
      <View style={styles.fila}>
        {opcions.map((o) => (
          <Pressable
            key={o.etiqueta}
            onPress={() => onCanvi(o.valor)}
            disabled={desactivat}
            style={[styles.opcio, valor === o.valor && styles.opcioActiva, desactivat && styles.desactivat]}
          >
            <Text style={valor === o.valor ? styles.textActiu : null}>{o.etiqueta}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function ProcessarScreen({ imatge }) {
  const [retallar, setRetallar] = useState(false);
  const [rotacio, setRotacio] = useState(0);
  const [mirall, setMirall] = useState(false);
  const [amplada, setAmplada] = useState(800);
  const [format, setFormat] = useState(SaveFormat.JPEG);
  const [qualitat, setQualitat] = useState(0.8);
  const [resultats, setResultats] = useState([]);
  const [ocupat, setOcupat] = useState(false);
  const [error, setError] = useState('');

  // Sense imatge no hi ha res a processar
  if (!imatge) {
    return (
      <View style={styles.contenidor}>
        <Text style={styles.titol}>Processar</Text>
        <Text style={styles.missatge}>Primer tria una imatge o fes una foto a la pestanya Imatges.</Text>
      </View>
    );
  }

  const kbOriginal = imatge.fileSize ? Math.round(imatge.fileSize / 1024) : midaEnKB(imatge.uri);

  // F2 · Cadena de transformacions: retallar → rotar → mirall → redimensionar → desar
  async function processar() {
    setError('');

    if (!new File(imatge.uri).exists) {
      setError('La imatge original ja no existeix (la memòria cau s\'ha buidat). Torna-la a triar o desa\'n una còpia.');
      return;
    }

    setOcupat(true);
    try {
      const context = ImageManipulator.manipulate(imatge.uri);
      const passos = [];
      // Anam calculant les dimensions per validar cada pas
      let w = imatge.width;
      let h = imatge.height;

      // 1 · Retallar un quadrat centrat (demo 2b)
      if (retallar) {
        const costat = Math.min(w, h);
        const originX = Math.floor((w - costat) / 2);
        const originY = Math.floor((h - costat) / 2);
        if (originX < 0 || originY < 0 || originX + costat > w || originY + costat > h) {
          throw new Error('el retall surt fora de la imatge');
        }
        context.crop({ originX, originY, width: costat, height: costat });
        w = costat;
        h = costat;
        passos.push(`retall ${costat}×${costat}`);
      }

      // 2 · Rotar: a 90° i 270° s'intercanvien amplada i alçada
      if (rotacio !== 0) {
        context.rotate(rotacio);
        if (rotacio % 180 !== 0) [w, h] = [h, w];
        passos.push(`rotació ${rotacio}°`);
      }

      // 3 · Mirall horitzontal
      if (mirall) {
        context.flip(FlipType.Horizontal);
        passos.push('mirall');
      }

      // 4 · Redimensionar (validam amb l'amplada que queda després dels passos anteriors)
      if (amplada) {
        if (amplada > w) {
          setError(`No es pot ampliar: després dels passos anteriors la imatge fa ${w} px d'amplada.`);
          return;
        }
        context.resize({ width: amplada });
        h = Math.round((h * amplada) / w);
        w = amplada;
        passos.push(`amplada ${amplada} px`);
      }

      const render = await context.renderAsync();
      const desada = await render.saveAsync({ format, compress: qualitat });

      // 5 · Validar el resultat: l'amplada ha de ser l'esperada
      const valida = desada.width === w;

      const nou = {
        id: Date.now().toString(),
        uri: desada.uri,
        width: desada.width,
        height: desada.height,
        format,
        qualitat: format === SaveFormat.PNG ? null : qualitat,
        kb: midaEnKB(desada.uri),
        passos: passos.length > 0 ? passos.join(' → ') : 'sense transformacions',
        valida,
      };
      setResultats((anteriors) => [nou, ...anteriors]);
    } catch (e) {
      setError(`No s'ha pogut processar la imatge: ${e.message}`);
    } finally {
      setOcupat(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenidor}>
      <Text style={styles.titol}>Processar</Text>

      <View style={styles.original}>
        <Image source={{ uri: imatge.uri }} style={styles.miniatura} />
        <Text>
          Original: {imatge.width} × {imatge.height} px · {kbOriginal ?? '?'} KB
        </Text>
      </View>

      <Selector titol="Retallar quadrat" opcions={SI_NO} valor={retallar} onCanvi={setRetallar} desactivat={ocupat} />
      <Selector titol="Rotació" opcions={ROTACIONS} valor={rotacio} onCanvi={setRotacio} desactivat={ocupat} />
      <Selector titol="Mirall" opcions={SI_NO} valor={mirall} onCanvi={setMirall} desactivat={ocupat} />
      <Selector titol="Amplada" opcions={AMPLADES} valor={amplada} onCanvi={setAmplada} desactivat={ocupat} />
      <Selector titol="Format" opcions={FORMATS} valor={format} onCanvi={setFormat} desactivat={ocupat} />
      <Selector
        titol="Qualitat"
        opcions={QUALITATS}
        valor={qualitat}
        onCanvi={setQualitat}
        desactivat={ocupat || format === SaveFormat.PNG}
      />

      <Pressable style={[styles.boto, ocupat && styles.desactivat]} onPress={processar} disabled={ocupat}>
        {ocupat ? <ActivityIndicator color="#fff" /> : <Text style={styles.textBoto}>Processar</Text>}
      </Pressable>

      {error !== '' && (
        <View style={styles.error}>
          <Text style={styles.textError}>{error}</Text>
          <Pressable style={styles.botoPetit} onPress={processar}>
            <Text style={styles.textBoto}>Reintentar</Text>
          </Pressable>
        </View>
      )}

      {resultats.length > 0 && (
        <View style={styles.resultats}>
          <View style={styles.capcalera}>
            <Text style={styles.subtitol}>Resultats ({resultats.length})</Text>
            <Pressable onPress={() => setResultats([])}>
              <Text style={styles.enllac}>Esborrar</Text>
            </Pressable>
          </View>
          {resultats.map((r) => (
            <View key={r.id} style={styles.resultat}>
              <Image source={{ uri: r.uri }} style={styles.miniatura} resizeMode="contain" />
              <View style={styles.infoResultat}>
                <Text style={styles.negreta}>
                  {nomFormat(r.format)} {r.qualitat !== null ? `· q ${r.qualitat}` : '· sense pèrdua'}
                </Text>
                <Text>{r.width} × {r.height} px</Text>
                <Text>
                  {r.kb ?? '?'} KB
                  {r.kb && kbOriginal ? ` (${Math.round((r.kb / kbOriginal) * 100)} % de l'original)` : ''}
                </Text>
                <Text style={styles.passos}>{r.passos}</Text>
                <Text style={r.valida ? styles.ok : styles.textError}>
                  {r.valida ? '✓ Dimensions correctes' : '✗ Dimensions inesperades'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenidor: { padding: 16, gap: 12 },
  titol: { fontSize: 22, fontWeight: 'bold' },
  subtitol: { fontSize: 16, fontWeight: 'bold' },
  missatge: { color: '#555', fontStyle: 'italic' },
  original: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  miniatura: { width: 60, height: 60, borderRadius: 6, backgroundColor: '#eee' },
  selector: { gap: 6 },
  etiqueta: { fontWeight: '600' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcio: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: '#1e6fd9' },
  opcioActiva: { backgroundColor: '#1e6fd9' },
  textActiu: { color: '#fff', fontWeight: '600' },
  desactivat: { opacity: 0.4 },
  boto: { backgroundColor: '#1e6fd9', padding: 12, borderRadius: 8, alignItems: 'center' },
  botoPetit: { backgroundColor: '#b3261e', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, alignSelf: 'flex-start' },
  textBoto: { color: '#fff', fontWeight: '600' },
  error: { backgroundColor: '#fdecea', padding: 12, borderRadius: 8, gap: 8 },
  textError: { color: '#b3261e' },
  ok: { color: '#2e8b57' },
  resultats: { gap: 10 },
  capcalera: { flexDirection: 'row', justifyContent: 'space-between' },
  enllac: { color: '#1e6fd9' },
  resultat: { flexDirection: 'row', gap: 10, alignItems: 'center', padding: 8, backgroundColor: '#f2f4f7', borderRadius: 8 },
  infoResultat: { flex: 1 },
  negreta: { fontWeight: 'bold' },
  passos: { color: '#555', fontSize: 12 },
});