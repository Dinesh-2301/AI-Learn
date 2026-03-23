export const chunkText = (text, chunkSize = 500, overlap = 50) => {
  if (!text || typeof text !== "string") return [];

  const cleanText = text.replace(/\r\n/g, "\n").replace(/\n+/g, "\n").trim();
  const paragraphs = cleanText.split("\n").filter(p => p.trim().length > 0);

  const chunks = [];
  let chunkIndex = 0;
  let currentChunk = [];
  let currentWordCount = 0;

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/);
    const wordCount = words.length;

    if (wordCount > chunkSize) {
      for (let i = 0; i < words.length; i += (chunkSize - overlap)) {
        const slice = words.slice(i, i + chunkSize);
        chunks.push({
          context: slice.join(" "),
          chunkIndex: chunkIndex++,  // ✅ FIXED: was chunksIndex
          pageNumber: 0,
        });
      }
      continue;
    }

    if (currentWordCount + wordCount > chunkSize) {
      chunks.push({
        context: currentChunk.join(" "),
        chunkIndex: chunkIndex++,    // ✅ FIXED: was chunksIndex
        pageNumber: 0,
      });

      const overlapWords = currentChunk.join(" ").split(/\s+/).slice(-overlap);
      currentChunk = overlapWords;
      currentWordCount = overlapWords.length;
    }

    currentChunk.push(paragraph);
    currentWordCount += wordCount;
  }

  if (currentChunk.length > 0) {
    chunks.push({
      context: currentChunk.join(" "),
      chunkIndex: chunkIndex++,      // ✅ FIXED: was chunksIndex
      pageNumber: 0,
    });
  }

  return chunks;
};

export const findRelevantChunks = (chunks, query, maxResults = 5) => {
  if (!chunks || chunks.length === 0 || !query) return [];

  const stopWords = new Set([
    "the","is","are","a","an","and","or","in","on","at",
    "to","for","of","with","by","this","that","it","as","be","was","were"
  ]);

  const queryWords = query
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 1 && !stopWords.has(w));

  if (queryWords.length === 0) return chunks.slice(0, maxResults);

  const scored = chunks.map((chunk, index) => {
    const content = (chunk.context || "").toLowerCase();
    const wordCount = content.split(/\s+/).length;
    let score = 0;

    for (const qWord of queryWords) {
      const exact = (content.match(new RegExp(`\\b${qWord}\\b`, "g")) || []).length;
      score += exact * 3;
      const partial = (content.match(new RegExp(qWord, "g")) || []).length;
      score += Math.max(0, partial - exact) * 1.5;
    }

    const unique = queryWords.filter(w => content.includes(w)).length;
    if (unique > 1) score += unique;

    return {
      ...chunk,
      score: score / Math.sqrt(wordCount) + (1 - index / chunks.length) * 0.1,
    };
  });

  return scored
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
};