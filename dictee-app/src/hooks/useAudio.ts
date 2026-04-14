
// src/hooks/useAudio.ts
import { useState, useCallback, useEffect } from 'react';
import * as Speech from 'expo-speech';

interface UseTTSOptions {
  text:     string;
  language: string;
  speed:    number;
  pitch:    number;
}

export function useTTS({ text, language, speed, pitch }: UseTTSOptions) {
  const [isSpeaking,  setIsSpeaking]  = useState(false);
  const [isPaused,    setIsPaused]    = useState(false);
  const [hasFinished, setHasFinished] = useState(false);

  useEffect(() => {
    console.log('🎙️ useTTS monté avec:', {
      text:     text?.substring(0, 60),
      language,
      speed,
      pitch,
    });
    return () => { Speech.stop(); };
  }, []);

  const speak = useCallback(() => {
    console.log('▶️ speak() appelé');
    console.log('   text:', text?.substring(0, 60));
    console.log('   language:', language);
    console.log('   speed:', speed);
    console.log('   isSpeaking:', isSpeaking);

    if (!text || text.trim() === '') {
      console.log('❌ Texte vide — annulé');
      return;
    }

    if (isSpeaking) {
      console.log('⏹️ Stop en cours...');
      Speech.stop();
      setIsSpeaking(false);
      setIsPaused(false);
      return;
    }

    setHasFinished(false);
    setIsSpeaking(true);
    setIsPaused(false);

    Speech.speak(text, {
      language: language ?? 'fr-FR',
      rate:     speed    ?? 1.0,
      pitch:    pitch    ?? 1.0,
      onStart:   () => console.log('✅ TTS démarré'),
      onDone:    () => {
        console.log('✅ TTS terminé');
        setIsSpeaking(false);
        setHasFinished(true);
      },
      onStopped: () => {
        console.log('⏹️ TTS stoppé');
        setIsSpeaking(false);
      },
      onError: (e) => {
        console.log('❌ TTS erreur:', JSON.stringify(e));
        setIsSpeaking(false);
      },
    });
  }, [text, language, speed, pitch, isSpeaking]);

  const speakSlow = useCallback(() => {
    console.log('🐢 speakSlow() appelé');

    if (!text || text.trim() === '') {
      console.log('❌ Texte vide — annulé');
      return;
    }

    Speech.stop();
    setIsSpeaking(true);
    setHasFinished(false);

    Speech.speak(text, {
      language: language ?? 'fr-FR',
      rate:     Math.max(0.3, (speed ?? 1.0) * 0.6),
      pitch:    pitch    ?? 1.0,
      onStart:   () => console.log('✅ TTS lent démarré'),
      onDone:    () => {
        console.log('✅ TTS lent terminé');
        setIsSpeaking(false);
        setHasFinished(true);
      },
      onStopped: () => {
        console.log('⏹️ TTS lent stoppé');
        setIsSpeaking(false);
      },
      onError: (e) => {
        console.log('❌ TTS lent erreur:', JSON.stringify(e));
        setIsSpeaking(false);
      },
    });
  }, [text, language, speed, pitch]);

  const stop = useCallback(() => {
    console.log('⏹️ stop() appelé');
    Speech.stop();
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  return {
    speak,
    speakSlow,
    stop,
    isSpeaking,
    isPaused,
    hasFinished,
  };
}