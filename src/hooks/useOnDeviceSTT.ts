import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { useState } from "react";

export function useOnDeviceSTT() {
  const [transcript, setTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  useSpeechRecognitionEvent("result", (event) => {
    const text = event.results[0]?.transcript ?? "";
    setTranscript(text);
    if (event.isFinal) setFinalTranscript(text);
  });
  async function start(language = "en-US") {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) throw new Error("Speech permission denied");
    setTranscript("");
    setFinalTranscript("");
    ExpoSpeechRecognitionModule.start({ lang: language, interimResults: true, continuous: false });
  }
  return { transcript, finalTranscript, start, stop: () => ExpoSpeechRecognitionModule.stop() };
}
