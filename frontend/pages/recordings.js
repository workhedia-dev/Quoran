import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Recorder from "../components/Recorder";
import api from "../services/api";

export default function RecordingsPage() {
  const [recordings, setRecordings] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [surahNumber, setSurahNumber] = useState("");
  const [ayahNumber, setAyahNumber] = useState("");

  async function loadRecordings() {
    try {
      const response = await api.get("/recordings", {
        params: {
          query: search || undefined,
          surahNumber: surahNumber || undefined,
          ayahNumber: ayahNumber || undefined,
        },
      });
      setRecordings(response.data.recordings);
    } catch (_error) {
      setError("Unable to load recordings.");
    }
  }

  useEffect(() => {
    loadRecordings();
  }, [ayahNumber, search, surahNumber]);

  return (
    <Layout>
      <div className="space-y-6">
        <section className="card-surface p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-accent">Recordings</p>
          <h2 className="mt-3 text-4xl font-semibold text-white">Practice and upload recitations.</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Use this page for general recitation recordings or review uploads saved from specific ayahs.
          </p>
        </section>

        <div className="card-surface p-6">
          <h3 className="text-xl font-semibold text-white">Quick Recording</h3>
          <p className="mt-1 text-sm text-muted">Record without attaching to a specific verse.</p>
          <div className="mt-5">
            <Recorder onUploaded={loadRecordings} />
          </div>
        </div>

        {error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

        <div className="card-surface p-5">
          <div className="grid gap-4 md:grid-cols-[1fr,180px,180px]">
            <div>
              <label className="mb-2 block text-sm text-muted">Search file name</label>
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Morning review, Al-Mulk, etc."
                className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-muted">Surah</label>
              <input
                type="number"
                min="1"
                value={surahNumber}
                onChange={(event) => setSurahNumber(event.target.value)}
                placeholder="67"
                className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-muted">Ayah</label>
              <input
                type="number"
                min="1"
                value={ayahNumber}
                onChange={(event) => setAyahNumber(event.target.value)}
                placeholder="1"
                className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {recordings.map((recording) => (
            <div key={recording.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-accent">
                    Surah {recording.surah_number || "-"} · Ayah {recording.ayah_number || "-"}
                  </p>
                  <p className="mt-2 text-white">{recording.file_name}</p>
                  <p className="mt-1 text-sm text-muted">
                    Uploaded {new Date(recording.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <audio
                controls
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"}${recording.file_path}`}
                className="mt-4 h-10 w-full"
              />
            </div>
          ))}
        </div>

        {!recordings.length && (
          <div className="card-surface p-6 text-sm text-muted">No recordings match the current filters.</div>
        )}
      </div>
    </Layout>
  );
}
