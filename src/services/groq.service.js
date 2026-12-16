const OpenAI = require('openai');

const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
    timeout: 15000
});

const generateResponse = async ({ userText, systemInstruction }) => {
    if (!process.env.GROQ_API_KEY) {
        throw new Error('Groq API key is missing');
    }

    if (!userText || typeof userText !== 'string') {
        throw new Error('User text is required');
    }

    if (!systemInstruction) {
        throw new Error('System instruction is required');
    }

    const response = await client.chat.completions.create({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',

        messages: [
            {
                role: 'system',
                content: `${systemInstruction}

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
Return only data matching the required JSON structure.`
            },
            {
                role: 'user',
                content: userText
            }
        ],

        response_format: {
            type: 'json_schema',
            json_schema: {
                name: 'helmet_intent',
                strict: true,
                schema: {
                    type: 'object',
                    properties: {
                        intent: {
                            type: 'string',
                            enum: [
                                'CASUAL_CHAT',
                                'OPERATIONAL_COMMAND'
                            ]
                        },
                        action_type: {
                            type: 'string',
                            enum: [
                                'CHAT',
                                'ACCEPT_ORDER',
                                'REJECT_ORDER',
                                'VISOR_CONTROL',
                                'SOS_ALERT'
                            ]
                        },
                        confidence: {
                            type: 'number'
                        },
                        language: {
                            type: 'string',
                            enum: ['en', 'ar']
                        },
                        payload: {
                            type: 'object',
                            properties: {
                                order_id: { type: ['string', 'null'] },
                                reason: { type: ['string', 'null'] },
                                target: { type: ['string', 'null'] },
                                visor_action: {
                                    type: ['string', 'null'],
                                    enum: ['OPEN', 'CLOSE', 'TINT', 'CLEAR', null]
                                },
                                severity: { type: ['string', 'null'] },
                                notes: { type: ['string', 'null'] }
                            },
                            required: [
                                'order_id',
                                'reason',
                                'target',
                                'visor_action',
                                'severity',
                                'notes'
                            ],
                            additionalProperties: false
                        },
                        speech_response: {
                            type: 'string'
                        }
                    },
                    required: [
                        'intent',
                        'action_type',
                        'confidence',
                        'language',
                        'payload',
                        'speech_response'
                    ],
                    additionalProperties: false
                }
            }
        }
    });

    const content = response.choices[0].message.content;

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