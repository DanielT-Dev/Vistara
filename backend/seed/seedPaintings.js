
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
    description: "Socrates calmly accepts his execution while continuing to teach his followers about the immortality of the soul. David contrasts the philosopher's composure with the grief of those around him, creating a powerful Neoclassical meditation on reason, courage, and intellectual integrity.",
    imageUrls: ["http://localhost:5000/paintings/painting1.jpg"],
    tags: ["Neoclassicism", "Philosophy", "Stoicism"],
    categories: ["Neoclassicism", "Philosophy"],
  },
  {
    title: "Reply of the Zaporozhian Cossacks",
    artist: "Ilya Repin",
    year: 1891,
    medium: "Oil on canvas",
    description: "Repin depicts the legendary Zaporozhian Cossacks composing a mocking reply to an ultimatum from the Ottoman Sultan. Their laughter and irreverence celebrate independence, camaraderie, and defiance of authority.",
    imageUrls: ["http://localhost:5000/paintings/painting2.jpg"],
    tags: ["Realism", "Cossacks", "Humor"],
    categories: ["Realism", "History"],
  },
  {
    title: "Alexander the Great Refuses Water in the Desert",
    artist: "Tom Lovell",
    year: 1960,
    medium: "Oil / Gouache",
    description: "A historical illustration of Alexander refusing a small amount of water because there is not enough for his soldiers. The scene symbolizes leadership through self-sacrifice and solidarity.",
    imageUrls: ["http://localhost:5000/paintings/painting3.jpg"],
    tags: ["Realism", "Alexander", "Morality"],
    categories: ["History"],
  },
  {
    title: "The Bard",
    artist: "Benjamin West",
    year: 1785,
    medium: "Oil on canvas",
    description: "Inspired by Thomas Gray's poem, the painting depicts a Welsh bard confronting the army of Edward I. The bard symbolizes cultural identity, poetry, and resistance against military conquest.",
    imageUrls: ["http://localhost:5000/paintings/painting4.jpg"],
    tags: ["Romanticism", "Music", "Myth"],
    categories: ["Romanticism"],
  },
  {
    title: "The Chess Players",
    artist: "Friedrich Moritz August Retzsch",
    year: 1831,
    medium: "Drawing",
    description: "An allegorical chess match between a young man and the Devil represents the struggle for the human soul. The angel watching over the game introduces the possibility of salvation and hope.",
    imageUrls: ["http://localhost:5000/paintings/painting5.jpg"],
    tags: ["Symbolism", "Allegory", "Morality"],
    categories: ["Symbolism"],
  },
  {
    title: "Daniel in the Lion's Den",
    artist: "Briton Rivière",
    year: 1872,
    medium: "Oil on canvas",
    description: "A biblical scene depicting Daniel protected among the lions. His calm expression and the dramatic contrast between darkness and light emphasize faith, courage, and divine protection.",
    imageUrls: ["http://localhost:5000/paintings/painting6.jpg"],
    tags: ["Biblical", "Faith", "Realism"],
    categories: ["Religion", "Realism"],
  },
  {
    title: "The Knight in the Enchanted Garden",
    artist: "Armand Point",
    year: 1895,
    medium: "Oil on canvas",
    description: "A dreamlike medieval-inspired scene combining chivalry, nature, and fantasy. The enchanted garden suggests an idealized world of beauty and mystery.",
    imageUrls: ["http://localhost:5000/paintings/painting7.jpg"],
    tags: ["Symbolism", "Fantasy", "Nature"],
    categories: ["Symbolism"],
  },
  {
    title: "The Knight of the White Cross",
    artist: "Georges-Antoine Rochegrosse",
    year: 1885,
    medium: "Oil on canvas",
    description: "A romanticized medieval scene combining the imagery of chivalry with flowers, beauty, and sensuality. The work explores the contrast between martial strength and an idealized world of romance.",
    imageUrls: ["http://localhost:5000/paintings/painting8.jpg"],
    tags: ["Medieval", "Chivalry", "Fantasy"],
    categories: ["History", "Romanticism"],
  },
  {
    title: "The Oath of the Horatii",
    artist: "Jacques-Louis David",
    year: 1784,
    medium: "Oil on canvas",
    description: "Three Roman brothers swear to defend their city, choosing civic duty over personal feelings. The painting became a defining example of Neoclassicism and its ideals of sacrifice, discipline, and patriotism.",
    imageUrls: ["http://localhost:5000/paintings/painting9.jpg"],
    tags: ["Neoclassicism", "Patriotism", "Roman Legend"],
    categories: ["Neoclassicism", "History"],
  },
  {
    title: "The Coronation of Napoleon",
    artist: "Jacques-Louis David",
    year: 1807,
    medium: "Oil on canvas",
    description: "A monumental depiction of Napoleon's coronation ceremony in Notre-Dame Cathedral. David transforms a political event into an elaborate spectacle celebrating imperial authority and legitimacy.",
    imageUrls: ["http://localhost:5000/paintings/painting10.jpg"],
    tags: ["Neoclassicism", "Napoleon", "Coronation"],
    categories: ["Neoclassicism", "History"],
  },
  {
    title: "The Death of Marat",
    artist: "Jacques-Louis David",
    year: 1793,
    medium: "Oil on canvas",
    description: "David depicts revolutionary leader Jean-Paul Marat after his assassination. The simplified composition and references to Christian martyrdom transform Marat into a revolutionary symbol.",
    imageUrls: ["http://localhost:5000/paintings/painting11.jpg"],
    tags: ["Neoclassicism", "Revolution", "Martyrdom"],
    categories: ["Neoclassicism", "History"],
  },
  {
    title: "The Apotheosis of Homer",
    artist: "Jean-Auguste-Dominique Ingres",
    year: 1827,
    medium: "Oil on canvas",
    description: "Homer sits enthroned among celebrated artists, philosophers, and writers. Ingres celebrates artistic genius and the continuity of Western cultural tradition.",
    imageUrls: ["http://localhost:5000/paintings/painting12.jpg"],
    tags: ["Neoclassicism", "Homer", "Allegory"],
    categories: ["Neoclassicism"],
  },
  {
    title: "Liberty Leading the People",
    artist: "Eugène Delacroix",
    year: 1830,
    medium: "Oil on canvas",
    description: "An allegorical figure of Liberty leads Parisians during the July Revolution of 1830. The painting combines historical events with symbolism to celebrate freedom and collective resistance.",
    imageUrls: ["http://localhost:5000/paintings/painting13.jpg"],
    tags: ["Romanticism", "Revolution", "Liberty"],
    categories: ["Romanticism", "History"],
  },
  {
    title: "The Raft of the Medusa",
    artist: "Théodore Géricault",
    year: 1819,
    medium: "Oil on canvas",
    description: "Géricault depicts survivors of the Méduse shipwreck desperately signaling for rescue. The monumental composition explores human suffering, political incompetence, despair, and hope.",
    imageUrls: ["http://localhost:5000/paintings/painting14.jpg"],
    tags: ["Romanticism", "Shipwreck", "Tragedy"],
    categories: ["Romanticism"],
  },
  {
    title: "The Ninth Wave",
    artist: "Ivan Aivazovsky",
    year: 1850,
    medium: "Oil on canvas",
    description: "A group of shipwreck survivors cling to the remains of their vessel as enormous waves surround them. Aivazovsky uses dramatic lighting and the immense power of the sea to explore human vulnerability, survival, and hope in the face of nature.",
    imageUrls: ["http://localhost:5000/paintings/painting49.jpg"],
    tags: ["Romanticism", "Seascape", "Shipwreck", "Nature"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Nightmare",
    artist: "Henry Fuseli",
    year: 1781,
    medium: "Oil on canvas",
    description: "A sleeping woman is haunted by a grotesque creature sitting upon her chest. Fuseli transforms the psychological experience of nightmares into a dramatic image of fear and vulnerability.",
    imageUrls: ["http://localhost:5000/paintings/painting16.jpg"],
    tags: ["Romanticism", "Gothic", "Nightmare"],
    categories: ["Romanticism"],
  },
  {
    title: "Ophelia",
    artist: "John Everett Millais",
    year: 1852,
    medium: "Oil on canvas",
    description: "Millais depicts Ophelia from Shakespeare's Hamlet floating in a stream shortly before drowning. Rich botanical detail and floral symbolism contrast the beauty of nature with human tragedy.",
    imageUrls: ["http://localhost:5000/paintings/painting17.jpg"],
    tags: ["Pre-Raphaelite", "Tragedy", "Shakespeare"],
    categories: ["Romanticism"],
  },
  {
    title: "The Isle of the Dead",
    artist: "Arnold Böcklin",
    year: 1880,
    medium: "Oil on canvas",
    description: "A small boat approaches a mysterious island surrounded by dark water and towering cypress trees. The atmospheric scene evokes mortality, grief, and the unknown.",
    imageUrls: ["http://localhost:5000/paintings/painting18.jpg"],
    tags: ["Symbolism", "Death", "Mystery"],
    categories: ["Symbolism"],
  },
  {
    title: "The Sleep of Reason Produces Monsters",
    artist: "Francisco Goya",
    year: 1799,
    medium: "Etching and aquatint",
    description: "A sleeping figure is surrounded by bats and owls. Part of Los Caprichos, the image criticizes superstition and ignorance while exploring the relationship between reason and imagination.",
    imageUrls: ["http://localhost:5000/paintings/painting19.jpg"],
    tags: ["Romanticism", "Los Caprichos", "Enlightenment", "Satire"],
    categories: ["Romanticism"],
  },
  {
    title: "The Kiss",
    artist: "Gustav Klimt",
    year: 1908,
    medium: "Oil and gold leaf",
    description: "Two lovers embrace in an elaborate composition dominated by gold and decorative patterns. Klimt transforms intimacy and romantic love into an almost sacred visual experience.",
    imageUrls: ["http://localhost:5000/paintings/painting20.jpg"],
    tags: ["Symbolism", "Love", "Art Nouveau"],
    categories: ["Symbolism"],
  },
  {
    title: "The Return of the Prodigal Son",
    artist: "Rembrandt",
    year: 1669,
    medium: "Oil on canvas",
    description: "A father embraces his repentant son in a powerful depiction of forgiveness and reconciliation. Rembrandt uses dramatic lighting and intimate gestures to explore mercy and unconditional love.",
    imageUrls: ["http://localhost:5000/paintings/painting21.jpg"],
    tags: ["Baroque", "Forgiveness", "Biblical"],
    categories: ["Religion"],
  },
  {
    title: "The Last Supper",
    artist: "Leonardo da Vinci",
    year: 1498,
    medium: "Tempera and oil on plaster",
    description: "Leonardo depicts the moment Jesus announces that one of his disciples will betray him. The apostles' varied emotional reactions create a remarkable study of human psychology.",
    imageUrls: ["http://localhost:5000/paintings/painting22.jpg"],
    tags: ["Renaissance", "Biblical", "Betrayal"],
    categories: ["Religion"],
  },
  {
    title: "The Creation of Adam",
    artist: "Michelangelo",
    year: 1511,
    medium: "Fresco",
    description: "God reaches toward Adam in one of the most recognizable scenes from the Sistine Chapel ceiling. The nearly touching fingers symbolize the relationship between humanity and the divine.",
    imageUrls: ["http://localhost:5000/paintings/painting23.jpg"],
    tags: ["Renaissance", "Creation", "Sistine Chapel"],
    categories: ["Religion"],
  },
  {
    title: "Ivan the Terrible and His Son Ivan",
    artist: "Ilya Repin",
    year: 1885,
    medium: "Oil on canvas",
    description: "Repin depicts the aftermath of the tsar's fatal confrontation with his son. The painting explores violence, remorse, grief, and the destructive consequences of unchecked power.",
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
    description: "Van Gogh depicts a night sky filled with swirling forms above a quiet village. The expressive brushwork and intense colors transform the landscape into an emotional vision of nature and the cosmos.",
    imageUrls: ["http://localhost:5000/paintings/painting25.jpg"],
    tags: ["Post-Impressionism", "Night", "Landscape", "Emotion"],
    categories: ["Post-Impressionism", "Landscape"],
  },
  {
    title: "The Great Wave off Kanagawa",
    artist: "Katsushika Hokusai",
    year: 1831,
    medium: "Woodblock print",
    description: "A towering wave threatens boats near Mount Fuji. Hokusai combines dramatic natural movement with carefully balanced composition in one of the most celebrated works of Japanese ukiyo-e.",
    imageUrls: ["http://localhost:5000/paintings/painting26.jpg"],
    tags: ["Ukiyo-e", "Japan", "Nature", "Sea"],
    categories: ["Japanese Art", "Landscape"],
  },
  {
    title: "The Persistence of Memory",
    artist: "Salvador Dalí",
    year: 1931,
    medium: "Oil on canvas",
    description: "Soft melting clocks appear across an uncanny landscape. Dalí uses surreal imagery to explore time, memory, dreams, and the instability of ordinary reality.",
    imageUrls: ["http://localhost:5000/paintings/painting27.jpg"],
    tags: ["Surrealism", "Dreams", "Time", "Symbolism"],
    categories: ["Surrealism"],
  },
  {
    title: "Guernica",
    artist: "Pablo Picasso",
    year: 1937,
    medium: "Oil on canvas",
    description: "Picasso responds to the bombing of Guernica with a monumental monochromatic composition filled with suffering figures and fractured forms. The painting became an enduring anti-war statement.",
    imageUrls: ["http://localhost:5000/paintings/painting28.jpg"],
    tags: ["Cubism", "War", "Political Art", "Tragedy"],
    categories: ["Cubism", "History"],
  },
  {
    title: "Girl with a Pearl Earring",
    artist: "Johannes Vermeer",
    year: 1665,
    medium: "Oil on canvas",
    description: "A young woman turns toward the viewer against a dark background, wearing an exotic headscarf and a luminous pearl earring. Vermeer creates an intimate study of light, expression, and mystery.",
    imageUrls: ["http://localhost:5000/paintings/painting29.jpg"],
    tags: ["Baroque", "Portrait", "Dutch Golden Age"],
    categories: ["Baroque", "Portraiture"],
  },
  {
    title: "The Birth of Venus",
    artist: "Sandro Botticelli",
    year: 1485,
    medium: "Tempera on canvas",
    description: "Venus emerges from the sea on a shell, surrounded by mythological figures. Botticelli presents classical mythology through elegant lines, idealized beauty, and Renaissance humanism.",
    imageUrls: ["http://localhost:5000/paintings/painting30.jpg"],
    tags: ["Renaissance", "Mythology", "Venus", "Beauty"],
    categories: ["Renaissance", "Mythology"],
  },
  {
    title: "American Gothic",
    artist: "Grant Wood",
    year: 1930,
    medium: "Oil on beaverboard",
    description: "A farmer and a woman stand before a Gothic Revival farmhouse. Wood's precise style and stern figures have made the painting an iconic image of American rural identity.",
    imageUrls: ["http://localhost:5000/paintings/painting31.jpg"],
    tags: ["Regionalism", "Portrait", "America", "Rural Life"],
    categories: ["Realism", "Portraiture"],
  },
  {
    title: "The Garden of Earthly Delights",
    artist: "Hieronymus Bosch",
    year: 1510,
    medium: "Oil on oak panels",
    description: "This elaborate triptych presents humanity's creation, earthly pleasures, and a terrifying vision of Hell. Bosch fills the panels with strange creatures and symbolic details exploring sin and morality.",
    imageUrls: ["http://localhost:5000/paintings/painting32.jpg"],
    tags: ["Northern Renaissance", "Fantasy", "Religion", "Allegory"],
    categories: ["Renaissance", "Religion"],
  },
  {
    title: "The Scream",
    artist: "Edvard Munch",
    year: 1893,
    medium: "Oil, tempera and pastel on cardboard",
    description: "A distressed figure stands against a dramatically distorted landscape and blood-red sky. Munch expresses psychological anxiety, alienation, and existential fear through color and form.",
    imageUrls: ["http://localhost:5000/paintings/painting33.jpg"],
    tags: ["Expressionism", "Anxiety", "Existentialism"],
    categories: ["Expressionism"],
  },
  {
    title: "The Night Watch",
    artist: "Rembrandt",
    year: 1642,
    medium: "Oil on canvas",
    description: "Rembrandt depicts a civic militia company preparing to move out. Dramatic lighting, energetic gestures, and overlapping figures transform a group portrait into a dynamic historical scene.",
    imageUrls: ["http://localhost:5000/paintings/painting34.jpg"],
    tags: ["Baroque", "Militia", "Dutch Golden Age"],
    categories: ["Baroque", "History"],
  },
  {
    title: "The Arnolfini Portrait",
    artist: "Jan van Eyck",
    year: 1434,
    medium: "Oil on oak panel",
    description: "A richly detailed interior depicts a couple standing together in a domestic setting. Van Eyck's extraordinary realism and symbolic details have inspired centuries of interpretation.",
    imageUrls: ["http://localhost:5000/paintings/painting35.jpg"],
    tags: ["Northern Renaissance", "Portrait", "Symbolism"],
    categories: ["Renaissance", "Portraiture"],
  },
  {
    title: "The School of Athens",
    artist: "Raphael",
    year: 1511,
    medium: "Fresco",
    description: "Ancient philosophers gather in an idealized architectural setting, with Plato and Aristotle at the center. Raphael celebrates classical philosophy, knowledge, and intellectual exchange.",
    imageUrls: ["http://localhost:5000/paintings/painting36.jpg"],
    tags: ["High Renaissance", "Philosophy", "Classical Antiquity"],
    categories: ["Renaissance", "Philosophy"],
  },
  {
    title: "Las Meninas",
    artist: "Diego Velázquez",
    year: 1656,
    medium: "Oil on canvas",
    description: "Velázquez depicts the young Infanta Margarita surrounded by attendants in the royal palace. The complex arrangement of mirrors, gazes, and perspectives explores representation and the role of the artist.",
    imageUrls: ["http://localhost:5000/paintings/painting37.jpg"],
    tags: ["Baroque", "Portrait", "Perspective"],
    categories: ["Baroque", "Portraiture"],
  },
  {
    title: "The Calling of Saint Matthew",
    artist: "Caravaggio",
    year: 1600,
    medium: "Oil on canvas",
    description: "Christ calls Matthew away from his work as a tax collector. Caravaggio uses dramatic light and ordinary human figures to transform a biblical event into an immediate psychological encounter.",
    imageUrls: ["http://localhost:5000/paintings/painting38.jpg"],
    tags: ["Baroque", "Religion", "Chiaroscuro"],
    categories: ["Baroque", "Religion"],
  },
  {
    title: "The Hay Wain",
    artist: "John Constable",
    year: 1821,
    medium: "Oil on canvas",
    description: "A horse-drawn wagon crosses a shallow river in the English countryside. Constable celebrates rural life and the changing atmosphere of the natural landscape.",
    imageUrls: ["http://localhost:5000/paintings/painting39.jpg"],
    tags: ["Romanticism", "Landscape", "Nature", "Rural Life"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "Impression, Sunrise",
    artist: "Claude Monet",
    year: 1872,
    medium: "Oil on canvas",
    description: "A hazy harbor at sunrise is rendered through loose brushwork and atmospheric color. The painting gave Impressionism its name and challenged traditional expectations of finished painting.",
    imageUrls: ["http://localhost:5000/paintings/painting40.jpg"],
    tags: ["Impressionism", "Landscape", "Harbor", "Light"],
    categories: ["Impressionism", "Landscape"],
  },
  {
    title: "A Sunday Afternoon on the Island of La Grande Jatte",
    artist: "Georges Seurat",
    year: 1886,
    medium: "Oil on canvas",
    description: "Parisians relax beside the Seine in a carefully structured composition. Seurat uses pointillist technique, arranging tiny dots of color to create an image of modern leisure.",
    imageUrls: ["http://localhost:5000/paintings/painting41.jpg"],
    tags: ["Pointillism", "Post-Impressionism", "Modern Life"],
    categories: ["Post-Impressionism", "Landscape"],
  },
  {
    title: "The Sleeping Gypsy",
    artist: "Henri Rousseau",
    year: 1897,
    medium: "Oil on canvas",
    description: "A sleeping traveler lies beneath a moonlit sky while a lion quietly approaches. Rousseau creates a mysterious dreamlike scene through simplified forms and an unusual juxtaposition of figures.",
    imageUrls: ["http://localhost:5000/paintings/painting42.jpg"],
    tags: ["Naive Art", "Dreams", "Surrealism", "Animals"],
    categories: ["Surrealism"],
  },
  {
    title: "The Son of Man",
    artist: "René Magritte",
    year: 1964,
    medium: "Oil on canvas",
    description: "A formally dressed man stands before a wall and sea, his face obscured by a floating green apple. Magritte explores visibility, identity, and the tension between what is seen and hidden.",
    imageUrls: ["http://localhost:5000/paintings/painting43.jpg"],
    tags: ["Surrealism", "Identity", "Mystery"],
    categories: ["Surrealism"],
  },
  {
    title: "Nighthawks",
    artist: "Edward Hopper",
    year: 1942,
    medium: "Oil on canvas",
    description: "Several people sit inside a brightly illuminated diner late at night. Hopper uses architecture, light, and isolation to evoke urban loneliness and the emotional distance between strangers.",
    imageUrls: ["http://localhost:5000/paintings/painting44.jpg"],
    tags: ["Realism", "Urban Life", "Loneliness"],
    categories: ["Realism"],
  },
  {
    title: "The Two Fridas",
    artist: "Frida Kahlo",
    year: 1939,
    medium: "Oil on canvas",
    description: "Two versions of Kahlo sit side by side, connected by exposed hearts and a shared vein. The painting explores identity, emotional pain, and the artist's divided sense of self.",
    imageUrls: ["http://localhost:5000/paintings/painting45.jpg"],
    tags: ["Surrealism", "Identity", "Self-Portrait", "Emotion"],
    categories: ["Surrealism", "Portraiture"],
  },
  {
    title: "The Night Café",
    artist: "Vincent van Gogh",
    year: 1888,
    medium: "Oil on canvas",
    description: "Van Gogh depicts an interior café using intense colors and distorted perspective. The atmosphere communicates psychological tension, isolation, and the emotional intensity of ordinary spaces.",
    imageUrls: ["http://localhost:5000/paintings/painting46.jpg"],
    tags: ["Post-Impressionism", "Night", "Urban Life"],
    categories: ["Post-Impressionism"],
  },
  {
    title: "The Third of May 1808",
    artist: "Francisco Goya",
    year: 1814,
    medium: "Oil on canvas",
    description: "Goya depicts the execution of Spanish civilians by French soldiers during the Peninsular War. The central figure's outstretched arms and illuminated clothing emphasize the brutality of political violence.",
    imageUrls: ["http://localhost:5000/paintings/painting47.jpg"],
    tags: ["Romanticism", "War", "History", "Violence"],
    categories: ["Romanticism", "History"],
  },
  {
    title: "The Swing",
    artist: "Jean-Honoré Fragonard",
    year: 1767,
    medium: "Oil on canvas",
    description: "A young woman swings through a lush garden while a hidden admirer watches. Fragonard captures the playful sensuality and decorative elegance associated with Rococo art.",
    imageUrls: ["http://localhost:5000/paintings/painting48.jpg"],
    tags: ["Rococo", "Love", "Garden", "Playfulness"],
    categories: ["Rococo"],
  },
  {
    title: "Wanderer above a Sea of Fog",
    artist: "Caspar David Friedrich",
    year: 1818,
    medium: "Oil on canvas",
    description: "A solitary figure surveys a vast mist-covered mountain landscape. This additional study entry is included to provide another example of Romantic landscape imagery and contemplation.",
    imageUrls: ["http://localhost:5000/paintings/painting49.jpg"],
    tags: ["Romanticism", "Mountains", "Contemplation"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Fighting Temeraire",
    artist: "J. M. W. Turner",
    year: 1839,
    medium: "Oil on canvas",
    description: "An old warship is towed toward its final destination by a small steam tug. Turner contrasts the fading age of sail with industrial modernity in a meditation on memory and change.",
    imageUrls: ["http://localhost:5000/paintings/painting50.jpg"],
    tags: ["Romanticism", "Maritime", "Industrialization"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Gleaners",
    artist: "Jean-François Millet",
    year: 1857,
    medium: "Oil on canvas",
    description: "Three peasant women collect leftover grain after the harvest. Millet gives dignity and monumental presence to rural labor, drawing attention to class and economic inequality.",
    imageUrls: ["http://localhost:5000/paintings/painting51.jpg"],
    tags: ["Realism", "Rural Life", "Labor", "Social Commentary"],
    categories: ["Realism"],
  },
  {
    title: "The Luncheon of the Boating Party",
    artist: "Pierre-Auguste Renoir",
    year: 1881,
    medium: "Oil on canvas",
    description: "Friends gather for a leisurely meal on a balcony overlooking the Seine. Renoir captures modern social life through warm light, lively interaction, and vibrant Impressionist brushwork.",
    imageUrls: ["http://localhost:5000/paintings/painting52.jpg"],
    tags: ["Impressionism", "Social Life", "Leisure"],
    categories: ["Impressionism"],
  },
  {
    title: "The Bedroom",
    artist: "Vincent van Gogh",
    year: 1889,
    medium: "Oil on canvas",
    description: "Van Gogh depicts his bedroom in Arles through simplified forms and bold areas of color. The intimate interior expresses the artist's desire for rest, stability, and personal refuge.",
    imageUrls: ["http://localhost:5000/paintings/painting53.jpg"],
    tags: ["Post-Impressionism", "Interior", "Color"],
    categories: ["Post-Impressionism"],
  },
  {
    title: "Composition VIII",
    artist: "Wassily Kandinsky",
    year: 1923,
    medium: "Oil on canvas",
    description: "Geometric shapes, lines, and circles interact across an abstract composition. Kandinsky explores rhythm, balance, and the possibility of expressing emotion without recognizable subject matter.",
    imageUrls: ["http://localhost:5000/paintings/painting54.jpg"],
    tags: ["Abstract Art", "Geometric", "Modernism"],
    categories: ["Abstract Art"],
  },
  {
    title: "Broadway Boogie Woogie",
    artist: "Piet Mondrian",
    year: 1943,
    medium: "Oil on canvas",
    description: "Mondrian translates the rhythm of New York streets and jazz music into a grid of colored squares and lines. The composition reflects his interest in balance, movement, and abstraction.",
    imageUrls: ["http://localhost:5000/paintings/painting55.jpg"],
    tags: ["De Stijl", "Abstract Art", "Geometry", "Music"],
    categories: ["Abstract Art"],
  },
  {
    title: "Campbell's Soup Cans",
    artist: "Andy Warhol",
    year: 1962,
    medium: "Synthetic polymer paint on canvas",
    description: "Warhol presents repeated images of commercial soup cans as fine art. The work challenges traditional distinctions between popular culture, consumer goods, mass production, and artistic originality.",
    imageUrls: ["http://localhost:5000/paintings/painting56.jpg"],
    tags: ["Pop Art", "Consumerism", "Modern Culture"],
    categories: ["Pop Art"],
  },
  {
    title: "The Treachery of Images",
    artist: "René Magritte",
    year: 1929,
    medium: "Oil on canvas",
    description: "Magritte depicts a carefully rendered pipe accompanied by the French inscription 'Ceci n'est pas une pipe' (This is not a pipe). The painting challenges the relationship between images, language, and reality, reminding viewers that a representation of an object is not the object itself.",
    imageUrls: ["http://localhost:5000/paintings/painting57.jpg"],
    tags: ["Surrealism", "Language", "Philosophy", "Representation"],
    categories: ["Surrealism", "Philosophy"],
  },
  {
    title: "The Milkmaid",
    artist: "Johannes Vermeer",
    year: 1658,
    medium: "Oil on canvas",
    description: "A domestic servant carefully pours milk in a quiet kitchen. Vermeer transforms an ordinary household activity into a study of concentration, light, texture, and everyday beauty.",
    imageUrls: ["http://localhost:5000/paintings/painting58.jpg"],
    tags: ["Baroque", "Domestic Life", "Dutch Golden Age"],
    categories: ["Baroque", "Genre Painting"],
  },
  {
    title: "The Wanderer",
    artist: "Thomas Cole",
    year: 1842,
    medium: "Oil on canvas",
    description: "A solitary figure contemplates an expansive landscape. Cole's work reflects the Romantic fascination with wilderness, exploration, and the relationship between humanity and nature.",
    imageUrls: ["http://localhost:5000/paintings/painting59.jpg"],
    tags: ["Romanticism", "Landscape", "Nature", "Sublime"],
    categories: ["Romanticism", "Landscape"],
  },
  {
    title: "The Great Red Dragon and the Woman Clothed with the Sun",
    artist: "William Blake",
    year: 1805,
    medium: "Watercolor",
    description: "Blake illustrates a dramatic vision from the Book of Revelation, showing a gigantic dragon confronting a radiant woman. The work combines religious symbolism, visionary imagination, and powerful supernatural imagery.",
    imageUrls: ["http://localhost:5000/paintings/painting60.jpg"],
    tags: ["Romanticism", "Biblical", "Mythology", "Visionary Art"],
    categories: ["Romanticism", "Religion"],
  },
];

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
