const API_URL = "http://localhost:5000/api/interpretations";

export type Interpretation = {
    _id: string;
    painting: string;
    author: {
        _id: string;
        username: string;
    };
    content: string;
    createdAt: string;
    updatedAt: string;
};

export async function getInterpretationsByPainting(paintingId: string) {
    const res = await fetch(`${API_URL}/painting/${paintingId}`, {
        credentials: "include",
    });

    if (!res.ok) {
        throw new Error("Failed to fetch interpretations");
    }

    return res.json() as Promise<Interpretation[]>;
}

export async function createInterpretation(
    paintingId: string,
    content: string
) {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ paintingId, content }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to submit interpretation");
    }

    return res.json() as Promise<Interpretation>;
}

export async function updateInterpretation(
    id: string,
    content: string
): Promise<Interpretation> {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ content }),
    });

    const responseText = await res.text();

    let data: any;

    try {
        data = JSON.parse(responseText);
    } catch {
        throw new Error(
            `The server returned an invalid response (HTTP ${res.status}). Check that PUT ${API_URL}/${id} is registered on your backend.`
        );
    }

    if (!res.ok) {
        throw new Error(data.message || "Failed to update interpretation");
    }

    return data as Interpretation;
}

export async function deleteInterpretation(id: string) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        credentials: "include",
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to delete interpretation");
    }

    return res.json();
}