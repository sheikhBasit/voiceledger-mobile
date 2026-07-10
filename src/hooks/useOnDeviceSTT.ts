import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { useState } from "react";

export function useOnDeviceSTT() {
  const [transcript, setTranscript] = useState("");
  useSpeechRecognitionEvent("result", (event) => setTranscript(event.results[0]?.transcript ?? ""));
  async function start(language = "en-US") {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) throw new Error("Speech permission denied");
    ExpoSpeechRecognitionModule.start({ lang: language, interimResults: true, continuous: false });
  }
  return { transcript, start, stop: () => ExpoSpeechRecognitionModule.stop() };
}
