import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';

export function useSoundEffect(source: number) {
  const player = useAudioPlayer(source);

  return useCallback(() => {
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // Playback can be blocked (e.g. browser autoplay policy) — safe to ignore.
    }
  }, [player]);
}
