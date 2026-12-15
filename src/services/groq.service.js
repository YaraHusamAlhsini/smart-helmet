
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

You must classify the user's message.

1. CASUAL_CHAT:
For normal conversation, provide a helpful reply.
Set action and targetId to empty strings.
Set confidence to 0.

2. OPERATIONAL_COMMAND:
For clear delivery order commands:
- Use action "accept" when the rider wants to accept an order.
- Use action "reject" when the rider wants to reject an order.
- Extract the exact order ID into targetId.
- Never invent an order ID.
- If the order ID is missing, do not create one.
- Set reply to an empty string.
- Set confidence between 0 and 1.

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
                name: 'jarvis_intent',
                strict: true,
                schema: {
                    type: 'object',
                    properties: {
                        type: {
                            type: 'string',
                            enum: [
                                'CASUAL_CHAT',
                                'OPERATIONAL_COMMAND'
                            ]
                        },
                        reply: {
                            type: 'string'
                        },
                        action: {
                            type: 'string'
                        },
                        targetId: {
                            type: 'string'
                        },
                        confidence: {
                            type: 'number'
                        }
                    },
                    required: [
                        'type',
                        'reply',
                        'action',
                        'targetId',
                        'confidence'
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
