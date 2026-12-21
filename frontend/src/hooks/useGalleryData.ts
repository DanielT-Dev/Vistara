
import { useEffect, useState } from "react";
import { getPaintings } from "../api/paintingApi";
import { getCategories } from "../api/categoryApi";

type Category = {
    _id: string;
    name: string;
    slug: string;
};

type Painting = {
    _id?: string;
    title: string;
    artist: string;
    imageUrls?: string[];
    categories?: Category[];
};

export function useGalleryData(activeFilter: string, search: string) {
    const [paintings, setPaintings] = useState<Painting[]>([]);
    const [allPaintings, setAllPaintings] = useState<Painting[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load categories and all paintings once
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const [categoryData, paintingData] = await Promise.all([
                    getCategories(),
                    getPaintings(),
                ]);

                setCategories(categoryData);
                setAllPaintings(paintingData);
            } catch {
                console.error("Failed to load gallery data");
            }
        };

        loadInitialData();
    }, []);

    // Load filtered paintings
    useEffect(() => {
        let alive = true;

        const loadPaintings = async () => {
            try {
                setError("");

                const category =
                    activeFilter === "all" ? undefined : activeFilter;

                const data = await getPaintings(category, search);

                if (alive) setPaintings(data);
            } catch {
                if (alive) setError("Failed to load paintings");
            } finally {
                if (alive) setLoading(false);
            }
        };

        loadPaintings();

        return () => {
            alive = false;
        };
    }, [activeFilter, search]);

    return {
        paintings,
        allPaintings,
        categories,
        loading,
        error,
    };
}
