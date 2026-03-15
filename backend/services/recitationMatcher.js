function normalizeArabic(text) {
  return text
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\u0621-\u063A\u0641-\u064A0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenizeArabic(text) {
  return normalizeArabic(text)
    .split(" ")
    .map((token) => token.trim())
    .filter(Boolean);
}

function similarity(a, b) {
  if (a === b) {
    return 1;
  }

  const distance = levenshteinDistance(a, b);
  return 1 - distance / Math.max(a.length, b.length, 1);
}

function levenshteinDistance(a, b) {
  const matrix = Array.from({ length: b.length + 1 }, () => []);

  for (let i = 0; i <= b.length; i += 1) {
    matrix[i][0] = i;
  }

  for (let j = 0; j <= a.length; j += 1) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      if (b[i - 1] === a[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

function flattenSurahWords(ayahs) {
  const words = [];

  ayahs.forEach((ayah) => {
    const tokens = tokenizeArabic(ayah.text);
    tokens.forEach((token, index) => {
      words.push({
        token,
        ayahNumber: ayah.ayahNumber,
        originalAyahText: ayah.text,
        tokenIndex: index,
      });
    });
  });

  return words;
}

function findBestWindow(transcriptTokens, surahWords) {
  if (!transcriptTokens.length || !surahWords.length) {
    return { startIndex: 0, endIndex: 0 };
  }

  const windowSize = Math.min(
    surahWords.length,
    Math.max(transcriptTokens.length + 8, Math.ceil(transcriptTokens.length * 1.4))
  );

  let best = { score: -1, startIndex: 0, endIndex: windowSize - 1 };

  for (let start = 0; start <= surahWords.length - 1; start += 1) {
    const end = Math.min(surahWords.length, start + windowSize);
    const windowWords = surahWords.slice(start, end).map((word) => word.token);
    const localScore = scoreSequence(transcriptTokens, windowWords);

    if (localScore > best.score) {
      best = { score: localScore, startIndex: start, endIndex: end - 1 };
    }
  }

  return best;
}

function scoreSequence(transcriptTokens, expectedTokens) {
  let score = 0;

  transcriptTokens.forEach((token, index) => {
    const expected = expectedTokens[index];
    if (!expected) {
      return;
    }
    score += similarity(token, expected);
  });

  return score;
}

function alignWords(transcriptTokens, expectedWords) {
  const results = [];
  let transcriptIndex = 0;
  let expectedIndex = 0;

  while (expectedIndex < expectedWords.length) {
    const expectedWord = expectedWords[expectedIndex];
    const spokenWord = transcriptTokens[transcriptIndex];

    if (!spokenWord) {
      results.push({
        expected: expectedWord.token,
        spoken: null,
        ayahNumber: expectedWord.ayahNumber,
        status: "missing",
      });
      expectedIndex += 1;
      continue;
    }

    const directScore = similarity(spokenWord, expectedWord.token);
    const nextExpectedScore =
      expectedWords[expectedIndex + 1] ? similarity(spokenWord, expectedWords[expectedIndex + 1].token) : 0;

    if (directScore >= 0.72) {
      results.push({
        expected: expectedWord.token,
        spoken: spokenWord,
        ayahNumber: expectedWord.ayahNumber,
        status: directScore >= 0.95 ? "correct" : "close",
      });
      transcriptIndex += 1;
      expectedIndex += 1;
      continue;
    }

    if (nextExpectedScore > directScore && nextExpectedScore >= 0.72) {
      results.push({
        expected: expectedWord.token,
        spoken: null,
        ayahNumber: expectedWord.ayahNumber,
        status: "missing",
      });
      expectedIndex += 1;
      continue;
    }

    results.push({
      expected: expectedWord.token,
      spoken: spokenWord,
      ayahNumber: expectedWord.ayahNumber,
      status: "incorrect",
    });
    transcriptIndex += 1;
    expectedIndex += 1;
  }

  while (transcriptIndex < transcriptTokens.length) {
    results.push({
      expected: null,
      spoken: transcriptTokens[transcriptIndex],
      ayahNumber: expectedWords[expectedWords.length - 1]?.ayahNumber || null,
      status: "extra",
    });
    transcriptIndex += 1;
  }

  return results;
}

function summarizeAlignment(alignment, surah, ayahs, transcriptText) {
  const matched = alignment.filter((item) => item.status === "correct" || item.status === "close");
  const mistakes = alignment.filter((item) => ["missing", "incorrect", "extra"].includes(item.status));
  const visitedAyahs = [...new Set(alignment.map((item) => item.ayahNumber).filter(Boolean))];
  const currentAyahNumber = visitedAyahs[visitedAyahs.length - 1] || ayahs[0]?.ayahNumber || 1;
  const nextExpected = alignment.find((item) => item.status === "missing" || item.status === "incorrect");

  const ayahBreakdown = ayahs
    .map((ayah) => {
      const tokens = tokenizeArabic(ayah.text);
      const ayahAlignment = alignment.filter((item) => item.ayahNumber === ayah.ayahNumber);

      if (!ayahAlignment.length) {
        return null;
      }

      const tokenStates = tokens.map((token) => {
        const match = ayahAlignment.find((item) => item.expected === token);
        return {
          token,
          status: match?.status || "pending",
          spoken: match?.spoken || null,
        };
      });

      const incorrectWords = ayahAlignment.filter((item) => item.status === "incorrect").length;
      const missingWords = ayahAlignment.filter((item) => item.status === "missing").length;

      return {
        ayahNumber: ayah.ayahNumber,
        text: ayah.text,
        tokenStates,
        incorrectWords,
        missingWords,
      };
    })
    .filter(Boolean);

  return {
    surah,
    transcript: transcriptText,
    startedAtAyah: visitedAyahs[0] || ayahs[0]?.ayahNumber || 1,
    currentAyah: currentAyahNumber,
    nextExpectedWord: nextExpected?.expected || null,
    totalExpectedWords: alignment.filter((item) => item.expected).length,
    matchedWords: matched.length,
    mistakeCount: mistakes.length,
    accuracyScore:
      alignment.filter((item) => item.expected).length > 0
        ? Math.round((matched.length / alignment.filter((item) => item.expected).length) * 100)
        : 0,
    mistakes,
    ayahBreakdown,
  };
}

function analyzeRecitation({ surah, ayahs, transcriptText }) {
  const transcriptTokens = tokenizeArabic(transcriptText);
  const surahWords = flattenSurahWords(ayahs);
  const bestWindow = findBestWindow(transcriptTokens, surahWords);
  const expectedWords = surahWords.slice(bestWindow.startIndex, bestWindow.endIndex + 1);
  const alignment = alignWords(transcriptTokens, expectedWords);

  return summarizeAlignment(alignment, surah, ayahs, transcriptText);
}

module.exports = {
  analyzeRecitation,
  normalizeArabic,
};
