
const { generateResponse } = require('../services/groq.service');
const { acceptOrder } = require('../services/order.service');

const chat = async (req, res) => {
    try {
        const userId = req.user.id;
        const { text } = req.body;

        // Validate incoming data
        if (!text || typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({
                error: 'text is required'
            });
        }

        // Get structured response from AI
        const result = await generateResponse({
            userText: text,
            systemInstruction: `
                You are J.A.R.V.I.S., the intelligent assistant
                of the Smart Helmet System.
                Respond helpfully and clearly to the rider.
            `
        });

        // Handle normal conversation
        if (result.type === 'CASUAL_CHAT') {
            return res.status(200).json({
                userId,
                type: result.type,
                reply: result.reply
            });
        }

        // Handle operational commands
        if (result.type === 'OPERATIONAL_COMMAND') {

            // Accept delivery order
            if (result.action === 'accept') {

                const orderResult = await acceptOrder({
                    orderId: result.targetId,
                    userId
                });

                return res.status(200).json({
                    userId,
                    type: result.type,
                    action: result.action,
                    ...orderResult
                });
            }

            return res.status(400).json({
                error: 'Unsupported operational action'
            });
        }

        return res.status(400).json({
            error: 'Unknown AI response type'
        });

    } catch (error) {
        console.error('AI Chat Error:', error.message);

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
