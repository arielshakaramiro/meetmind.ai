import { useEffect, useRef, useState } from "react";
import { tr } from "../lib/i18n";

const TYPES = [["audio/webm", "webm"], ["audio/mp4", "m4a"], ["audio/ogg", "ogg"]];

export default function useRecorder(onDone, onError) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [stream, setStream] = useState(null);
  const recorder = useRef(null);
  const discard = useRef(false);

  useEffect(() => {
    if (!recording) return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  // Matikan mikrofon bila pindah halaman saat merekam.
  useEffect(() => {
    discard.current = false;
    return () => {
      discard.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  const start = async () => {
    let media;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: true });
      const [mimeType, extension] = TYPES.find(([t]) => MediaRecorder.isTypeSupported(t));
      const chunks = [];
      recorder.current = new MediaRecorder(media, { mimeType });
      recorder.current.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      recorder.current.onstop = () => {
        media.getTracks().forEach((t) => t.stop());
        if (!discard.current) onDone(new File(chunks, `${tr("recording", "rekaman")}.${extension}`, { type: mimeType }));
      };
      recorder.current.start();
      setSeconds(0);
      setStream(media);
      setRecording(true);
    } catch {
      media?.getTracks().forEach((t) => t.stop());
      onError(tr("Cannot access the microphone. Check your browser permission.", "Mikrofon tidak bisa diakses. Cek izin browser."));
    }
  };

  const stop = () => {
    recorder.current?.stop();
    setStream(null);
    setRecording(false);
  };

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return { recording, time, stream, start, stop };
}
