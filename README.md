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
- **F2 Processament:** (pendent)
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


## 7. Problemes trobats

- `Unable to resolve "react-native-safe-area-context"`: la plantilla blank no l'inclou. Solució: `npx expo install react-native-safe-area-context`.
- `Expo stopped waiting for the ADB package query`: l'emulador estava `offline`. Solució: reiniciar ADB i fer *Cold Boot* de l'emulador.

## 8. Limitacions conegudes

- La URI que retorna expo-image-picker és a la memòria cau i el sistema la pot esborrar; per això l'app permet desar-ne una còpia permanent a `documents/imatges`.
- `fileSize` no sempre ve informat per l'image-picker; en aquest cas la mida es llegeix del fitxer amb `expo-file-system`.
- Els textos de permís de `app.json` només es mostren en una development build, no a Expo Go.

## 9. Fonts i llicències dels recursos

- (pendent)