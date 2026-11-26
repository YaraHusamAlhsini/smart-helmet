
const prisma = require('../prisma');

const acceptOrder = async ({ orderId, userId }) => {

    // Find the user
    const user = await prisma.user.findUnique({
        where: {
            id: userId
        },
        select: {
            id: true,
            role: true
        }
    });

    // Check if user exists
    if (!user) {
        throw new Error('USER_NOT_FOUND');
    }

    // Check user role
    if (user.role !== 'RIDER') {
        throw new Error('UNAUTHORIZED_ROLE');
    }

    // Find the requested order
    const order = await prisma.order.findUnique({
        where: {
            id: orderId
        }
    });

    // Check if order exists
    if (!order) {
        throw new Error('ORDER_NOT_FOUND');
    }

    // Check if order is available
    if (order.status !== 'PENDING' || order.riderId !== null) {
        throw new Error('ORDER_NOT_AVAILABLE');
    }

    // Accept the order and assign it to the rider
    const updatedOrder = await prisma.order.updateMany({
        where: {
            id: orderId,
            status: 'PENDING',
            riderId: null
        },
        data: {
            status: 'ACCEPTED',
            riderId: userId
        }
    });

    // Check if another rider accepted it first
    if (updatedOrder.count === 0) {
        throw new Error('ORDER_NOT_AVAILABLE');
    }

    return {
        success: true,
        message: 'Order accepted successfully',
        orderId,
        status: 'ACCEPTED'
    };
};

module.exports = {
    acceptOrder
};
