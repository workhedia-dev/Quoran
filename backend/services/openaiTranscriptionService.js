const fs = require("fs");
const path = require("path");

async function transcribeArabicAudio(filePath, prompt) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required for recitation analysis.");
  }

  const resolvedPath = path.resolve(filePath);
  const audioBuffer = fs.readFileSync(resolvedPath);
  const formData = new FormData();
  const file = new File([audioBuffer], path.basename(resolvedPath), {
    type: "audio/webm",
  });

  formData.append("file", file);
  formData.append("model", process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe");
  formData.append("language", "ar");
  formData.append("response_format", "verbose_json");
  formData.append("timestamp_granularities[]", "word");

  if (prompt) {
    formData.append("prompt", prompt);
  }

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Transcription failed: ${errorText}`);
  }

  return response.json();
}

module.exports = {
  transcribeArabicAudio,
};
