import { useEffect, useRef } from 'react';
import { Accelerometer } from 'expo-sensors';

const SEUIL_SECOUSSE_G = 1.8;
const ANTI_REBOND_MS = 1000;
const INTERVALLE_CAPTEUR_MS = 50;

/**
 * Détecte une secousse de l'appareil lorsque la norme de l'accélération dépasse 1,8 g,
 * avec un anti-rebond de 1 000 ms, et exécute `onSecousse`.
 */
export function useSecousse(onSecousse: () => void, actif = true) {
  const onSecousseRef = useRef(onSecousse);
  const dernierDeclenchementRef = useRef<number>(0);

  useEffect(() => {
    onSecousseRef.current = onSecousse;
  }, [onSecousse]);

  useEffect(() => {
    if (!actif) {
      return;
    }

    let monte = true;
    let subscription: ReturnType<typeof Accelerometer.addListener> | null =
      null;

    const demarrerEcoute = async () => {
      try {
        const disponible = await Accelerometer.isAvailableAsync();
        if (!disponible || !monte) {
          return;
        }

        Accelerometer.setUpdateInterval(INTERVALLE_CAPTEUR_MS);
        subscription = Accelerometer.addListener(({ x, y, z }) => {
          const norme = Math.sqrt(x * x + y * y + z * z);
          if (norme > SEUIL_SECOUSSE_G) {
            const maintenant = Date.now();
            if (maintenant - dernierDeclenchementRef.current >= ANTI_REBOND_MS) {
              dernierDeclenchementRef.current = maintenant;
              onSecousseRef.current();
            }
          }
        });
      } catch (error) {
        console.log('Erreur capteur accéléromètre:', error);
      }
    };

    demarrerEcoute();

    return () => {
      monte = false;
      subscription?.remove();
    };
  }, [actif]);
}
