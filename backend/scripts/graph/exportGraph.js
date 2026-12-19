
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config();

const Painting = require("../../models/Painting");

async function main() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("Set MONGODB_URI or MONGO_URI in your .env file.");
  }

  await mongoose.connect(mongoUri);

  const paintings = await Painting.find({})
    .select("title artist year tags categories imageUrls relatedPaintings")
    .lean();

  const nodes = paintings.map((painting) => ({
    id: String(painting._id),
    title: painting.title || "Untitled",
    artist: painting.artist || "Unknown",
    year: painting.year || null,
    tags: painting.tags || [],
    categories: (painting.categories || []).map(String),
    imageUrls: painting.imageUrls || [],
  }));

  const edges = new Map();

  for (const painting of paintings) {
    const source = String(painting._id);

    for (const relationship of painting.relatedPaintings || []) {
      const target = String(relationship.id);

      if (source === target) continue;

      const key = [source, target].sort().join("--");

      if (!edges.has(key)) {
        edges.set(key, {
          source,
          target,
          weight: relationship.score,
          type: relationship.score >= 0.65 ? "strong" : "semantic",
        });
      }
    }
  }

  const graph = {
    nodes,
    links: [...edges.values()],
  };

  const outputDirectory = path.resolve(__dirname, "../../data");

  fs.mkdirSync(outputDirectory, { recursive: true });

  const outputPath = path.join(outputDirectory, "paintings-graph.json");

  fs.writeFileSync(
    outputPath,
    JSON.stringify(graph, null, 2),
    "utf8"
  );

  console.log(`Exported ${nodes.length} nodes.`);
  console.log(`Exported ${graph.links.length} edges.`);
  console.log(`Saved graph to ${outputPath}`);

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Graph export failed:", error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
