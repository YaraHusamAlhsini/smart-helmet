const generateResponse = async ({ userText, systemInstruction }) => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('Gemini API key is missing');
    }

    if (!userText || typeof userText !== 'string') {
        throw new Error('User text is required');
    }

    if (!systemInstruction) {
        throw new Error('System instruction is required');
    }

    const { GoogleGenAI } = await import('@google/genai');

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
        contents: userText,
        config: {
            systemInstruction: systemInstruction
        }
    });

    return response.text;
};

module.exports = {
    generateResponse
};