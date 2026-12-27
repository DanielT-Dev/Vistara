const API_URL = "http://localhost:5000/api/ai";

export type AIPromptId = "describe" | "style" | "notice" | "symbolism";

export async function askAI(paintingId: string, promptId: AIPromptId) {
    const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ paintingId, promptId }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to get an AI response.");
    }

    return data.answer as string;
}
