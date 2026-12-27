# Vistara

Vistara is an interactive art discovery platform that allows users to explore a curated collection of famous paintings, share personal interpretations, and discover connections between artworks through machine learning and AI-powered analysis.

Combining modern web technologies, natural language processing, computer vision, and generative AI, Vistara offers an engaging way to explore art beyond traditional galleries.

## Features

- **Painting Gallery** – Browse a collection of famous paintings with search, filtering, and infinite scroll pagination.
- **Painting Exploration** – View individual artworks and their associated information.
- **Community Interpretations** – Write, publish, edit, and explore interpretations shared by other users.
- **Related Paintings** – Discover visually and semantically similar artworks using multiple similarity algorithms.
- **AI-Powered Similarity Analysis** – Explore painting relationships using TF-IDF, cosine similarity, Jaccard similarity, BERT-based NLP, and CLIP image embeddings.
- **Interactive Similarity Graph** – Visualize relationships across the entire painting dataset through an interactive force-directed graph.
- **AI Art Assistant** – Interact with an AI-powered assistant to explore individual paintings through predefined prompts or custom questions. Receive explanations of artistic styles, visual details, symbolism, and overall meaning, grounded in painting metadata and visual content.
- **AI Interpretation Analysis** – Receive AI-generated constructive feedback on personal interpretations, including their strengths, connections to visual evidence, alternative perspectives, and overall coherence.
- **User Authentication** – Secure JWT-based authentication and user-specific functionality.

## Screenshots

### Landing Page
![Painting Gallery](screenshots/landing.png)

### Painting Gallery
![Painting Gallery](screenshots/gallery.png)

### Painting Exploration
![Painting Details](screenshots/painting-details-1.png)
![Painting Details](screenshots/painting-details-2.png)

### AI Art Assistant
![AI Art Assistant](screenshots/ai-assistant.png)

### Related Works
![Similarity Graph](screenshots/related-works.png)

### Community Interpretations
![Similarity Graph](screenshots/community-interpretations.png)

### Interactive Similarity Graph
![Similarity Graph](screenshots/similarity-graph-1.png)

![Similarity Graph](screenshots/similarity-graph-2.png)

![Similarity Graph](screenshots/similarity-graph-3.png)

# AI-Based Painting Similarity and Relationship Graph Construction

## 1. Introduction

The objective of this component is to automatically identify relationships between paintings in the application's dataset and represent these relationships as a weighted graph.

Rather than relying exclusively on manually assigned categories or artistic movements, the system combines multiple similarity measures to identify paintings that share characteristics such as:

- Similar themes, subjects, and descriptions.
- Common artistic movements and styles.
- Shared artists.
- Semantic similarities that may not be immediately apparent from their textual descriptions.
- Visual similarities in composition, colours, and artistic elements.

The resulting graph can be used to explore connections between artworks, identify clusters of related paintings, and provide users with recommendations based on the characteristics of the paintings they are viewing.

The proposed approach is a hybrid content-based recommendation system combining Natural Language Processing (NLP), vector similarity, computer vision, and graph theory.

## 2. Text Preprocessing

Before calculating similarity, textual information associated with each painting must be normalized.

The textual representation of a painting can be constructed by combining its tags, title, and description.

The preprocessing pipeline includes:

1. Converting text to lowercase.
2. Removing punctuation and unnecessary special characters.
3. Tokenization: splitting text into individual words.
4. Removing stop words (common words that provide little semantic information).
5. Removing excessively short tokens.
6. Optionally applying stemming or lemmatization to normalize different forms of the same word.

For example, the following description:

> "A beautiful painting depicting a young woman surrounded by flowers in a peaceful garden."

Could be transformed into:

`beautiful, painting, depicting, young, woman, surrounded, flowers, peaceful, garden`

The resulting tokens form the textual representation used by subsequent algorithms.

## 3. TF-IDF (Term Frequency-Inverse Document Frequency)

TF-IDF is an information retrieval technique used to measure the importance of individual terms within a document relative to an entire collection of documents.

In this application, each painting is treated as a document, while its textual attributes represent the document's contents.

### 3.1 Term Frequency (TF)

Term Frequency measures how frequently a particular term appears in a painting's textual representation.

**Formula:**

TF(t, d) = f(t, d) / TotalTerms(d)

Where:

- t represents a term.
- d represents a painting.
- f(t, d) represents the number of occurrences of term t in painting d.
- TotalTerms(d) represents the total number of terms in the painting.

This normalized formulation accounts for differences in document length.

### 3.2 Inverse Document Frequency (IDF)

Inverse Document Frequency measures how informative a term is across the entire collection.

Common terms appearing in many paintings should contribute less to similarity than terms that are specific to a smaller number of paintings.

**Formula:**

IDF(t) = log((N + 1) / (DF(t) + 1)) + 1

Where:

- N is the total number of paintings.
- DF(t) is the number of paintings containing term t.
- log represents the natural logarithm.

The smoothing factor prevents division by zero and avoids assigning zero importance to terms appearing in every painting.

### 3.3 TF-IDF Vector Construction

The final TF-IDF weight of a term is calculated as:

**Formula:**

TFIDF(t, d) = TF(t, d) × IDF(t)

Each painting is consequently represented as a vector in a multidimensional feature space, where each dimension corresponds to a distinct term.

These vectors provide the foundation for measuring textual similarity.

## 4. Cosine Similarity

Cosine similarity measures the angular similarity between two vectors in a multidimensional space.

For two painting vectors A and B, cosine similarity is defined as:

**Formula:**

CosSim(A, B) = (A · B) / (‖A‖ × ‖B‖)

Expanded:

CosSim(A, B) = Σ(Aᵢ × Bᵢ) / (√Σ(Aᵢ²) × √Σ(Bᵢ²))

Where:

- A and B represent the TF-IDF vectors of two paintings.
- A · B represents their dot product.
- ‖A‖ and ‖B‖ represent their Euclidean magnitudes.
- Aᵢ and Bᵢ represent the values of their respective dimensions.

The result generally falls between 0 and 1 when using non-negative TF-IDF vectors.

Interpretation:

- 0: No shared weighted terms.
- Values closer to 1: Greater textual similarity.
- 1: Identical vector directions.

This method allows the system to identify paintings that discuss similar subjects, even when their descriptions differ in length.

## 5. Jaccard Similarity for Tags and Artistic Movements

While TF-IDF captures textual similarities, explicitly assigned tags provide another useful source of information.

Jaccard similarity measures the overlap between two sets.

For two paintings with tag sets A and B:

**Formula:**

J(A, B) = |A ∩ B| / |A ∪ B|

Where:

- A ∩ B represents the shared tags.
- A ∪ B represents all distinct tags present in either painting.
- | | represents the cardinality (number of elements) of a set.

For example:

Painting A:

`{baroque, religious, biblical, oil painting}`

Painting B:

`{baroque, religious, portrait, oil painting}`

Their Jaccard similarity is:

J(A, B) = 3 / 5 = 0.6

This method can be applied separately to different tag categories, particularly artistic movements and thematic categories.

## 6. Semantic Similarity Using Text Embeddings

TF-IDF and Jaccard similarity primarily capture relationships based on shared vocabulary.

However, two paintings can have descriptions with very different words while expressing similar concepts.

For example:

- "A mother holding her child."
- "The Virgin Mary embracing the infant Jesus."

These descriptions share relatively few words but describe conceptually related subjects.

To address this limitation, the system can incorporate semantic embeddings.

A pretrained language model, such as Sentence-BERT, can transform each painting's textual description into a dense numerical vector.

Let:

- D_A and D_B represent the descriptions of two paintings.
- f represent the embedding model.
- E_A and E_B represent the resulting semantic vectors.

**Embedding generation:**

E_A = f(D_A)

E_B = f(D_B)

Semantic similarity is calculated using cosine similarity:

**Formula:**

S_semantic(A, B) = (E_A · E_B) / (‖E_A‖ × ‖E_B‖)

Unlike traditional TF-IDF, semantic embeddings can capture contextual relationships and conceptual similarities between different expressions.

**Potential implementation:** Sentence-BERT using a pretrained model from the Sentence Transformers library.

The embeddings can be generated offline and stored for subsequent similarity calculations, avoiding unnecessary repeated inference.

## 7. Visual Similarity Using Computer Vision

An additional dimension of similarity can be introduced by analysing the actual images of the paintings.

This would allow the system to identify visually related artworks even when their textual descriptions or tags differ.

A suitable approach is to use a pretrained image encoder, such as CLIP (Contrastive Language-Image Pre-training).

The encoder transforms each painting into a numerical image embedding.

Where:

- I_A represents the image of painting A.
- g represents the pretrained image encoder.
- V_A represents the resulting visual embedding.

**Embedding generation:**

V_A = g(I_A)

**Visual similarity formula:**

S_visual(A, B) = (V_A · V_B) / (‖V_A‖ × ‖V_B‖)

This representation can capture visual characteristics such as composition, objects, colours, and stylistic patterns.

However, visual similarity should not automatically be interpreted as historical or artistic similarity. Two paintings can look similar while belonging to entirely different artistic traditions.

This component is therefore complementary to textual and semantic analysis.

## 8. Hybrid Similarity Score

The individual similarity measures can be combined into a single score representing the overall relationship between two paintings.

The following components are considered:

- S_T: TF-IDF textual similarity.
- S_J: Jaccard similarity of tags.
- S_M: Similarity of artistic movements.
- S_E: Semantic embedding similarity.
- S_V: Visual embedding similarity.

A weighted similarity function can be defined as:

**Formula:**

S(A, B) = w_T × S_T + w_J × S_J + w_M × S_M + w_E × S_E + w_V × S_V

Subject to the following constraints:

**Weight normalization:**

w_T + w_J + w_M + w_E + w_V = 1

**Non-negative weights:**

wᵢ ≥ 0

An illustrative configuration could be:

| Component | Weight |
|---|---:|
| TF-IDF similarity | 0.20 |
| Tag similarity | 0.20 |
| Artistic movement similarity | 0.15 |
| Semantic embedding similarity | 0.30 |
| Visual embedding similarity | 0.15 |
| **Total** | **1.00** |

These values are initial experimental parameters, not universally optimal weights. They should be adjusted according to the available dataset and evaluation results.

If visual embeddings are unavailable, the remaining weights can be renormalized.

### 8.1 Artist Relationships

Artist identity can also contribute to the relationship model.

However, sharing an artist is a different type of relationship from sharing a subject or artistic movement.

It is therefore useful to represent artist identity as a separate relationship attribute rather than automatically treating it as semantic similarity.

**Formula:**

R_artist(A, B) = 1, if both paintings have the same artist.

R_artist(A, B) = 0, otherwise.

This information can be stored as an additional edge attribute or used as an explicitly defined recommendation bonus.

Keeping it separate also makes the resulting relationships easier to interpret.

## 9. Graph Construction

After calculating the similarity scores, the system can construct a weighted undirected graph.

**Graph definition:**

G = (V, E, W)

Where:

- V represents the set of paintings (vertices).
- E represents the relationships between paintings (edges).
- W represents the weights associated with these relationships.

Each painting becomes a node, while an edge represents a sufficiently strong similarity relationship.

### 9.1 Similarity Threshold

Not every pair of paintings should necessarily be connected.

A minimum similarity threshold can be introduced:

**Formula:**

(A, B) ∈ E if and only if S(A, B) ≥ τ

Where τ is the minimum similarity required to establish an edge.

This prevents weak or irrelevant relationships from making the graph excessively dense.

The threshold should be determined experimentally.

### 9.2 K-Nearest Neighbours

Another approach is to connect each painting to its k most similar paintings.

For each painting A, define:

N_k(A) = TopK of S(A, B), for all B ≠ A

This guarantees that every painting has a limited number of outgoing relationships.

However, the resulting graph can be directed because painting A may consider painting B one of its closest neighbours without the reverse being true.

For a more consistent undirected graph, two strategies are possible.

**Mutual K-Nearest Neighbours**

An edge is created only when both paintings consider each other among their closest neighbours:

(A, B) ∈ E if and only if:

B ∈ N_k(A) AND A ∈ N_k(B)

This generally produces a more selective graph.

**Symmetric K-Nearest Neighbours**

An edge is created when either painting considers the other one of its closest neighbours:

(A, B) ∈ E if and only if:

B ∈ N_k(A) OR A ∈ N_k(B)

This produces a more connected graph.

The final edge weight can be defined using the original hybrid similarity score:

W(A, B) = S(A, B)

A combination of a similarity threshold and mutual K-nearest neighbours could also be evaluated experimentally.

## 10. Graph Analysis and Community Detection

Once constructed, the graph can be analysed using graph theory algorithms to identify groups of paintings with strong internal relationships.

### 10.1 Degree Centrality

Degree centrality measures the number of connections associated with a node.

For a node v:

**Formula:**

C_D(v) = deg(v)

A normalized version is:

C_D'(v) = deg(v) / (N - 1)

Where:

- deg(v) represents the number of connections associated with node v.
- N represents the total number of nodes.

In a painting graph, highly connected nodes may represent artworks that share characteristics with many other paintings.

### 10.2 Weighted Degree (Strength)

Because graph edges have different similarity weights, weighted degree provides additional information.

**Formula:**

s(v) = Σ W(v, u), for all u ∈ N(v)

Where:

- N(v) represents the neighbours of node v.
- W(v, u) represents the similarity weight of the edge connecting v and u.

This measures the total similarity strength of a painting's relationships.

### 10.3 Community Detection Using Louvain

The Louvain algorithm can identify communities of densely interconnected nodes.

It works by optimizing modularity, a measure of how strongly a graph is divided into communities compared with an appropriate random-network baseline.

**Modularity formula:**

Q = (1 / 2m) × ΣᵢΣⱼ [(Aᵢⱼ - (kᵢ × kⱼ) / (2m)) × δ(cᵢ, cⱼ)]

Where:

- Aᵢⱼ represents the edge weight between nodes i and j.
- kᵢ and kⱼ represent the weighted degrees of the corresponding nodes.
- m represents the total edge weight divided by two.
- cᵢ and cⱼ represent community assignments.
- δ(cᵢ, cⱼ) equals 1 when both nodes belong to the same community and 0 otherwise.

The resulting communities may reveal groups of paintings connected by common themes, movements, subjects, or visual characteristics.

Importantly, these communities should be interpreted as computationally identified similarity groups, not necessarily as historically established artistic movements.

## 11. Evaluation Methodology

The effectiveness of the proposed system should be evaluated rather than relying exclusively on subjective impressions.

Several evaluation strategies can be employed.

### 11.1 Precision@K

Precision@K measures how many of the top K recommended paintings are considered relevant.

**Formula:**

Precision@K = (Number of relevant paintings among top K) / K

For example, if the system recommends eight paintings and six are judged relevant:

Precision@8 = 6 / 8 = 0.75

### 11.2 Recall@K

Recall@K measures how many of all known relevant paintings are successfully retrieved among the top K recommendations.

**Formula:**

Recall@K = (Number of relevant paintings among top K) / (Total number of relevant paintings)

This provides a complementary perspective to precision.

### 11.3 Ablation Study

An ablation study can determine how much each similarity component contributes to the final system.

Different configurations can be compared:

| Configuration | Components |
|---|---|
| A | TF-IDF only |
| B | TF-IDF + Jaccard |
| C | TF-IDF + Jaccard + semantic embeddings |
| D | All textual components + visual embeddings |
| E | Complete hybrid model |

Comparing their evaluation metrics helps establish whether introducing more complex models actually improves recommendation quality.

### 11.4 Graph Quality

The resulting graph can also be evaluated through:

- Number of connected components.
- Average node degree.
- Graph density.
- Distribution of edge weights.
- Community modularity.

These measurements help determine whether the graph is excessively sparse, excessively dense, or capable of identifying meaningful clusters.

## 12. Proposed System Architecture

The complete pipeline can be organized into the following stages:

1. **Data Collection:** Retrieve paintings, descriptions, tags, artists, movements, and image references from the database.
2. **Text Preprocessing:** Normalize and tokenize the textual information.
3. **Feature Extraction:** Generate TF-IDF vectors, tag sets, semantic embeddings, and optionally visual embeddings.
4. **Similarity Calculation:** Calculate individual similarity measures between painting pairs.
5. **Score Aggregation:** Combine the individual scores into a hybrid similarity measure.
6. **Graph Construction:** Create weighted relationships using similarity thresholds and K-nearest neighbours.
7. **Graph Analysis:** Apply centrality measures and community detection algorithms.
8. **Data Export:** Export the resulting graph for visualization and further analysis.

The generated graph can subsequently be used by the application's frontend to visualize connections between paintings and allow users to navigate between related artworks.

## 13. Limitations and Future Improvements

Several limitations should be considered.

First, the quality of the results depends heavily on the completeness and accuracy of the painting metadata. Poor descriptions or inconsistent tags can negatively affect similarity calculations.

Second, pretrained language and image models may introduce biases inherited from their training datasets. Their results should therefore be treated as computational estimates rather than objective artistic judgments.

Third, similarity does not necessarily imply a historical relationship, artistic influence, or direct connection between two paintings. Establishing such relationships would require additional historical sources and knowledge.

Finally, calculating similarities between every possible pair of paintings has a computational complexity of:

**Time complexity:**

O(N²)

For larger collections, approximate nearest-neighbour algorithms and vector indexing techniques can reduce the computational cost of retrieving similar paintings.

Future improvements could include:

- Fine-tuning embedding models on art-related datasets.
- Incorporating historical information about artists and artistic movements.
- Introducing additional visual features, such as colour histograms.
- Using graph neural networks to learn representations of paintings from their existing relationships.
- Incorporating user feedback to improve recommendation relevance.

## 14. Conclusion

The proposed system combines traditional information retrieval techniques, semantic representations, optional computer vision models, and graph theory to construct a network of related paintings.

Its main contribution is the combination of multiple complementary similarity dimensions into a unified representation.

Rather than relying on a single characteristic, the system considers textual content, artistic metadata, semantic meaning, and potentially visual appearance.

The resulting weighted graph provides a foundation for exploring relationships between artworks, identifying communities, and implementing more sophisticated content-based recommendations.