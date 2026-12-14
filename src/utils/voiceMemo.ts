let recognition: any = null;
let durationInterval: ReturnType<typeof setInterval> | null = null;

export function isVoiceSupported(): boolean {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
}

export function isAudioRecordingSupported(): boolean {
  return 'MediaRecorder' in window;
}

export function startRecording(
  onResult: (transcript: string) => void,
  onDuration?: (seconds: number) => void,
  onError?: (error: string) => void
): void {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognition) {
    onError?.('Voice input not supported in this browser');
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  let finalTranscript = '';

  recognition.onstart = () => {
    duration = 0;
    durationInterval = setInterval(() => {
      duration++;
      onDuration?.(duration);
    }, 1000);
  };

  recognition.onresult = (event: any) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript + ' ';
        onResult(finalTranscript.trim());
      } else {
        interim += transcript;
      }
    }
  };

  recognition.onerror = (event: any) => {
    if (event.error !== 'no-speech') {
      onError?.(event.error);
    }
  };

  recognition.onend = () => {
    if (durationInterval) {
      clearInterval(durationInterval);
      durationInterval = null;
    }
  };

  recognition.start();
}

let duration = 0;

export function stopRecording(): string {
  if (recognition) {
    recognition.stop();
    recognition = null;
  }
  if (durationInterval) {
    clearInterval(durationInterval);
    durationInterval = null;
  }
  return '';
}
