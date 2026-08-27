import { createWorker } from "tesseract.js";

/**
 * Extracts text from an image file using either the server AI API (Claude)
 * or client-side Tesseract.js OCR as a guaranteed fallback.
 * 
 * @param {File|Blob|string} imageSource - The image file or base64 data URL
 * @param {'topic'|'notes'} targetField - Target field to format text for
 * @param {function} onProgress - Callback for progress updates (e.g. 0 to 100)
 * @returns {Promise<string>} Cleaned extracted text
 */
export async function recognizeTextFromImage(imageSource, targetField = "notes", onProgress = null) {
  // Convert File to base64 if needed
  let base64Data = null;
  let mediaType = "image/jpeg";
  let imageUri = imageSource;

  if (imageSource instanceof Blob) {
    const dataUrl = await fileToDataUrl(imageSource);
    imageUri = dataUrl;
    const match = dataUrl.match(/^data:(.*);base64,(.*)$/);
    if (match) {
      mediaType = match[1];
      base64Data = match[2];
    }
  } else if (typeof imageSource === "string" && imageSource.startsWith("data:")) {
    const match = imageSource.match(/^data:(.*);base64,(.*)$/);
    if (match) {
      mediaType = match[1];
      base64Data = match[2];
    }
  }

  // 1. Try server-side AI OCR endpoint if available
  if (base64Data) {
    try {
      if (onProgress) onProgress(30, "Connecting to AI OCR...");
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaType, data: base64Data, targetField }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.text && json.text.trim()) {
          if (onProgress) onProgress(100, "Text recognized!");
          return cleanExtractedText(json.text, targetField);
        }
      }
    } catch (e) {
      // Fallback to client-side Tesseract
      console.log("Server OCR not available, using on-device Tesseract OCR");
    }
  }

  // 2. Client-side Tesseract OCR (runs 100% offline in browser)
  if (onProgress) onProgress(40, "Reading book text on device...");
  try {
    const worker = await createWorker("eng");
    
    if (onProgress) onProgress(60, "Scanning image...");
    const ret = await worker.recognize(imageUri);
    await worker.terminate();

    const rawText = ret.data?.text || "";
    if (onProgress) onProgress(100, "Scan complete!");
    return cleanExtractedText(rawText, targetField);
  } catch (err) {
    console.error("Tesseract OCR error:", err);
    throw new Error("Could not extract text from this photo. Please try a clearer picture.");
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function cleanExtractedText(text, targetField) {
  if (!text) return "";
  let cleaned = text.trim();

  // Remove markdown code blocks if any
  cleaned = cleaned.replace(/```[a-z]*\n?/gi, "").replace(/```/g, "").trim();

  // Remove surrounding quotes if any
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  if (targetField === "topic") {
    // For topic, usually single-line title is expected
    // Split by newlines, pick the first non-empty meaningful line or join with space if short
    const lines = cleaned.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      // Find the first line that looks like a title (ignore page numbers or chapter numbers alone)
      let titleLine = lines[0];
      if (lines.length > 1 && (titleLine.length < 4 || /^(chapter|unit|lesson|\d+)\b/i.test(titleLine))) {
        titleLine = lines.slice(0, 2).join(" - ");
      }
      cleaned = titleLine;
    }
    // Limit to reasonable topic length
    if (cleaned.length > 120) {
      cleaned = cleaned.slice(0, 120);
    }
  } else {
    // For notes, preserve line breaks but collapse excessive empty lines
    cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
  }

  return cleaned;
}
