import { useRef, useState } from "react";

export default function AudioPlayer({ src }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  async function playAudio() {
    if (!audioRef.current) {
      return;
    }
    await audioRef.current.play();
    setIsPlaying(true);
  }

  function pauseAudio() {
    if (!audioRef.current) {
      return;
    }
    audioRef.current.pause();
    setIsPlaying(false);
  }

  async function repeatAudio() {
    if (!audioRef.current) {
      return;
    }
    audioRef.current.currentTime = 0;
    await audioRef.current.play();
    setIsPlaying(true);
  }

  return (
    <div className="flex items-center gap-2">
      <audio ref={audioRef} src={src} onEnded={() => setIsPlaying(false)} preload="none" />
      <button
        type="button"
        onClick={isPlaying ? pauseAudio : playAudio}
        className="rounded-lg border border-stroke px-3 py-2 text-xs text-white hover:border-accent hover:text-accent"
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
      <button
        type="button"
        onClick={repeatAudio}
        className="rounded-lg border border-stroke px-3 py-2 text-xs text-white hover:border-accent hover:text-accent"
      >
        Repeat
      </button>
    </div>
  );
}
