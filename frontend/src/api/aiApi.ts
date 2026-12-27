
const API_URL = "http://localhost:5000/api/ai";

export type AIPromptId =
    | "describe"
    | "style"
    | "notice"
    | "symbolism";

export type AIRequest =
    | { promptId: AIPromptId }
    | { question: string };

export async function askAI(
    paintingId: string,
    request: AIRequest
): Promise<string> {
    const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            paintingId,
            ...request,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to get an AI response."
        );
    }

    return data.answer as string;
}


export async function analyzeInterpretation(
    paintingId: string,
    interpretation: string
): Promise<string> {
    const response = await fetch(
        `${API_URL}/analyze-interpretation`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                paintingId,
                interpretation,
            }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to analyze interpretation."
        );
    }

    return data.analysis as string;
}

