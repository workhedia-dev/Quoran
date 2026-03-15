function statusStyles(status) {
  switch (status) {
    case "correct":
      return "border-emerald-400/30 bg-emerald-500/10 text-emerald-200";
    case "close":
      return "border-amber-400/30 bg-amber-500/10 text-amber-200";
    case "incorrect":
      return "border-rose-400/30 bg-rose-500/10 text-rose-200";
    case "missing":
      return "border-orange-400/30 bg-orange-500/10 text-orange-200";
    default:
      return "border-stroke bg-night/70 text-muted";
  }
}

function labelForStatus(status) {
  switch (status) {
    case "correct":
      return "Correct";
    case "close":
      return "Close";
    case "incorrect":
      return "Incorrect";
    case "missing":
      return "Missing";
    case "extra":
      return "Extra";
    default:
      return "Pending";
  }
}

export default function RecitationResult({ result, activeTab = "errors" }) {
  if (!result) {
    return null;
  }

  if (activeTab === "stats") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-stroke bg-night/70 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Accuracy</p>
            <p className="mt-2 text-3xl font-semibold text-white">{result.accuracyScore}%</p>
          </div>
          <div className="rounded-2xl border border-stroke bg-night/70 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Current Ayah</p>
            <p className="mt-2 text-3xl font-semibold text-white">{result.currentAyah}</p>
          </div>
          <div className="rounded-2xl border border-stroke bg-night/70 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Matched</p>
            <p className="mt-2 text-3xl font-semibold text-white">{result.matchedWords}</p>
          </div>
          <div className="rounded-2xl border border-stroke bg-night/70 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Mistakes</p>
            <p className="mt-2 text-3xl font-semibold text-white">{result.mistakeCount}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-stroke bg-night/70 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Next Expected Word</p>
          <p className="mt-3 font-arabic text-2xl text-accent">{result.nextExpectedWord || "None"}</p>
        </div>

        <div className="rounded-2xl border border-stroke bg-night/70 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Transcript</p>
          <p className="mt-3 font-arabic text-2xl leading-[2] text-white">{result.transcript || "No transcript returned."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!!result.mistakes.length ? (
        result.mistakes.slice(0, 10).map((mistake, index) => (
          <div key={`${mistake.status}-${index}`} className="rounded-2xl border border-stroke bg-night/70 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-accent">Ayah {mistake.ayahNumber || "-"}</p>
                <p className="mt-2 font-arabic text-2xl text-white">{mistake.expected || "..."}</p>
                <p className="mt-1 text-sm text-muted">Heard: {mistake.spoken || "Nothing detected"}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs ${statusStyles(mistake.status)}`}>
                {labelForStatus(mistake.status)}
              </span>
            </div>
          </div>
        ))
      ) : (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          No mistakes detected in the analyzed portion.
        </div>
      )}

      <div className="rounded-2xl border border-stroke bg-night/70 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Ayah Highlights</p>
        <div className="mt-4 space-y-4">
          {result.ayahBreakdown.slice(0, 4).map((ayah) => (
            <div key={ayah.ayahNumber}>
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-accent">Ayah {ayah.ayahNumber}</p>
              <div className="flex flex-wrap justify-end gap-2">
                {ayah.tokenStates.map((tokenState, index) => (
                  <span
                    key={`${ayah.ayahNumber}-${index}`}
                    className={`rounded-xl border px-3 py-2 font-arabic text-xl ${statusStyles(tokenState.status)}`}
                  >
                    {tokenState.token}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
