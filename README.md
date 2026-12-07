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
- **Dispositiu físic:** (pendent)

## 4. Permisos

| Permís | Per què |
|---|---|
| Càmera | Fer fotografies (F1). Sempre necessari. |
| Galeria / fotos | Triar imatges (F1). Es demana per poder gestionar el "no". |
| Micròfon | Gravar notes de veu (F3). |

## 5. Funcionalitats

- **F1 Imatges:** galeria, càmera, permisos, fitxa de la imatge i còpia permanent fora de la memòria cau.
- **F2 Processament:** cadena de transformacions (retall quadrat centrat → rotació → mirall → redimensionar) amb validació a cada pas i del resultat final; conversió a JPEG, PNG i WebP amb qualitat ajustable i comparativa de mides.

- **F3 Àudio:** (pendent)
- **F4 Vídeo:** (pendent)
- **F5 Animacions:** (pendent)

## 6. Taula de proves

| Cas | Emulador | Dispositiu | Resultat |
|---|---|---|---|
| Triar imatge de la galeria | ✅ | | Es mostra la imatge i la fitxa |
| Cancel·lar la galeria | ✅ | | "Cap imatge seleccionada" |
| Fer foto amb la càmera | ✅ | | Imatge amb origen "càmera" |
| Cancel·lar la càmera | ✅ | | "Cap foto feta" |
| Permís de càmera denegat | ✅ | | Missatge, Reintentar i Obrir configuració |
| Desar còpia permanent | ✅ | | La imatge passa de la memòria cau a documents/imatges |
| Redimensionar a 800 px i convertir a JPEG 0.8 | ✅ | | 800 × 1066 px, 11 KB (38 %) |
| JPEG 0.4 | ✅ | | 9 KB (31 %) |
| WebP 0.6 | ✅ | | 3 KB (10 %) |
| PNG (sense pèrdua) | ✅ | | 13 KB (45 %) |
| Redimensionar a 400 px, JPEG 0.8 | ✅ | | 400 × 533 px, 5 KB (17 %) |
| Ampliar a 1600 px una imatge de 1440 px | ✅ | | Error controlat: "No es pot ampliar" |
| Processar sense imatge | ✅ | | Missatge "Primer tria una imatge" |
| Retallar quadrat + 800 px | ✅ | | 800 × 800 px, passos: retall 1440×1440 → amplada 800 px |
| Rotar 90° + 800 px | ✅ | | 800 × 600 px (s'intercanvien amplada i alçada) |
| Cadena completa: retall → 90° → mirall → 400 px, WebP 0.6 | ✅ | | 400 × 400 px, 2 KB (7 %), dimensions validades |
| Retallar + ampliar a 1600 px | ✅ | | Error controlat: després del retall només fa 1440 px |
| Comparar formats (800 px, q 0.8) | ✅ | | JPEG 11 KB · PNG 13 KB · WebP 4 KB → recomana WebP |
| Gravar nota de veu | ✅ | | Punt vermell, estat "Gravant" i comptador; en aturar apareix a la llista amb la durada |
| Gravar dues notes | ✅ | | La més recent apareix a dalt |
| Canviar de pestanya i tornar | ✅ | | Les notes es conserven (estat a App.js) |
| Tocar Gravar dues vegades | ✅ | | No inicia una segona gravació |
| Permís de micròfon denegat | ✅ | | Missatge, botó Gravar desactivat i Obrir configuració |
| Reproduir una nota | ✅ | | Estat "Reproduint", barra de progrés i temps actual / durada |
| Pausa i continuar | ✅ | | Es reprèn des del punt on s'havia aturat |
| Reproduir de nou en acabar | ✅ | | Torna a començar des de 0:00 (seekTo(0)) |
| Velocitat 2× | ✅ | | setPlaybackRate(2): la reproducció va el doble de ràpid |
| Esborrar nota | ✅ | | Demana confirmació i esborra la nota i el fitxer .m4a |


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
2. **WebP és el format més lleuger** (3 KB, menys d'un terç que JPEG amb qualitat similar): és el millor per a imatges que s'envien per xarxa. **PNG és el més pesat** perquè no té pèrdua: és adequat per a icones, captures o imatges amb transparència, no per a fotografies.

### Captures F3

| Gravant | Llista de notes | Permís denegat |
|---|---|---|
| ![Gravant](docs/captures/f3_gravant.png) | ![Notes](docs/captures/f3_notes.png) | ![Permís denegat](docs/captures/f3_permis_denegat.png) |

| Reproduint | Esborrar |
|---|---|
| ![Reproduint](docs/captures/f3_reproduint.png) | ![Esborrar](docs/captures/f3_esborrar.png) |

## 7. Problemes trobats

- `Unable to resolve "react-native-safe-area-context"`: la plantilla blank no l'inclou. Solució: `npx expo install react-native-safe-area-context`.
- `Expo stopped waiting for the ADB package query`: l'emulador estava `offline`. Solució: reiniciar ADB i fer *Cold Boot* de l'emulador.

## 8. Limitacions conegudes

- La URI que retorna expo-image-picker és a la memòria cau i el sistema la pot esborrar; per això l'app permet desar-ne una còpia permanent a `documents/imatges`.
- `fileSize` no sempre ve informat per l'image-picker; en aquest cas la mida es llegeix del fitxer amb `expo-file-system`.
- Els textos de permís de `app.json` només es mostren en una development build, no a Expo Go.
- La llista de notes de veu es guarda en memòria (`useState` a App.js): es conserva en canviar de pestanya, però es perd si l'app es tanca o si Android la reinicia (per exemple, en retirar un permís). Els fitxers .m4a queden a la memòria cau.
- El micròfon de l'emulador depèn de l'opció *Enable Host Microphone Access* i del micròfon del PC; la gravació amb so real s'ha de comprovar en dispositiu.

## 9. Fonts i llicències dels recursos

- (pendent)