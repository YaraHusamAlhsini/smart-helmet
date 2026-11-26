
const { generateResponse } = require('../services/groq.service');
const { acceptOrder } = require('../services/order.service');
const prisma = require('../prisma');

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
                You are J.A.R.V.I.S., the intelligent assistant
                of the Smart Helmet System.
                Respond helpfully and clearly to the rider.
            `
        });

        let action = '';
        let targetId = '';

        if (result.type === 'CASUAL_CHAT') {
            action = 'casual_chat';
        } else if (result.type === 'OPERATIONAL_COMMAND') {
            if (result.action === 'accept') {
                action = 'accept_delivery';
                targetId = result.targetId;
            } else {
                return res.status(400).json({
                    error: 'Unsupported operational action'
                });
            }
        } else {
            return res.status(400).json({
                error: 'Unknown AI response type'
            });
        }

        await prisma.voiceCommandLog.create({
            data: {
                riderId: userId,
                transcript: userText.trim(),
                intent: action,
                confidence: result.confidence
            }
        });

        const assistantCommand = {
            type: 'assistant_command',
            deviceId,
            timestamp: Math.floor(Date.now() / 1000),
            source,
            rawInput: userText.trim(),
            intent: {
                action,
                targetId,
                confidence: result.confidence
            }
        };

        if (result.type === 'CASUAL_CHAT') {
            return res.status(200).json({
                ...assistantCommand,
                speechText: result.reply
            });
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
            error.code === 'ECONNABORTED'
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
                error: 'Only riders can accept delivery orders'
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
