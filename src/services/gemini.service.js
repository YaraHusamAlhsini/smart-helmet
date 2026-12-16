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

    const { GoogleGenAI, Type } = await import('@google/genai');

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const fullSystemInstruction = `${systemInstruction}

You must classify the user's message strictly into the required JSON structure.

1. CASUAL_CHAT:
- Set intent to "CASUAL_CHAT".
- Set action_type to "CHAT".
- Set all payload fields to null.
- Provide a helpful, concise reply in speech_response.
- Set confidence between 0 and 1.

2. OPERATIONAL_COMMAND:
- Set intent to "OPERATIONAL_COMMAND".
- Use action_type "ACCEPT_ORDER" or "REJECT_ORDER" for delivery orders, and extract the exact order ID into payload.order_id. Never invent an order ID; if missing, set payload.order_id to null.
- Use action_type "VISOR_CONTROL" for visor commands and set payload.visor_action to strictly one of: OPEN, CLOSE, TINT, CLEAR.
- Use action_type "SOS_ALERT" for emergencies and populate payload.severity / payload.notes if mentioned.
- Provide a brief confirmation or follow-up prompt in speech_response.
- Set confidence between 0 and 1.

Set language to "ar" for Arabic input or "en" for English input.
Return only data matching the required JSON structure.`;

    const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
        contents: userText,
        config: {
            systemInstruction: fullSystemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    intent: {
                        type: Type.STRING,
                        enum: ['CASUAL_CHAT', 'OPERATIONAL_COMMAND']
                    },
                    action_type: {
                        type: Type.STRING,
                        enum: [
                            'CHAT',
                            'ACCEPT_ORDER',
                            'REJECT_ORDER',
                            'VISOR_CONTROL',
                            'SOS_ALERT'
                        ]
                    },
                    confidence: {
                        type: Type.NUMBER
                    },
                    language: {
                        type: Type.STRING,
                        enum: ['en', 'ar']
                    },
                    payload: {
                        type: Type.OBJECT,
                        properties: {
                            order_id: { type: Type.STRING, nullable: true },
                            reason: { type: Type.STRING, nullable: true },
                            target: { type: Type.STRING, nullable: true },
                            visor_action: {
                                type: Type.STRING,
                                nullable: true,
                                enum: ['OPEN', 'CLOSE', 'TINT', 'CLEAR']
                            },
                            severity: { type: Type.STRING, nullable: true },
                            notes: { type: Type.STRING, nullable: true }
                        },
                        required: [
                            'order_id',
                            'reason',
                            'target',
                            'visor_action',
                            'severity',
                            'notes'
                        ]
                    },
                    speech_response: {
                        type: Type.STRING
                    }
                },
                required: [
                    'intent',
                    'action_type',
                    'confidence',
                    'language',
                    'payload',
                    'speech_response'
                ]
            }
        }
    });

    const content = response.text;

    if (!content) {
        throw new Error('AI returned an empty response');
    }

    try {
        return JSON.parse(content);
    } catch (error) {
        throw new Error('INVALID_AI_JSON');
    }
};

module.exports = {
    generateResponse
};