const { generateResponse } = require('../services/groq.service');
const { acceptOrder, rejectOrder } = require('../services/order.service');
const prisma = require('../prisma');

const VALID_VISOR_ACTIONS = ['OPEN', 'CLOSE', 'TINT', 'CLEAR'];

const chat = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            text,
            rawInput,
            deviceId = '',
            source = 'voice'
        } = req.body;

        const userText = rawInput || text;

        if (!userText || typeof userText !== 'string' || !userText.trim()) {
            return res.status(400).json({
                error: 'rawInput or text is required'
            });
        }

        if (!['voice', 'gesture'].includes(source)) {
            return res.status(400).json({
                error: 'Invalid source'
            });
        }

        const result = await generateResponse({
            userText: userText.trim(),
            systemInstruction: `
You are HELMET, the intelligent assistant of the Smart Helmet System.
Respond helpfully, concisely, and clearly to the rider.

Return strictly valid JSON matching this schema:
{
  "intent": "CASUAL_CHAT" | "OPERATIONAL_COMMAND",
  "action_type": "CHAT" | "ACCEPT_ORDER" | "REJECT_ORDER" | "VISOR_CONTROL" | "SOS_ALERT",
  "confidence": 0.0 to 1.0,
  "language": "en" | "ar",
  "payload": {
    "order_id": string | null,
    "reason": string | null,
    "target": string | null,
    "visor_action": "OPEN" | "CLOSE" | "TINT" | "CLEAR" | null,
    "severity": string | null,
    "notes": string | null
  },
  "speech_response": string
}

Rules:
- For casual conversation, set intent to "CASUAL_CHAT", action_type to "CHAT", and all payload fields to null.
- For accepting an order, set intent to "OPERATIONAL_COMMAND", action_type to "ACCEPT_ORDER", and extract the exact order ID into payload.order_id.
- For rejecting an order, set intent to "OPERATIONAL_COMMAND", action_type to "REJECT_ORDER", and extract the exact order ID into payload.order_id.
- Never invent an order ID. If missing, leave payload.order_id as null.
- For visor controls, only use payload.visor_action values: OPEN, CLOSE, TINT, CLEAR.
            `.trim()
        });

        const {
            intent,
            action_type: actionType,
            confidence,
            language = 'en',
            payload = {},
            speech_response: speechResponse = ''
        } = result;

        let action = '';
        let targetId = payload.order_id || '';

        if (intent === 'CASUAL_CHAT') {
            action = 'casual_chat';
        } else if (intent === 'OPERATIONAL_COMMAND') {
            if (actionType === 'ACCEPT_ORDER') {
                action = 'accept_delivery';
            } else if (actionType === 'REJECT_ORDER') {
                action = 'reject_delivery';
            } else if (actionType === 'VISOR_CONTROL') {
                if (!payload.visor_action || !VALID_VISOR_ACTIONS.includes(payload.visor_action)) {
                    return res.status(400).json({
                        error: 'Invalid or missing visor_action. Must be OPEN, CLOSE, TINT, or CLEAR'
                    });
                }
                action = 'visor_control';
            } else if (actionType === 'SOS_ALERT') {
                action = 'sos_alert';
            } else {
                return res.status(400).json({
                    error: 'Unsupported operational action_type'
                });
            }

            if ((action === 'accept_delivery' || action === 'reject_delivery') && !targetId) {
                return res.status(400).json({
                    error: 'Order ID is required'
                });
            }
        } else {
            return res.status(400).json({
                error: 'Unknown AI response intent'
            });
        }

        await prisma.voiceCommandLog.create({
            data: {
                riderId: userId,
                transcript: userText.trim(),
                intent: action,
                confidence
            }
        });

        const assistantCommand = {
            type: 'assistant_command',
            deviceId,
            timestamp: Math.floor(Date.now() / 1000),
            source,
            rawInput: userText.trim(),
            intent,
            action_type: actionType,
            confidence,
            language,
            payload,
            speech_response: speechResponse
        };

        if (intent === 'CASUAL_CHAT' || action === 'visor_control' || action === 'sos_alert') {
            return res.status(200).json(assistantCommand);
        }

        if (action === 'accept_delivery') {
            const orderResult = await acceptOrder({
                orderId: targetId,
                userId
            });

            return res.status(200).json({
                ...assistantCommand,
                result: orderResult
            });
        }

        if (action === 'reject_delivery') {
            const orderResult = await rejectOrder({
                orderId: targetId,
                userId
            });

            return res.status(200).json({
                ...assistantCommand,
                result: orderResult
            });
        }

    } catch (error) {
        console.error('AI Chat Error:', error.message);

        if (error.message === 'INVALID_AI_JSON') {
            return res.status(502).json({
                error: 'AI returned an invalid JSON response'
            });
        }

        if (
            error.name === 'APIConnectionTimeoutError' ||
            error.code === 'ETIMEDOUT' ||
            error.code === 'ECONNABORTED' ||
            error.message === 'Request timed out.'
        ) {
            return res.status(504).json({
                error: 'AI service timeout'
            });
        }

        if (error.message === 'ORDER_NOT_FOUND') {
            return res.status(404).json({
                error: 'Order not found'
            });
        }

        if (error.message === 'ORDER_NOT_AVAILABLE') {
            return res.status(409).json({
                error: 'Order is no longer available'
            });
        }

        if (error.message === 'USER_NOT_FOUND') {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        if (error.message === 'UNAUTHORIZED_ROLE') {
            return res.status(403).json({
                error: 'Only riders can process delivery orders'
            });
        }

        return res.status(500).json({
            error: 'Failed to process AI request'
        });
    }
};

module.exports = {
    chat
};