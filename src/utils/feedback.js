import { createAudioPlayer } from 'expo-audio';
import { Vibration } from 'react-native';
import { usePrefs } from '../store/prefs';

let player;

// Tells the driver a scan worked, in the ways chosen in Settings.
export function scanFeedback() {
  const { beep, vibrate } = usePrefs.getState();
  if (vibrate) Vibration.vibrate(80);
  if (beep) {
    player ??= createAudioPlayer(require('../../assets/beep.wav'));
    player.seekTo(0);
    player.play();
  }
}
