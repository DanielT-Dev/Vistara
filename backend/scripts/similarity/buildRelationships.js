
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const Painting = require("../../models/Painting");

const TOP_K = 8;
const MUTUAL_KNN = true;

const WEIGHTS = {
  text: 0.20,
  tags: 0.20,
  categories: 0.15,
  semantic: 0.30,
  visual: 0.15,
};

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been",
  "by", "for", "from", "had", "has", "have", "he",
  "her", "his", "in", "into", "is", "it", "its",
  "of", "on", "or", "that", "the", "their", "them",
  "there", "these", "this", "those", "to", "was",
  "were", "which", "who", "with", "you",
]);

function normalizeText(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function tokenize(text) {
  return normalizeText(text)
    .match(/[\p{L}\p{N}]+/gu)
    ?.filter((word) => word.length > 2 && !STOP_WORDS.has(word)) || [];
}

function buildDocumentText(painting) {
  return [
    painting.title,
    painting.description,
    painting.medium,
  ]
    .filter(Boolean)
    .join(" ");
}

function buildTfIdfVectors(paintings) {
  const documents = paintings.map((painting) =>
    tokenize(buildDocumentText(painting))
  );

  const documentFrequency = new Map();

  for (const tokens of documents) {
    for (const term of new Set(tokens)) {
      documentFrequency.set(
        term,
        (documentFrequency.get(term) || 0) + 1
      );
    }
  }

  const totalDocuments = documents.length;

  return documents.map((tokens) => {
    const termFrequency = new Map();

    for (const term of tokens) {
      termFrequency.set(term, (termFrequency.get(term) || 0) + 1);
    }

    const vector = new Map();
    const totalTerms = tokens.length || 1;

    for (const [term, frequency] of termFrequency) {
      const tf = frequency / totalTerms;
      const df = documentFrequency.get(term) || 0;
      const idf = Math.log((totalDocuments + 1) / (df + 1)) + 1;

      vector.set(term, tf * idf);
    }

    return vector;
  });
}

function cosineSparse(vectorA, vectorB) {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (const value of vectorA.values()) {
    magnitudeA += value * value;
  }

  for (const value of vectorB.values()) {
    magnitudeB += value * value;
  }

  for (const [term, valueA] of vectorA) {
    const valueB = vectorB.get(term) || 0;
    dotProduct += valueA * valueB;
  }

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

function cosineDense(vectorA, vectorB) {
  if (
    !Array.isArray(vectorA) ||
    !Array.isArray(vectorB) ||
    vectorA.length === 0 ||
    vectorA.length !== vectorB.length
  ) {
    return null;
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    magnitudeA += vectorA[i] ** 2;
    magnitudeB += vectorB[i] ** 2;
  }

  if (magnitudeA === 0 || magnitudeB === 0) return null;

  const cosine =
    dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));

  return Math.max(0, Math.min(1, cosine));
}

function toSet(values = []) {
  return new Set(
    values
      .filter(Boolean)
      .map((value) => String(value).toLowerCase().trim())
  );
}

function jaccardSimilarity(valuesA = [], valuesB = []) {
  const setA = toSet(valuesA);
  const setB = toSet(valuesB);

  if (setA.size === 0 && setB.size === 0) return 0;

  let intersection = 0;

  for (const value of setA) {
    if (setB.has(value)) intersection++;
  }

  const union = new Set([...setA, ...setB]).size;

  return union === 0 ? 0 : intersection / union;
}

function categoryIds(painting) {
  return (painting.categories || []).map((category) =>
    String(category?._id || category)
  );
}

function sameArtist(paintingA, paintingB) {
  if (!paintingA.artist || !paintingB.artist) return false;

  return (
    paintingA.artist.trim().toLowerCase() ===
    paintingB.artist.trim().toLowerCase()
  );
}

function calculateHybridSimilarity(
  paintingA,
  paintingB,
  vectorA,
  vectorB
) {
  const components = {
    text: cosineSparse(vectorA, vectorB),
    tags: jaccardSimilarity(paintingA.tags, paintingB.tags),
    categories: jaccardSimilarity(
      categoryIds(paintingA),
      categoryIds(paintingB)
    ),
    semantic: cosineDense(
      paintingA.semanticEmbedding,
      paintingB.semanticEmbedding
    ),
    visual: cosineDense(
      paintingA.visualEmbedding,
      paintingB.visualEmbedding
    ),
  };

  let weightedSum = 0;
  let activeWeight = 0;

  for (const [name, score] of Object.entries(components)) {
    if (score === null) continue;

    weightedSum += score * WEIGHTS[name];
    activeWeight += WEIGHTS[name];
  }

  const baseScore = activeWeight > 0
    ? weightedSum / activeWeight
    : 0;

  const artistMatch = sameArtist(paintingA, paintingB);
  const artistBonus = artistMatch ? 0.03 : 0;

  return {
    score: Math.min(1, baseScore + artistBonus),
    components,
    sameArtist: artistMatch,
  };
}

function getTopNeighbours(similarities, topK) {
  const neighbours = new Map();

  for (const [paintingId, scores] of similarities) {
    const sorted = [...scores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, topK);

    neighbours.set(paintingId, new Map(sorted));
  }

  return neighbours;
}

async function main() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("Set MONGODB_URI or MONGO_URI in your .env file.");
  }

  await mongoose.connect(mongoUri);

  console.log("Connected to MongoDB.");

  const paintings = await Painting.find({}).lean();

  if (paintings.length < 2) {
    console.log("At least two paintings are required.");
    return;
  }

  console.log(`Loaded ${paintings.length} paintings.`);

  const textVectors = buildTfIdfVectors(paintings);
  const similarities = new Map();

  for (const painting of paintings) {
    similarities.set(String(painting._id), new Map());
  }

  for (let i = 0; i < paintings.length; i++) {
    for (let j = i + 1; j < paintings.length; j++) {
      const result = calculateHybridSimilarity(
        paintings[i],
        paintings[j],
        textVectors[i],
        textVectors[j]
      );

      const idA = String(paintings[i]._id);
      const idB = String(paintings[j]._id);

      similarities.get(idA).set(idB, result.score);
      similarities.get(idB).set(idA, result.score);
    }
  }

  const topNeighbours = getTopNeighbours(similarities, TOP_K);
  const selectedNeighbours = new Map();

  for (const [paintingId, neighbours] of topNeighbours) {
    selectedNeighbours.set(paintingId, new Map(neighbours));
  }

  if (MUTUAL_KNN) {
    for (const [paintingId, neighbours] of selectedNeighbours) {
      for (const neighbourId of neighbours.keys()) {
        const reverseNeighbours = selectedNeighbours.get(neighbourId);

        if (!reverseNeighbours?.has(paintingId)) {
          neighbours.delete(neighbourId);
        }
      }
    }
  }

  const bulkOperations = [];

  for (const [paintingId, neighbours] of selectedNeighbours) {
    const relatedPaintings = [...neighbours.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id, score]) => ({
        id: new mongoose.Types.ObjectId(id),
        score: Number(score.toFixed(4)),
      }));

    bulkOperations.push({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(paintingId) },
        update: { $set: { relatedPaintings } },
      },
    });
  }

  if (bulkOperations.length > 0) {
    await Painting.bulkWrite(bulkOperations);
  }

  console.log(
    `Updated relationships for ${bulkOperations.length} paintings.`
  );
}

main()
  .catch((error) => {
    console.error("Relationship generation failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
