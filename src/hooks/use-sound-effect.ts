import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';

export function useSoundEffect(source: number) {
  const player = useAudioPlayer(source);

  return useCallback(() => {
    player.seekTo(0);
    player.play();
  }, [player]);
}
