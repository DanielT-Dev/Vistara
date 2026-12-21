const paintingDescriptions = require("../data/paintingDescriptions.json");
const mongoose = require("mongoose");
require("dotenv").config();

const Painting = require("../models/Painting");
const Category = require("../models/Category");

// -----------------------------------------------------------------------------
// PAINTINGS DATA
// -----------------------------------------------------------------------------

const paintings = [
  // ORIGINAL PAINTINGS (1-24)

  {
    title: "The Death of Socrates",
    artist: "Jacques-Louis David",
    year: 1787,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting1.jpg"],
    tags: ["Neoclassicism", "Philosophy", "Stoicism"],
    categories: ["Neoclassicism", "Philosophy"],
  },
  {
    title: "Reply of the Zaporozhian Cossacks",
    artist: "Ilya Repin",
    year: 1891,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting2.jpg"],
    tags: ["Realism", "Cossacks", "Humor"],
    categories: ["Realism", "History"],
  },
  {
    title: "Alexander the Great Refuses Water in the Desert",
    artist: "Tom Lovell",
    year: 1960,
    medium: "Oil / Gouache",
    imageUrls: ["http://localhost:5000/paintings/painting3.jpg"],
    tags: ["Realism", "Alexander", "Morality"],
    categories: ["History"],
  },
  {
    title: "The Bard",
    artist: "Benjamin West",
    year: 1785,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting4.jpg"],
    tags: ["Romanticism", "Music", "Myth"],
    categories: ["Romanticism"],
  },
  {
    title: "The Chess Players",
    artist: "Friedrich Moritz August Retzsch",
    year: 1831,
    medium: "Drawing",
    imageUrls: ["http://localhost:5000/paintings/painting5.jpg"],
    tags: ["Symbolism", "Allegory", "Morality"],
    categories: ["Symbolism"],
  },
  {
    title: "Daniel in the Lion's Den",
    artist: "Briton Rivière",
    year: 1872,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting6.jpg"],
    tags: ["Biblical", "Faith", "Realism"],
    categories: ["Religion", "Realism"],
  },
  {
    title: "The Knight in the Enchanted Garden",
    artist: "Armand Point",
    year: 1895,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting7.jpg"],
    tags: ["Symbolism", "Fantasy", "Nature"],
    categories: ["Symbolism"],
  },
  {
    title: "The Knight of the White Cross",
    artist: "Georges-Antoine Rochegrosse",
    year: 1885,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting8.jpg"],
    tags: ["Medieval", "Chivalry", "Fantasy"],
    categories: ["History", "Romanticism"],
  },
  {
    title: "The Oath of the Horatii",
    artist: "Jacques-Louis David",
    year: 1784,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting9.jpg"],
    tags: ["Neoclassicism", "Patriotism", "Roman Legend"],
    categories: ["Neoclassicism", "History"],
  },
  {
    title: "The Coronation of Napoleon",
    artist: "Jacques-Louis David",
    year: 1807,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting10.jpg"],
    tags: ["Neoclassicism", "Napoleon", "Coronation"],
    categories: ["Neoclassicism", "History"],
  },
  {
    title: "The Death of Marat",
    artist: "Jacques-Louis David",
    year: 1793,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting11.jpg"],
    tags: ["Neoclassicism", "Revolution", "Martyrdom"],
    categories: ["Neoclassicism", "History"],
  },
  {
    title: "The Apotheosis of Homer",
    artist: "Jean-Auguste-Dominique Ingres",
    year: 1827,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting12.jpg"],
    tags: ["Neoclassicism", "Homer", "Allegory"],
    categories: ["Neoclassicism"],
  },
  {
    title: "Liberty Leading the People",
    artist: "Eugène Delacroix",
    year: 1830,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting13.jpg"],
    tags: ["Romanticism", "Revolution", "Liberty"],
    categories: ["Romanticism", "History"],
  },
  {
    title: "The Raft of the Medusa",
    artist: "Théodore Géricault",
    year: 1819,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting14.jpg"],
    tags: ["Romanticism", "Shipwreck", "Tragedy"],
    categories: ["Romanticism"],
  },
  {
    title: "The Ninth Wave",
    artist: "Ivan Aivazovsky",
    year: 1850,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting49.jpg"],
    tags: ["Romanticism", "Seascape", "Shipwreck", "Nature"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Nightmare",
    artist: "Henry Fuseli",
    year: 1781,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting16.jpg"],
    tags: ["Romanticism", "Gothic", "Nightmare"],
    categories: ["Romanticism"],
  },
  {
    title: "Ophelia",
    artist: "John Everett Millais",
    year: 1852,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting17.jpg"],
    tags: ["Pre-Raphaelite", "Tragedy", "Shakespeare"],
    categories: ["Romanticism"],
  },
  {
    title: "The Isle of the Dead",
    artist: "Arnold Böcklin",
    year: 1880,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting18.jpg"],
    tags: ["Symbolism", "Death", "Mystery"],
    categories: ["Symbolism"],
  },
  {
    title: "The Sleep of Reason Produces Monsters",
    artist: "Francisco Goya",
    year: 1799,
    medium: "Etching and aquatint",
    imageUrls: ["http://localhost:5000/paintings/painting19.jpg"],
    tags: ["Romanticism", "Los Caprichos", "Enlightenment", "Satire"],
    categories: ["Romanticism"],
  },
  {
    title: "The Kiss",
    artist: "Gustav Klimt",
    year: 1908,
    medium: "Oil and gold leaf",
    imageUrls: ["http://localhost:5000/paintings/painting20.jpg"],
    tags: ["Symbolism", "Love", "Art Nouveau"],
    categories: ["Symbolism"],
  },
  {
    title: "The Return of the Prodigal Son",
    artist: "Rembrandt",
    year: 1669,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting21.jpg"],
    tags: ["Baroque", "Forgiveness", "Biblical"],
    categories: ["Religion"],
  },
  {
    title: "The Last Supper",
    artist: "Leonardo da Vinci",
    year: 1498,
    medium: "Tempera and oil on plaster",
    imageUrls: ["http://localhost:5000/paintings/painting22.jpg"],
    tags: ["Renaissance", "Biblical", "Betrayal"],
    categories: ["Religion"],
  },
  {
    title: "The Creation of Adam",
    artist: "Michelangelo",
    year: 1511,
    medium: "Fresco",
    imageUrls: ["http://localhost:5000/paintings/painting23.jpg"],
    tags: ["Renaissance", "Creation", "Sistine Chapel"],
    categories: ["Religion"],
  },
  {
    title: "Ivan the Terrible and His Son Ivan",
    artist: "Ilya Repin",
    year: 1885,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting24.jpg"],
    tags: ["Realism", "Russian History", "Tragedy"],
    categories: ["Realism", "History"],
  },

  // ADDITIONAL PAINTINGS (25-60)

  {
    title: "The Starry Night",
    artist: "Vincent van Gogh",
    year: 1889,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting25.jpg"],
    tags: ["Post-Impressionism", "Night", "Landscape", "Emotion"],
    categories: ["Post-Impressionism", "Landscape"],
  },
  {
    title: "The Great Wave off Kanagawa",
    artist: "Katsushika Hokusai",
    year: 1831,
    medium: "Woodblock print",
    imageUrls: ["http://localhost:5000/paintings/painting26.jpg"],
    tags: ["Ukiyo-e", "Japan", "Nature", "Sea"],
    categories: ["Japanese Art", "Landscape"],
  },
  {
    title: "The Persistence of Memory",
    artist: "Salvador Dalí",
    year: 1931,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting27.jpg"],
    tags: ["Surrealism", "Dreams", "Time", "Symbolism"],
    categories: ["Surrealism"],
  },
  {
    title: "Guernica",
    artist: "Pablo Picasso",
    year: 1937,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting28.jpg"],
    tags: ["Cubism", "War", "Political Art", "Tragedy"],
    categories: ["Cubism", "History"],
  },
  {
    title: "Girl with a Pearl Earring",
    artist: "Johannes Vermeer",
    year: 1665,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting29.jpg"],
    tags: ["Baroque", "Portrait", "Dutch Golden Age"],
    categories: ["Baroque", "Portraiture"],
  },
  {
    title: "The Birth of Venus",
    artist: "Sandro Botticelli",
    year: 1485,
    medium: "Tempera on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting30.jpg"],
    tags: ["Renaissance", "Mythology", "Venus", "Beauty"],
    categories: ["Renaissance", "Mythology"],
  },
  {
    title: "American Gothic",
    artist: "Grant Wood",
    year: 1930,
    medium: "Oil on beaverboard",
    imageUrls: ["http://localhost:5000/paintings/painting31.jpg"],
    tags: ["Regionalism", "Portrait", "America", "Rural Life"],
    categories: ["Realism", "Portraiture"],
  },
  {
    title: "The Garden of Earthly Delights",
    artist: "Hieronymus Bosch",
    year: 1510,
    medium: "Oil on oak panels",
    imageUrls: ["http://localhost:5000/paintings/painting32.jpg"],
    tags: ["Northern Renaissance", "Fantasy", "Religion", "Allegory"],
    categories: ["Renaissance", "Religion"],
  },
  {
    title: "The Scream",
    artist: "Edvard Munch",
    year: 1893,
    medium: "Oil, tempera and pastel on cardboard",
    imageUrls: ["http://localhost:5000/paintings/painting33.jpg"],
    tags: ["Expressionism", "Anxiety", "Existentialism"],
    categories: ["Expressionism"],
  },
  {
    title: "The Night Watch",
    artist: "Rembrandt",
    year: 1642,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting34.jpg"],
    tags: ["Baroque", "Militia", "Dutch Golden Age"],
    categories: ["Baroque", "History"],
  },
  {
    title: "The Arnolfini Portrait",
    artist: "Jan van Eyck",
    year: 1434,
    medium: "Oil on oak panel",
    imageUrls: ["http://localhost:5000/paintings/painting35.jpg"],
    tags: ["Northern Renaissance", "Portrait", "Symbolism"],
    categories: ["Renaissance", "Portraiture"],
  },
  {
    title: "The School of Athens",
    artist: "Raphael",
    year: 1511,
    medium: "Fresco",
    imageUrls: ["http://localhost:5000/paintings/painting36.jpg"],
    tags: ["High Renaissance", "Philosophy", "Classical Antiquity"],
    categories: ["Renaissance", "Philosophy"],
  },
  {
    title: "Las Meninas",
    artist: "Diego Velázquez",
    year: 1656,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting37.jpg"],
    tags: ["Baroque", "Portrait", "Perspective"],
    categories: ["Baroque", "Portraiture"],
  },
  {
    title: "The Calling of Saint Matthew",
    artist: "Caravaggio",
    year: 1600,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting38.jpg"],
    tags: ["Baroque", "Religion", "Chiaroscuro"],
    categories: ["Baroque", "Religion"],
  },
  {
    title: "The Hay Wain",
    artist: "John Constable",
    year: 1821,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting39.jpg"],
    tags: ["Romanticism", "Landscape", "Nature", "Rural Life"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "Impression, Sunrise",
    artist: "Claude Monet",
    year: 1872,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting40.jpg"],
    tags: ["Impressionism", "Landscape", "Harbor", "Light"],
    categories: ["Impressionism", "Landscape"],
  },
  {
    title: "A Sunday Afternoon on the Island of La Grande Jatte",
    artist: "Georges Seurat",
    year: 1886,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting41.jpg"],
    tags: ["Pointillism", "Post-Impressionism", "Modern Life"],
    categories: ["Post-Impressionism", "Landscape"],
  },
  {
    title: "The Sleeping Gypsy",
    artist: "Henri Rousseau",
    year: 1897,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting42.jpg"],
    tags: ["Naive Art", "Dreams", "Surrealism", "Animals"],
    categories: ["Surrealism"],
  },
  {
    title: "The Son of Man",
    artist: "René Magritte",
    year: 1964,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting43.jpg"],
    tags: ["Surrealism", "Identity", "Mystery"],
    categories: ["Surrealism"],
  },
  {
    title: "Nighthawks",
    artist: "Edward Hopper",
    year: 1942,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting44.jpg"],
    tags: ["Realism", "Urban Life", "Loneliness"],
    categories: ["Realism"],
  },
  {
    title: "The Two Fridas",
    artist: "Frida Kahlo",
    year: 1939,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting45.jpg"],
    tags: ["Surrealism", "Identity", "Self-Portrait", "Emotion"],
    categories: ["Surrealism", "Portraiture"],
  },
  {
    title: "The Night Café",
    artist: "Vincent van Gogh",
    year: 1888,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting46.jpg"],
    tags: ["Post-Impressionism", "Night", "Urban Life"],
    categories: ["Post-Impressionism"],
  },
  {
    title: "The Third of May 1808",
    artist: "Francisco Goya",
    year: 1814,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting47.jpg"],
    tags: ["Romanticism", "War", "History", "Violence"],
    categories: ["Romanticism", "History"],
  },
  {
    title: "The Swing",
    artist: "Jean-Honoré Fragonard",
    year: 1767,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting48.jpg"],
    tags: ["Rococo", "Love", "Garden", "Playfulness"],
    categories: ["Rococo"],
  },
  {
    title: "Wanderer above a Sea of Fog",
    artist: "Caspar David Friedrich",
    year: 1818,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting49.jpg"],
    tags: ["Romanticism", "Mountains", "Contemplation"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Fighting Temeraire",
    artist: "J. M. W. Turner",
    year: 1839,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting50.jpg"],
    tags: ["Romanticism", "Maritime", "Industrialization"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Gleaners",
    artist: "Jean-François Millet",
    year: 1857,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting51.jpg"],
    tags: ["Realism", "Rural Life", "Labor", "Social Commentary"],
    categories: ["Realism"],
  },
  {
    title: "The Luncheon of the Boating Party",
    artist: "Pierre-Auguste Renoir",
    year: 1881,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting52.jpg"],
    tags: ["Impressionism", "Social Life", "Leisure"],
    categories: ["Impressionism"],
  },
  {
    title: "The Bedroom",
    artist: "Vincent van Gogh",
    year: 1889,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting53.jpg"],
    tags: ["Post-Impressionism", "Interior", "Color"],
    categories: ["Post-Impressionism"],
  },
  {
    title: "Composition VIII",
    artist: "Wassily Kandinsky",
    year: 1923,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting54.jpg"],
    tags: ["Abstract Art", "Geometric", "Modernism"],
    categories: ["Abstract Art"],
  },
  {
    title: "Broadway Boogie Woogie",
    artist: "Piet Mondrian",
    year: 1943,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting55.jpg"],
    tags: ["De Stijl", "Abstract Art", "Geometry", "Music"],
    categories: ["Abstract Art"],
  },
  {
    title: "Campbell's Soup Cans",
    artist: "Andy Warhol",
    year: 1962,
    medium: "Synthetic polymer paint on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting56.jpg"],
    tags: ["Pop Art", "Consumerism", "Modern Culture"],
    categories: ["Pop Art"],
  },
  {
    title: "The Treachery of Images",
    artist: "René Magritte",
    year: 1929,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting57.jpg"],
    tags: ["Surrealism", "Language", "Philosophy", "Representation"],
    categories: ["Surrealism", "Philosophy"],
  },
  {
    title: "The Milkmaid",
    artist: "Johannes Vermeer",
    year: 1658,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting58.jpg"],
    tags: ["Baroque", "Domestic Life", "Dutch Golden Age"],
    categories: ["Baroque", "Genre Painting"],
  },
  {
    title: "The Wanderer",
    artist: "Thomas Cole",
    year: 1842,
    medium: "Oil on canvas",
    imageUrls: ["http://localhost:5000/paintings/painting59.jpg"],
    tags: ["Romanticism", "Landscape", "Nature", "Sublime"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Great Red Dragon and the Woman Clothed with the Sun",
    artist: "William Blake",
    year: 1805,
    medium: "Watercolor",
    imageUrls: ["http://localhost:5000/paintings/painting60.jpg"],
    tags: ["Romanticism", "Biblical", "Mythology", "Visionary Art"],
    categories: ["Romanticism", "Religion"],
  },
];

// -----------------------------------------------------------------------------
// DESCRIPTION VALIDATION
// -----------------------------------------------------------------------------

const missingDescriptions = paintings
  .filter((painting) => !paintingDescriptions[painting.title]?.trim())
  .map((painting) => painting.title);

if (missingDescriptions.length > 0) {
  throw new Error(
    `Missing descriptions for: ${missingDescriptions.join(", ")}`
  );
}

// -----------------------------------------------------------------------------
// CATEGORY EXTRACTION
// -----------------------------------------------------------------------------

const extractUniqueCategories = (paintings) => {
  const categories = new Set();

  paintings.forEach((painting) => {
    (painting.categories || []).forEach((category) => {
      categories.add(category);
    });
  });

  return [...categories];
};

// -----------------------------------------------------------------------------
// SEED FUNCTION
// -----------------------------------------------------------------------------

async function seed() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("Missing MONGODB_URI or MONGO_URI in .env");
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // WARNING: This deletes ALL existing paintings and categories.
    await Painting.deleteMany({});
    await Category.deleteMany({});

    console.log("Old data removed");

    const categoryNames = extractUniqueCategories(paintings);

    const categoryDocs = await Category.insertMany(
      categoryNames.map((name) => ({ name }))
    );

    const categoryMap = Object.fromEntries(
      categoryDocs.map((category) => [
        category.name,
        category._id,
      ])
    );

    const paintingsWithCategories = paintings.map((painting) => ({
      ...painting,
      description: paintingDescriptions[painting.title],
      categories: (painting.categories || []).map((name) => {
        const categoryId = categoryMap[name];

        if (!categoryId) {
          throw new Error(`Unknown category: ${name}`);
        }

        return categoryId;
      }),
    }));

    const inserted = await Painting.insertMany(paintingsWithCategories);

    console.log(`Inserted ${inserted.length} paintings`);
    console.log(`Inserted ${categoryDocs.length} categories`);
    console.log("Database seeded successfully");
  } catch (error) {
    console.error("Seeding error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();