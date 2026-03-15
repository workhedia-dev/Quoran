import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import RecitationResult from "../../components/RecitationResult";
import SurahRecitationRecorder from "../../components/SurahRecitationRecorder";
import api from "../../services/api";

export default function SurahRecitationPage() {
  const [surahs, setSurahs] = useState([]);
  const [selectedSurah, setSelectedSurah] = useState("");
  const [surahPreview, setSurahPreview] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [transcription, setTranscription] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("errors");
  const [memorizationMode, setMemorizationMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentPageNumber, setCurrentPageNumber] = useState(null);

  useEffect(() => {
    async function loadSurahs() {
      try {
        const response = await api.get("/quran/surahs");
        setSurahs(response.data.surahs);
        if (response.data.surahs[0]) {
          setSelectedSurah(String(response.data.surahs[0].number));
        }
      } catch (_error) {
        setError("Unable to load Surah list.");
      }
    }

    loadSurahs();
  }, []);

  useEffect(() => {
    if (!selectedSurah) {
      return;
    }

    async function loadPreview() {
      try {
        const response = await api.get(`/quran/surahs/${selectedSurah}`);
        setSurahPreview(response.data);
      } catch (_error) {
        setError("Unable to load Surah preview.");
      }
    }

    loadPreview();
  }, [selectedSurah]);

  useEffect(() => {
    if (surahPreview?.surah?.mushafPages?.length) {
      setCurrentPageNumber(surahPreview.surah.mushafPages[0]);
    }
  }, [surahPreview?.surah?.mushafPages]);

  async function analyze(blob) {
    if (!selectedSurah) {
      return;
    }

    setError("");
    setIsLoading(true);

    const formData = new FormData();
    formData.append("audio", blob, `surah-${selectedSurah}-analysis.webm`);
    formData.append("surahNumber", selectedSurah);

    try {
      const response = await api.post("/recitation/analyze-surah", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setAnalysis(response.data.analysis);
      setTranscription(response.data.transcription);
      setActiveTab("errors");
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Unable to analyze the recitation. Check the backend OpenAI configuration."
      );
      throw requestError;
    } finally {
      setIsLoading(false);
    }
  }

  const sourceAyahs = analysis?.ayahBreakdown?.length
    ? analysis.ayahBreakdown
    : (surahPreview?.ayahs || []).map((ayah) => ({
        ayahNumber: ayah.ayahNumber,
        text: ayah.text,
        tokenStates: [],
        incorrectWords: 0,
        missingWords: 0,
        page: ayah.page,
        juz: ayah.juz,
        hizbQuarter: ayah.hizbQuarter,
      }));

  const surahPages = surahPreview?.surah?.mushafPages || [];
  const resolvedPageNumber = currentPageNumber || surahPages[0] || null;
  const currentPageIndex = surahPages.findIndex((page) => page === resolvedPageNumber);

  const visibleAyahs = sourceAyahs.filter((ayah) =>
    resolvedPageNumber ? ayah.page === resolvedPageNumber : true
  );

  useEffect(() => {
    if (!analysis?.currentAyah) {
      return;
    }

    const matchedAyah = sourceAyahs.find((ayah) => ayah.ayahNumber === analysis.currentAyah);
    if (matchedAyah?.page) {
      setCurrentPageNumber(matchedAyah.page);
    }
  }, [analysis?.currentAyah, sourceAyahs]);

  function renderAyahContent(ayah) {
    const hasAnalysis = ayah.tokenStates?.length > 0;
    const isPerfect = hasAnalysis && ayah.incorrectWords === 0 && ayah.missingWords === 0;
    const shouldHideAyah = memorizationMode && (isRecording || !isPerfect);

    if (shouldHideAyah) {
      return (
        <span className="rounded-xl border border-dashed border-stroke bg-night/40 px-3 py-1 text-white/25">
          ••• ••• •••
        </span>
      );
    }

    if (!hasAnalysis) {
      return (
        <span className="font-arabic text-[2rem] leading-[2.5] text-[#18130d]">
          {ayah.text}
          <span className="mx-2 inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-[#8c7a52]/40 bg-[#f7efd6] px-2 text-[1rem] leading-none text-[#6b5b39] align-middle">
            {ayah.ayahNumber}
          </span>
        </span>
      );
    }

    return (
      <span className="flex flex-wrap justify-end gap-2">
        {ayah.tokenStates.map((tokenState, index) => {
          const tokenClass =
            tokenState.status === "incorrect"
              ? "bg-rose-500/16 text-rose-900 border-rose-700/25"
              : tokenState.status === "missing"
                ? "bg-amber-500/18 text-amber-900 border-amber-700/25"
                : tokenState.status === "close"
                  ? "bg-teal-500/12 text-teal-900 border-teal-700/20"
                  : "bg-transparent text-[#18130d] border-transparent";

          return (
            <span
              key={`${ayah.ayahNumber}-${index}`}
              className={`rounded-xl border px-2 py-1 font-arabic text-[1.9rem] leading-[1.9] ${tokenClass}`}
            >
              {tokenState.token}
            </span>
          );
        })}
        <span className="mx-2 inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-[#8c7a52]/40 bg-[#f7efd6] px-2 text-[1rem] leading-none text-[#6b5b39]">
          {ayah.ayahNumber}
        </span>
      </span>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <section className="card-surface p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-accent">Surah Recitation</p>
          <h2 className="mt-3 text-4xl font-semibold text-white">Read by page, not by stacked cards.</h2>
          <p className="mt-3 max-w-3xl text-muted">
            The reading surface now behaves like a paged mushaf area. Move between pages, keep the platform styling, and still use hide-until-correct memorization mode.
          </p>
        </section>

        {error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

        <div className="grid gap-6 xl:grid-cols-[360px,1fr]">
          <div className="space-y-6">
            <section className="card-surface p-6">
              <h3 className="text-xl font-semibold text-white">Session Controls</h3>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-muted">Choose Surah</label>
                  <select
                    value={selectedSurah}
                    onChange={(event) => setSelectedSurah(event.target.value)}
                    className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
                  >
                    {surahs.map((surah) => (
                      <option key={surah.number} value={surah.number}>
                        {surah.number}. {surah.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-stroke bg-night/60 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">Display</p>
                    <p className="mt-2 text-lg font-semibold text-white">{memorizationMode ? "Memorization" : "Mushaf"}</p>
                  </div>
                  <div className="rounded-2xl border border-stroke bg-night/60 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">Status</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {isRecording ? "Recording" : isLoading ? "Analyzing" : analysis ? "Reviewed" : "Ready"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setMemorizationMode(false)}
                    className={`flex-1 rounded-xl px-4 py-3 text-sm ${
                      !memorizationMode ? "bg-accentSoft text-accent" : "border border-stroke text-muted"
                    }`}
                  >
                    Show Mushaf
                  </button>
                  <button
                    type="button"
                    onClick={() => setMemorizationMode(true)}
                    className={`flex-1 rounded-xl px-4 py-3 text-sm ${
                      memorizationMode ? "bg-accentSoft text-accent" : "border border-stroke text-muted"
                    }`}
                  >
                    Hide Until Correct
                  </button>
                </div>

                <SurahRecitationRecorder
                  onAnalyze={analyze}
                  disabled={!selectedSurah || isLoading}
                  onRecordingStateChange={setIsRecording}
                />
              </div>
            </section>

            <section className="card-surface p-6">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("errors")}
                  className={`rounded-full px-4 py-2 text-sm ${
                    activeTab === "errors" ? "bg-accentSoft text-accent" : "bg-night/60 text-muted"
                  }`}
                >
                  Errors
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("stats")}
                  className={`rounded-full px-4 py-2 text-sm ${
                    activeTab === "stats" ? "bg-accentSoft text-accent" : "bg-night/60 text-muted"
                  }`}
                >
                  Stats
                </button>
              </div>

              <div className="mt-5">
                {analysis ? (
                  <RecitationResult result={analysis} activeTab={activeTab} />
                ) : (
                  <p className="text-sm text-muted">
                    Record a page recitation, analyze it, then review errors, transcript data, and the next expected word here.
                  </p>
                )}
              </div>
            </section>
          </div>

          <section className="card-surface overflow-hidden p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stroke pb-5">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-accent">Reading Surface</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">
                  {surahPreview?.surah?.name || "Loading"}{" "}
                  <span className="font-arabic text-3xl">{surahPreview?.surah?.arabicName || ""}</span>
                </h3>
              </div>

              <div className="rounded-2xl border border-stroke bg-night/60 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Ayahs</p>
                <p className="mt-2 text-2xl font-semibold text-white">{visibleAyahs.length}</p>
              </div>
            </div>

            <div className="mt-6 rounded-[2rem] border border-[#dccda8]/15 bg-[linear-gradient(180deg,#1a2230,#0f1622)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
              <div className="rounded-[1.6rem] border border-[#ddcfaa]/10 bg-[linear-gradient(180deg,#f2e5c0,#e9d8ae)] p-5">
                <div className="flex items-center justify-between border-b border-[#3b2e18]/10 pb-4 text-[11px] uppercase tracking-[0.25em] text-[#74664a]">
                  <span>{surahPreview?.surah?.name || "Loading"}</span>
                  <span>
                    Page {resolvedPageNumber || "-"} {memorizationMode ? "· Memorization" : "· Mushaf"}
                  </span>
                </div>

                <div className="mt-5 text-center">
                  <p className="font-arabic text-[2.15rem] text-[#1b160f]">{surahPreview?.surah?.arabicName || "..."}</p>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-[#74664a]">
                  <span>Juz {visibleAyahs[0]?.juz || "-"}</span>
                  <span>Hizb {visibleAyahs[0]?.hizbQuarter || "-"}</span>
                </div>

                <div className="mt-6 rounded-[1.4rem] bg-white/30 px-4 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                  <div className="text-right font-arabic leading-[2.6]">
                    {visibleAyahs.map((ayah) => (
                      <span key={ayah.ayahNumber} className="ml-2 inline">
                        {renderAyahContent(ayah)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPageNumber(surahPages[Math.max(0, currentPageIndex - 1)] || surahPages[0] || null)
                    }
                    disabled={currentPageIndex <= 0}
                    className="rounded-xl border border-[#3b2e18]/10 bg-[#fff7e4] px-4 py-2 text-sm text-[#61553f] disabled:opacity-40"
                  >
                    Previous Page
                  </button>

                  <div className="text-center text-xs uppercase tracking-[0.25em] text-[#706246]">
                    {isRecording ? "Recording" : isLoading ? "Analyzing" : "Ready"}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPageNumber(
                        surahPages[Math.min(surahPages.length - 1, currentPageIndex + 1)] || surahPages[surahPages.length - 1] || null
                      )
                    }
                    disabled={currentPageIndex < 0 || currentPageIndex >= surahPages.length - 1}
                    className="rounded-xl border border-[#3b2e18]/10 bg-[#fff7e4] px-4 py-2 text-sm text-[#61553f] disabled:opacity-40"
                  >
                    Next Page
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-stroke bg-night/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Transcript Words</p>
                <p className="mt-2 text-2xl font-semibold text-white">{transcription?.words?.length || 0}</p>
              </div>
              <div className="rounded-2xl border border-stroke bg-night/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Current Ayah</p>
                <p className="mt-2 text-2xl font-semibold text-white">{analysis?.currentAyah ?? "-"}</p>
              </div>
              <div className="rounded-2xl border border-stroke bg-night/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Next Expected</p>
                <p className="mt-2 font-arabic text-2xl text-accent">{analysis?.nextExpectedWord || "..."}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
