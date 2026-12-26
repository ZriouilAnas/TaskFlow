import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import { WS_URL } from '../services/api';

const DELAI_INITIAL_MS = 1000;
const DELAI_MAX_MS = 30000;

export interface TacheTempsReel {
  id: string | number;
  terminee?: boolean | number;
  [cle: string]: any;
}

interface EvenementWebSocket {
  type: 'tache_creee' | 'tache_modifiee' | 'tache_supprimee' | string;
  payload?: any;
}

function normaliserTache<T extends TacheTempsReel>(tache: T): T {
  return {
    ...tache,
    terminee: Boolean(tache.terminee),
  };
}

/**
 * Connecte l'application en WebSocket pour recevoir les événements temps réel
 * (`tache_creee`, `tache_modifiee`, `tache_supprimee`) avec reconnexion progressive
 * (1 s, 2 s, 4 s… jusqu'à 30 s max).
 */
export function useTempsReel<T extends TacheTempsReel>(
  setTaches: Dispatch<SetStateAction<T[]>>,
  wsUrl: string = WS_URL,
  actif = true
) {
  const [connecte, setConnecte] = useState(false);
  const delaiReconnexionRef = useRef(DELAI_INITIAL_MS);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!actif) {
      return;
    }

    let demonte = false;

    const nettoyerTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const planifierReconnexion = () => {
      if (demonte || timerRef.current) {
        return;
      }

      const delai = delaiReconnexionRef.current;
      delaiReconnexionRef.current = Math.min(delai * 2, DELAI_MAX_MS);

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (!demonte) {
          connecter();
        }
      }, delai);
    };

    const appliquerEvenement = (evenement: EvenementWebSocket) => {
      const { type, payload } = evenement;
      if (!payload) {
        return;
      }

      if (type === 'tache_creee') {
        const nouvelleTache = normaliserTache(payload as T);
        setTaches((precedentes) => {
          const existe = precedentes.some(
            (t) => String(t.id) === String(nouvelleTache.id)
          );
          if (existe) {
            return precedentes.map((t) =>
              String(t.id) === String(nouvelleTache.id)
                ? { ...t, ...nouvelleTache }
                : t
            );
          }
          console.log('new tache via WEBSOCKET:' + nouvelleTache.titre + 'with id : ' + nouvelleTache.id)
          return [nouvelleTache, ...precedentes];
        });
        return;
      }

      if (type === 'tache_modifiee') {
        const tacheModifiee = normaliserTache(payload as T);
        setTaches((precedentes) =>
          precedentes.map((t) =>
            String(t.id) === String(tacheModifiee.id)
              ? { ...t, ...tacheModifiee }
              : t
          )
        );
        console.log('modifier tache via WEBSOCKET:' + tacheModifiee.titre + 'with id: ' + ' ' + tacheModifiee.id )
        return;
      }

      if (type === 'tache_supprimee') {
        const idSupprime =
          typeof payload === 'object' ? payload.id : payload;
        if (idSupprime === undefined || idSupprime === null) {
          return;
        }
        setTaches((precedentes) =>
          precedentes.filter((t) => String(t.id) !== String(idSupprime))
        );
        console.log('tache supprimer vias socket' + 'with id : ' + ' ' + idSupprime)
      }
    };

    const connecter = () => {
      if (demonte) {
        return;
      }

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (demonte) {
            ws.close();
            return;
          }
          setConnecte(true);
          delaiReconnexionRef.current = DELAI_INITIAL_MS;
          nettoyerTimer();
        };

        ws.onmessage = (event) => {
          if (demonte) {
            return;
          }
          try {
            const data: EvenementWebSocket = JSON.parse(event.data);
            appliquerEvenement(data);
          } catch (err) {
            console.log('Message WebSocket invalide:', err);
          }
        };

        ws.onerror = (err) => {
          if (demonte) {
            return;
          }
          console.log('Erreur WebSocket:', err);
        };

        ws.onclose = () => {
          if (demonte) {
            return;
          }
          setConnecte(false);
          wsRef.current = null;
          planifierReconnexion();
        };
      } catch (err) {
        console.log('Impossible de se connecter au WebSocket:', err);
        planifierReconnexion();
      }
    };

    connecter();

    return () => {
      demonte = true;
      nettoyerTimer();
      if (wsRef.current) {
        wsRef.current.onopen = null;
        wsRef.current.onmessage = null;
        wsRef.current.onerror = null;
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
      setConnecte(false);
    };
  }, [setTaches, wsUrl, actif]);

  return { connecte };
}
