import AudioPlayer from "./AudioPlayer";
import Recorder from "./Recorder";

export default function VerseCard({ surah, ayah, onPracticeSaved, onRecordingUploaded }) {
  async function markPracticed() {
    await onPracticeSaved(ayah.ayahNumber);
  }

  return (
    <div className="card-surface p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm text-accent">
            Surah {surah.number} · Ayah {ayah.ayahNumber}
          </p>
          <h3 className="mt-1 text-lg font-medium text-white">
            {surah.name} <span className="font-arabic text-xl">{surah.arabicName}</span>
          </h3>
        </div>

        <AudioPlayer src={ayah.audioUrl} />
      </div>

      <p className="mt-6 text-right font-arabic text-3xl leading-[2.4] text-white">{ayah.text}</p>

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={markPracticed}
            className="rounded-xl border border-stroke px-4 py-2 text-sm text-white hover:border-accent hover:text-accent"
          >
            Mark as Practiced
          </button>
        </div>

        <Recorder
          surahNumber={surah.number}
          ayahNumber={ayah.ayahNumber}
          onUploaded={onRecordingUploaded}
        />
      </div>
    </div>
  );
}
