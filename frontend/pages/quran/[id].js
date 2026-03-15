import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import VerseCard from "../../components/VerseCard";
import api from "../../services/api";

export default function SurahDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [surahData, setSurahData] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [ayahFilter, setAyahFilter] = useState("");

  useEffect(() => {
    if (!id) {
      return;
    }

    async function loadSurah() {
      try {
        const response = await api.get(`/quran/surahs/${id}`, {
          params: {
            query: query || undefined,
            ayah: ayahFilter || undefined,
          },
        });
        setSurahData(response.data);
      } catch (_error) {
        setError("Unable to load this Surah.");
      }
    }

    loadSurah();
  }, [ayahFilter, id, query]);

  async function savePractice(ayahNumber) {
    await api.post("/progress", {
      surahNumber: Number(id),
      ayahNumber,
    });
    setMessage(`Saved Surah ${id}, Ayah ${ayahNumber} to your progress history.`);
  }

  function handleRecordingUploaded() {
    setMessage("Recording uploaded successfully.");
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-3 text-sm text-muted">
          <Link href="/quran" className="text-accent">
            Back to Surahs
          </Link>
        </div>

        <section className="card-surface p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-accent">Surah View</p>
          <h2 className="mt-3 text-4xl font-semibold text-white">
            {surahData?.surah?.name || "Loading..."}{" "}
            <span className="font-arabic text-4xl">{surahData?.surah?.arabicName || ""}</span>
          </h2>
          <p className="mt-3 text-muted">
            Listen to each ayah, repeat it, record yourself, and save your progress.
          </p>
        </section>

        {message && <p className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</p>}
        {error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

        <section className="card-surface p-5">
          <div className="grid gap-4 md:grid-cols-[1fr,220px]">
            <div>
              <label className="mb-2 block text-sm text-muted">Search Ayah Text</label>
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter by Arabic text or ayah number"
                className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-muted">Ayah Number</label>
              <input
                type="number"
                min="1"
                value={ayahFilter}
                onChange={(event) => setAyahFilter(event.target.value)}
                placeholder="e.g. 5"
                className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              />
            </div>
          </div>
        </section>

        <div className="space-y-4">
          {surahData?.ayahs?.map((ayah) => (
            <VerseCard
              key={ayah.globalNumber}
              surah={surahData.surah}
              ayah={ayah}
              onPracticeSaved={savePractice}
              onRecordingUploaded={handleRecordingUploaded}
            />
          ))}
        </div>

        {surahData && !surahData.ayahs.length && (
          <div className="card-surface p-6 text-sm text-muted">No ayahs match the current filters.</div>
        )}
      </div>
    </Layout>
  );
}
