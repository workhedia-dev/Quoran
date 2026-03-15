import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../services/api";

export default function QuranBrowserPage() {
  const [surahs, setSurahs] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [revelationType, setRevelationType] = useState("all");

  useEffect(() => {
    async function loadSurahs() {
      try {
        const response = await api.get("/quran/surahs");
        setSurahs(response.data.surahs);
      } catch (_error) {
        setError("Unable to load Surahs.");
      }
    }

    loadSurahs();
  }, []);

  const filteredSurahs = useMemo(() => {
    return surahs.filter((surah) => {
      const matchesSearch =
        !search ||
        surah.name.toLowerCase().includes(search.toLowerCase()) ||
        surah.arabicName.includes(search) ||
        String(surah.number).includes(search);

      const matchesRevelation =
        revelationType === "all" || surah.revelationType.toLowerCase() === revelationType.toLowerCase();

      return matchesSearch && matchesRevelation;
    });
  }, [revelationType, search, surahs]);

  return (
    <Layout>
      <div className="space-y-6">
        <section className="card-surface p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-accent">Quran Browser</p>
          <h2 className="mt-3 text-4xl font-semibold text-white">Browse every Surah and verse.</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Open a Surah to read the Arabic text, listen to each ayah, record your recitation, and track practice.
          </p>
        </section>

        {error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

        <section className="card-surface p-5">
          <div className="grid gap-4 md:grid-cols-[1.2fr,0.8fr]">
            <div>
              <label className="mb-2 block text-sm text-muted">Search Surah</label>
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by number, English name, or Arabic name"
                className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-muted">Revelation Type</label>
              <select
                value={revelationType}
                onChange={(event) => setRevelationType(event.target.value)}
                className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              >
                <option value="all">All</option>
                <option value="meccan">Meccan</option>
                <option value="medinan">Medinan</option>
              </select>
            </div>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredSurahs.map((surah) => (
            <Link key={surah.number} href={`/quran/${surah.number}`} className="card-surface p-5 transition hover:border-accent">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-accent">Surah {surah.number}</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">{surah.name}</h3>
                  <p className="mt-1 font-arabic text-2xl text-white">{surah.arabicName}</p>
                </div>
                <span className="rounded-full bg-accentSoft px-3 py-1 text-xs text-accent">{surah.ayahCount} ayahs</span>
              </div>
              <p className="mt-4 text-sm text-muted">{surah.revelationType}</p>
            </Link>
          ))}
        </div>

        {!filteredSurahs.length && (
          <div className="card-surface p-6 text-sm text-muted">No Surahs match the current filters.</div>
        )}
      </div>
    </Layout>
  );
}
