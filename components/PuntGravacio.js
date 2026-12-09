import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

// Animació 1 · Batec en bucle mentre es grava (microexercici 5)
export default function PuntGravacio({ actiu }) {
  const batec = useRef(new Animated.Value(0)).current; // el valor que canvia: 0 → 1 → 0

  useEffect(() => {
    if (!actiu) {
      batec.setValue(0);
      return;
    }

    const bucle = Animated.loop(
      Animated.sequence([
        Animated.timing(batec, { toValue: 1, duration: 500, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(batec, { toValue: 0, duration: 500, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    );

    console.log('[Animació batec] inici');
    bucle.start(({ finished }) => {
      // un bucle només "acaba" quan l'aturam: finished = false
      console.log(`[Animació batec] ${finished ? 'finalitzada' : 'aturada'}`);
    });

    // Neteja: s'executa en aturar la gravació (actiu canvia) o en sortir de la pantalla
    return () => {
      bucle.stop();
      batec.setValue(0);
    };
  }, [actiu]);

  // Interpolació: un sol valor controla dues propietats
  const scale = batec.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] });
  const opacity = batec.interpolate({ inputRange: [0, 1], outputRange: [1, 0.4] });

  return (
    <Animated.View
      style={[styles.punt, actiu && styles.puntActiu, { opacity, transform: [{ scale }] }]}
    />
  );
}

const styles = StyleSheet.create({
  punt: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#bbb' },
  puntActiu: { backgroundColor: '#d32f2f' },
});