import { Audio } from "expo-av";
import { useState } from "react";

export function useAudioRecorder() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  async function start() {
    const permission = await Audio.requestPermissionsAsync();
    if (!permission.granted) throw new Error("Microphone permission is required.");
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const result = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    setRecording(result.recording);
  }
  async function stop() {
    if (!recording) return null;
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);
    return uri;
  }
  return { recording, start, stop };
}
