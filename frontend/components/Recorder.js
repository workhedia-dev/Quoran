import { useEffect, useMemo, useRef, useState } from "react";
import api from "../services/api";

export default function Recorder({ surahNumber, ayahNumber, onUploaded }) {
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const audioUrl = useMemo(() => (audioBlob ? URL.createObjectURL(audioBlob) : ""), [audioBlob]);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [audioUrl]);

  async function startRecording() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch (_error) {
      setError("Microphone access is required to record your recitation.");
    }
  }

  function stopRecording() {
    if (!mediaRecorderRef.current) {
      return;
    }

    mediaRecorderRef.current.stop();
    setIsRecording(false);
  }

  async function uploadRecording() {
    if (!audioBlob) {
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, `surah-${surahNumber}-ayah-${ayahNumber || "general"}.webm`);
      if (surahNumber) {
        formData.append("surahNumber", String(surahNumber));
      }
      if (ayahNumber) {
        formData.append("ayahNumber", String(ayahNumber));
      }

      const response = await api.post("/recordings", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (onUploaded) {
        onUploaded(response.data.recording);
      }
    } catch (uploadError) {
      setError(uploadError?.response?.data?.message || "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-stroke bg-night/70 p-4">
      <div className="flex flex-wrap items-center gap-3">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-slate-950"
          >
            Record
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white"
          >
            Stop
          </button>
        )}

        {audioUrl && <audio controls src={audioUrl} className="h-10" />}

        <button
          type="button"
          onClick={uploadRecording}
          disabled={!audioBlob || isUploading}
          className="rounded-xl border border-stroke px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? "Uploading..." : "Upload Recording"}
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
    </div>
  );
}
