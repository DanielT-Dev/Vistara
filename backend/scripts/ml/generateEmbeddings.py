
import os
from pathlib import Path
from io import BytesIO

import requests
import torch
from dotenv import load_dotenv
from PIL import Image
from pymongo import MongoClient
from sentence_transformers import SentenceTransformer
from transformers import CLIPModel, CLIPProcessor

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")

MONGO_URI = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI")
DATABASE_NAME = "test"

if not MONGO_URI:
    raise RuntimeError("Set MONGODB_URI or MONGO_URI in your .env file.")

client = MongoClient(MONGO_URI)
db = client[DATABASE_NAME]
paintings_collection = db["paintings"]

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

print(f"Using device: {DEVICE}")
print(f"Database: {db.name}")
print(f"Collection: {paintings_collection.name}")

# Load pretrained models.
text_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2",
    device=DEVICE,
)

clip_model_name = "openai/clip-vit-base-patch32"

clip_model = CLIPModel.from_pretrained(clip_model_name).to(DEVICE)
clip_processor = CLIPProcessor.from_pretrained(clip_model_name)

clip_model.eval()


def build_text(painting):
    parts = [
        painting.get("title", ""),
        painting.get("description", ""),
        painting.get("medium", ""),
        " ".join(painting.get("tags", [])),
    ]

    return " ".join(part for part in parts if part).strip()


def generate_semantic_embedding(text):
    if not text:
        return None

    embedding = text_model.encode(
        text,
        normalize_embeddings=True,
        convert_to_numpy=True,
    )

    return embedding.tolist()


def download_image(url):
    if not url or not url.startswith(("http://", "https://")):
        return None

    try:
        response = requests.get(url, timeout=20)
        response.raise_for_status()

        return Image.open(BytesIO(response.content)).convert("RGB")
    except Exception as error:
        print(f"Could not load image {url}: {error}")
        return None


def generate_visual_embedding(image):
    if image is None:
        return None

    inputs = clip_processor(
        images=image,
        return_tensors="pt",
    ).to(DEVICE)

    with torch.no_grad():
        outputs = clip_model.get_image_features(**inputs)

        if hasattr(outputs, "image_embeds"):
            features = outputs.image_embeds
        elif hasattr(outputs, "pooler_output"):
            features = outputs.pooler_output
        else:
            features = outputs

        features = features / features.norm(
            p=2,
            dim=-1,
            keepdim=True,
        )

    return features[0].cpu().tolist()


def main():
    paintings = list(paintings_collection.find({}))

    print(f"Found {len(paintings)} paintings.")

    if not paintings:
        raise RuntimeError(
            f"No paintings found in {DATABASE_NAME}.paintings. "
            "Check your MongoDB connection."
        )

    semantic_count = 0
    visual_count = 0

    for index, painting in enumerate(paintings, start=1):
        painting_id = painting["_id"]

        print(
            f"[{index}/{len(paintings)}] "
            f"Processing: {painting.get('title', 'Untitled')}"
        )

        update = {}

        text = build_text(painting)
        semantic_embedding = generate_semantic_embedding(text)

        if semantic_embedding is not None:
            update["semanticEmbedding"] = semantic_embedding
            semantic_count += 1

        image_urls = painting.get("imageUrls", [])
        image = download_image(image_urls[0]) if image_urls else None

        visual_embedding = generate_visual_embedding(image)

        if visual_embedding is not None:
            update["visualEmbedding"] = visual_embedding
            visual_count += 1

        if update:
            paintings_collection.update_one(
                {"_id": painting_id},
                {"$set": update},
            )

    print("\nEmbedding generation completed.")
    print(f"Semantic embeddings generated: {semantic_count}/{len(paintings)}")
    print(f"Visual embeddings generated: {visual_count}/{len(paintings)}")


if __name__ == "__main__":
    try:
        main()
    finally:
        client.close()
