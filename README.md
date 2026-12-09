# Estudi Multimèdia

Pràctica final UT3 · Mòdul 0489 Programació Multimèdia i Dispositius Mòbils · CFGS DAM

Autor: Marc Deya Masdeu

Aplicació React Native + Expo que integra imatges, processament d'imatges, àudio, vídeo i animacions.

## 1. Versions

| Paquet | Versió |
|---|---|
| expo | ~58.1.1 |
| react | 19.3.0 |
| react-native | 0.88.1 |
| expo-image-picker | ~58.0.10 |
| expo-image-manipulator | ~58.0.16 |
| expo-file-system | ~58.0.16 |
| expo-audio | ~58.0.12 |
| expo-asset | ~58.0.21 |
| expo-video | ~58.0.14 |
| react-native-safe-area-context | ~5.11.1 |

Totes les llibreries d'Expo s'han instal·lat amb `npx expo install` per garantir la compatibilitat amb l'SDK 58.

## 2. Instruccions d'execució

```bash
npm install
npx expo start
```
Escanejar el QR amb Expo Go (Android) o prémer `a` per obrir-la a l'emulador d'Android.

## 3. Entorn de desenvolupament

- **Expo Go:** app ja compilada amb els mòduls d'Expo inclosos. S'ha usat per desenvolupar i provar totes les funcionalitats en primer pla.
- **Development build:** la pròpia app compilada amb el codi natiu. Necessària per als textos de permís personalitzats (`app.json`) i per a l'àudio en segon pla.
- **Emulador:** Android Studio, Pixel 4.
- **Dispositiu físic:** Samsung Galaxy A52 (SM-A525F/DS), Android 14, amb Expo Go, connectat per la mateixa xarxa wifi que el PC.

**Justificació de l'entorn de cada prova:**
- **Emulador (Expo Go):** s'hi han fet totes les proves de lògica, permisos i errors, perquè permet denegar i tornar a donar permisos des de Configuració ràpidament, simular la càmera i veure els missatges de la consola.
- **Dispositiu físic (Expo Go):** necessari per comprovar la càmera i el micròfon reals (l'emulador simula la càmera i depèn del micròfon del PC) i el rendiment del vídeo i les animacions.
- **Development build:** no ha estat necessària perquè totes les llibreries usades (expo-image-picker, expo-image-manipulator, expo-audio, expo-video) estan incloses a Expo Go i l'app no usa àudio en segon pla. Només caldria per veure els textos de permís personalitzats de `app.json`.

## 4. Permisos

| Permís | Per què |
|---|---|
| Càmera | Fer fotografies (F1). Sempre necessari. |
| Galeria / fotos | Triar imatges (F1). Es demana per poder gestionar el "no". |
| Micròfon | Gravar notes de veu (F3). |

## 5. Funcionalitats

- **F1 Imatges:** galeria, càmera, permisos, fitxa de la imatge i còpia permanent fora de la memòria cau.
- **F2 Processament:** cadena de transformacions (retall quadrat centrat → rotació → mirall → redimensionar) amb validació a cada pas i del resultat final; conversió a JPEG, PNG i WebP amb qualitat ajustable i comparativa de mides.
- **F3 Àudio:** gravació de notes de veu (AAC/.m4a, 44,1 kHz) amb permís de micròfon, estat i comptador; llista de notes amb reproducció, pausa, barra de progrés, velocitat 1×/1,5×/2× i esborrat amb confirmació (també del fitxer).
- **F4 Vídeo:** reproductor expo-video amb fonts local (MP4), remota (descàrrega progressiva) i HLS; controls propis (reproduir/pausa, −10 s/+10 s), estat, temps i reproduccions completes amb els esdeveniments statusChange, playingChange, timeUpdate i playToEnd; gestió d'errors amb Reintentar.
- **F5 Animacions:** (1) batec en bucle del punt de gravació (`Animated.loop` + `sequence`, interpolació a escala i opacitat, aturada en parar la gravació o sortir de la pantalla); (2) entrada de la imatge (`Animated.timing` amb interpolació a opacitat, desplaçament i escala, es repeteix en canviar la imatge). Totes dues registren l'inici i el final a la consola i s'aturen a la neteja del `useEffect`.

## 6. Taula de proves

| Cas | Emulador | Dispositiu | Resultat |
|---|---|---|---|
| Triar imatge de la galeria | ✅ | ✅ | Es mostra la imatge i la fitxa |
| Cancel·lar la galeria | ✅ | ✅ | "Cap imatge seleccionada" |
| Fer foto amb la càmera | ✅ | ✅ | Imatge amb origen "càmera" (càmera real al dispositiu) |
| Cancel·lar la càmera | ✅ | | "Cap foto feta" |
| Permís de càmera denegat | ✅ | ✅ | Missatge, Reintentar i Obrir configuració |
| Desar còpia permanent | ✅ | ✅ | La imatge passa de la memòria cau a documents/imatges |
| Mostrar una foto de 16 Mpx després de desar-la |✅ | ✅ | Abans de la correcció quedava en gris; amb resizeMethod="resize" es mostra correctament |
| Redimensionar a 800 px i convertir a JPEG 0.8 | ✅ | ✅ | Emulador: 800 × 1066 px, 11 KB (38 %) · Dispositiu: 800 × 1778 px, 109 KB (91 %) |
| JPEG 0.4 | ✅ | | 9 KB (31 %) |
| WebP 0.6 | ✅ | | 3 KB (10 %) |
| PNG (sense pèrdua) | ✅ | | 13 KB (45 %) |
| Redimensionar a 400 px, JPEG 0.8 | ✅ | | 400 × 533 px, 5 KB (17 %) |
| Ampliar a 1600 px una imatge de 1440 px | ✅ | | Error controlat: "No es pot ampliar" |
| Processar sense imatge | ✅ | | Missatge "Primer tria una imatge" |
| Retallar quadrat + 800 px | ✅ | | 800 × 800 px, passos: retall 1440×1440 → amplada 800 px |
| Rotar 90° + 800 px | ✅ | | 800 × 600 px (s'intercanvien amplada i alçada) |
| Cadena completa: retall → 90° → mirall → 400 px | ✅ | ✅ | Emulador: 400 × 400 px, WebP 2 KB · Dispositiu: 400 × 400 px, JPEG 19 KB; dimensions validades |
| Retallar + ampliar a 1600 px | ✅ | ✅ | Error controlat: emulador 1440 px, dispositiu 921 px després del retall |
| Comparar formats (800 px, q 0.8) | ✅ | ✅ | Emulador: JPEG 11 · PNG 13 · WebP 4 KB · Dispositiu: JPEG 109 · PNG 871 · WebP 46 KB → recomana WebP |
| Gravar nota de veu | ✅ | ✅ | Punt vermell, estat "Gravant" i comptador; en aturar apareix a la llista amb la durada |
| Gravar dues notes | ✅ | | La més recent apareix a dalt |
| Canviar de pestanya i tornar | ✅ | | Les notes es conserven (estat a App.js) |
| Tocar Gravar dues vegades | ✅ | | No inicia una segona gravació |
| Permís de micròfon denegat | ✅ | ✅ | Missatge, botó Gravar desactivat i Obrir configuració |
| Reproduir una nota | ✅ | ✅ | Estat "Reproduint", barra de progrés; al dispositiu se sent la veu gravada |
| Pausa i continuar | ✅ | | Es reprèn des del punt on s'havia aturat |
| Reproduir de nou en acabar | ✅ | | Torna a començar des de 0:00 (seekTo(0)) |
| Velocitat 2× | ✅ | ✅ | setPlaybackRate(2): la reproducció va el doble de ràpid |
| Esborrar nota | ✅ | ✅ | Demana confirmació i esborra la nota i el fitxer .m4a |
| Vídeo local (assets/video.mp4) | ✅ | ✅ | Es reprodueix amb controls propis; playToEnd compta les reproduccions |
| Vídeo remot (MP4 per HTTP) | ✅ | ✅ | Descàrrega progressiva: comença a reproduir mentre baixa |
| Vídeo HLS (.m3u8) | ✅ | ✅ | Streaming adaptatiu; −10 s / +10 s amb seekBy |
| URL remota retirada (Google, 403) | ✅ | | Estat "error", missatge i Reintentar; es va substituir la URL |
| Font trencada (URL inexistent) | ✅ | ✅ | Estat "error", controls desactivats, Reintentar i Tornar al vídeo local |
| Batec mentre es grava | ✅ | ✅ | Loop scale 1→1,5 i opacity 1→0,4; consola: inici / aturada |
| Canviar de pestanya mentre es grava | ✅ | | La neteja del useEffect atura el bucle, sense avisos |
| Entrada de la imatge | ✅ | ✅ | Fade + translateY + escala (600 ms); consola: inici / finalitzada |
| Canviar la durada de l'entrada a 2000 ms | ✅ | | L'animació es veu més lenta (canvi en directe) |


### Captures F1

| Inici | Galeria |
|---|---|
| ![Inici](docs/captures/Inicio.png) | ![Galeria](docs/captures/Prueba_Galeria.png) |

| Petició de permís | Permís denegat |
|---|---|
| ![Permisos](docs/captures/Permisos.png) | ![Permís denegat](docs/captures/permiso_denegado.png) |

| Còpia permanent |
|---|
| ![Còpia permanent](docs/captures/copia_permanent.png) |


### Comparativa de formats (F2)

Imatge original: 1440 × 1920 px, 29 KB.

![Resultats F2](docs/captures/f2_resultats.png)


![Cadena de transformacions](docs/captures/f2_cadena.png)


![Comparativa de formats](docs/captures/f2_comparativa.png)

**Conclusions:**
1. **La resolució redueix més la mida que la qualitat.** Passar de 800 a 400 px redueix un 55 % (11 → 5 KB), mentre que baixar la qualitat de 0.8 a 0.4 només un 18 % (11 → 9 KB) i empitjora més la imatge. Reduir l'amplada a la meitat deixa una quarta part dels píxels.
2. **WebP és el format més lleuger:** amb la mateixa resolució i qualitat (800 px, q 0.8) ocupa 4 KB, davant dels 11 KB de JPEG i els 13 KB de PNG. És el millor per a imatges que s'envien per xarxa. **PNG és el més pesat** perquè no té pèrdua: és adequat per a icones, captures o imatges amb transparència, no per a fotografies.
3. La imatge de prova és *pixel art* amb pocs colors, cosa que afavoreix PNG; amb una fotografia real la diferència entre PNG i els formats amb pèrdua seria encara més gran.

**Prova en dispositiu amb una fotografia real** (800 × 1778 px, q 0.8):

| Format | Mida | % de l'original |
|---|---|---|
| JPEG | 109 KB | 91 % |
| PNG | 871 KB | 726 % |
| WebP | 46 KB | 38 % |

Amb una fotografia real, PNG ocupa 7 vegades més que l'original: un format sense pèrdua no és adequat per a fotos. WebP ocupa menys de la meitat que JPEG amb la mateixa qualitat. JPEG gairebé no redueix perquè la càmera ja havia comprimit la foto (q 0.8) i només es redueix de 921 a 800 px d'amplada.

| Comparativa (dispositiu) | Gravant (dispositiu) |
|---|---|
| ![Comparativa](docs/captures/dispositiu_comparativa.jpg) | ![Gravant](docs/captures/dispositiu_gravant.jpg) |

### Captures F3

| Gravant | Llista de notes | Permís denegat |
|---|---|---|
| ![Gravant](docs/captures/f3_gravant.png) | ![Notes](docs/captures/f3_notes.png) | ![Permís denegat](docs/captures/f3_permis_denegat.png) |

| Reproduint | Esborrar |
|---|---|
| ![Reproduint](docs/captures/f3_reproduint.png) | ![Esborrar](docs/captures/f3_esborrar.png) |

### Captures F4

| Local | Remot | HLS | Error |
|---|---|---|---|
| ![Local](docs/captures/f4_local.png) | ![Remot](docs/captures/f4_remot.png) | ![HLS](docs/captures/f4_hls.png) | ![Error](docs/captures/f4_error.png) |

### Captures F5

| Batec (consola) | Entrada (consola) |
|---|---|
| ![Batec](docs/captures/f5_batec_consola.png) | ![Entrada](docs/captures/f5_entrada_consola.png) |

## 7. Problemes trobats

- `Unable to resolve "react-native-safe-area-context"`: la plantilla blank no l'inclou. Solució: `npx expo install react-native-safe-area-context`.
- `Expo stopped waiting for the ADB package query`: l'emulador estava `offline`. Solució: reiniciar ADB i fer *Cold Boot* de l'emulador.
- `Cannot read property 'length' of undefined` a AudioScreen: App.js no passava la prop `notes`. Solució: passar `notes` i `setNotes` des de App.js i afegir el valor per defecte `notes = []`.
- `Element type is invalid ... got: object`: el component `PuntGravacio` s'importava abans de tenir el fitxer desat amb `export default`. Solució: desar el component amb l'export correcte.
- El vídeo remot de prova de Google retornava **403**: l'app ho va gestionar com a error (estat `error` + Reintentar) i es va substituir per un vídeo CC0 de MDN.
- **Imatge en gris al dispositiu després de desar-ne la còpia:** amb una foto real de 16 Mpx (3468 × 4624, 4 MB), el component `Image` no la dibuixava (a l'emulador no passava perquè la imatge de prova feia 29 KB). Solució: `resizeMethod="resize"`, que fa que Android redueixi la imatge a la mida del requadre abans de dibuixar-la, i `onError` per mostrar un missatge si no es pot carregar.

## 8. Limitacions conegudes

- La URI que retorna expo-image-picker és a la memòria cau i el sistema la pot esborrar; per això l'app permet desar-ne una còpia permanent a `documents/imatges`.
- `fileSize` no sempre ve informat per l'image-picker; en aquest cas la mida es llegeix del fitxer amb `expo-file-system`.
- Els textos de permís de `app.json` només es mostren en una development build, no a Expo Go.
- La llista de notes de veu es guarda en memòria (`useState` a App.js): es conserva en canviar de pestanya, però es perd si l'app es tanca o si Android la reinicia (per exemple, en retirar un permís). Els fitxers .m4a queden a la memòria cau.
- El micròfon de l'emulador depèn de l'opció *Enable Host Microphone Access* i del micròfon del PC; la gravació amb so real s'ha de comprovar en dispositiu.
- Els vídeos remot i HLS depenen de servidors externs que poden canviar o retirar els recursos (va passar amb el vídeo de prova de Google, que va passar a retornar 403).
- El vídeo local pesa uns 20 MB; en una app real s'hauria de comprimir o servir en remot.
- RTP/RTCP només es tracta a nivell conceptual: l'app practica el streaming amb HLS.

## 9. Fonts i llicències dels recursos

| Recurs | Font | Llicència |
|---|---|---|
| `assets/video.mp4` | Gravació pròpia de la pantalla del videojoc *Dead by Daylight* | Contingut del joc © Behaviour Interactive; ús educatiu |
| Vídeo remot `flower.mp4` | MDN Web Docs (Mozilla) | CC0 (domini públic) |
| Vídeo HLS *Big Buck Bunny* | test-streams.mux.dev | © Blender Foundation, CC BY 3.0 |
| Imatges de prova | Fotografies i captures pròpies | Pròpies |


## 10. Estructura del projecte

```
App.js                     menú i estat compartit (imatge, notes)
screens/
  ImatgesScreen.js         F1 · galeria, càmera, permisos, còpia permanent
  ProcessarScreen.js       F2 · cadena de transformacions i formats
  AudioScreen.js           F3 · gravació
  VideoScreen.js           F4 · reproductor local, remot i HLS
components/
  FitxaImatge.js           F1 · dades de la imatge
  NotaVeu.js               F3 · reproductor de cada nota
  PuntGravacio.js          F5 · animació de batec
  EntradaAnimada.js        F5 · animació d'entrada
assets/video.mp4           vídeo local
docs/captures/             captures de les proves
```

## 11. Vídeo de demostració

[Vídeo de demostració (2:41) — Samsung Galaxy A52, Expo Go](https://drive.google.com/file/d/1afqcvatwO-GSCmJqsTyVkZBSzcU4B2C6/view?usp=drive_link)

Contingut: F1 foto amb la càmera i còpia permanent · F2 cadena de transformacions i comparativa de formats · F3 gravació i reproducció a 2× · F4 vídeo local, remot, HLS i font trencada · gestió del permís de micròfon denegat.