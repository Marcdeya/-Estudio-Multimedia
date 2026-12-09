import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

// Animació 2 · Entrada amb fade + escala + desplaçament (demo 5)
// Es torna a executar cada vegada que canvia "clau" (per exemple, la uri de la imatge)
export default function EntradaAnimada({ clau, durada = 400, children }) {
  const progres = useRef(new Animated.Value(0)).current; // 0 → 1

  useEffect(() => {
    progres.setValue(0); // tornam a començar des de 0

    const animacio = Animated.timing(progres, {
      toValue: 1,
      duration: durada,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    console.log('[Animació entrada] inici');
    animacio.start(({ finished }) => {
      // finished = true si arriba al final; false si s'ha interromput
      console.log(`[Animació entrada] ${finished ? 'finalitzada' : 'interrompuda'}`);
    });

    // Neteja: si canvia la imatge a mitja animació o sortim de la pantalla
    return () => animacio.stop();
  }, [clau]);

  // Interpolació: un valor (progres) → tres propietats
  const translateY = progres.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });
  const scale = progres.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

  return (
    <Animated.View style={{ opacity: progres, transform: [{ translateY }, { scale }] }}>
      {children}
    </Animated.View>
  );
}