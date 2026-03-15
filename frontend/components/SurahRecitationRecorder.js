import { useEffect, useMemo, useRef, useState } from "react";

export default function SurahRecitationRecorder({
  onAnalyze,
  disabled,
  compact = false,
  onRecordingStateChange,
}) {
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      if (onRecordingStateChange) {
        onRecordingStateChange(true);
      }
    } catch (_error) {
      setError("Microphone access is required to analyze recitation.");
    }
  }

  function stopRecording() {
    if (!mediaRecorderRef.current) {
      return;
    }

    mediaRecorderRef.current.stop();
    setIsRecording(false);
    if (onRecordingStateChange) {
      onRecordingStateChange(false);
    }
  }

  async function submitForAnalysis() {
    if (!audioBlob || !onAnalyze) {
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onAnalyze(audioBlob);
    } catch (submitError) {
      setError(submitError?.response?.data?.message || "Recitation analysis failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={compact ? "" : "rounded-2xl border border-stroke bg-night/70 p-4"}>
      <div className={`flex flex-wrap items-center ${compact ? "justify-between gap-4" : "gap-3"}`}>
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            disabled={disabled || isSubmitting}
            className={`disabled:cursor-not-allowed disabled:opacity-60 ${
              compact
                ? "flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#96f7b6,#4fd398_58%,#23905e)] text-white shadow-[0_0_40px_rgba(82,212,149,0.38)]"
                : "rounded-xl bg-accent px-4 py-2 text-sm font-medium text-slate-950"
            }`}
          >
            {compact ? (
              <>
                <span className="text-xs uppercase tracking-[0.28em] opacity-80">Mic</span>
                <span className="mt-1 text-lg font-semibold">Rec</span>
              </>
            ) : (
              "Record Recitation"
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className={
              compact
                ? "flex h-24 w-24 flex-col items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_0_30px_rgba(244,63,94,0.3)]"
                : "rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white"
            }
          >
            {compact ? (
              <>
                <span className="text-xs uppercase tracking-[0.28em] opacity-80">Mic</span>
                <span className="mt-1 text-lg font-semibold">Stop</span>
              </>
            ) : (
              "Stop"
            )}
          </button>
        )}

        <div className={`flex-1 ${compact ? "min-w-0" : ""}`}>
          {audioUrl && <audio controls src={audioUrl} className={`h-10 ${compact ? "w-full" : ""}`} />}

          <button
            type="button"
            onClick={submitForAnalysis}
            disabled={!audioBlob || disabled || isSubmitting}
            className={`mt-3 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              compact
                ? "rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-accent/40 hover:bg-white/10"
                : "rounded-xl border border-stroke px-4 py-2"
            }`}
          >
            {isSubmitting ? "Analyzing..." : "Analyze Surah"}
          </button>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
    </div>
  );
}
