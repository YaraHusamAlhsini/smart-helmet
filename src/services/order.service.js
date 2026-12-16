
const prisma = require('../prisma');

const acceptOrder = async ({ orderId, userId }) => {

    const user = await prisma.user.findUnique({
        where: {
            id: userId
        },
        select: {
            id: true,
            role: true
        }
    });

    if (!user) {
        throw new Error('USER_NOT_FOUND');
    }

    if (user.role !== 'RIDER') {
        throw new Error('UNAUTHORIZED_ROLE');
    }

    const order = await prisma.order.findUnique({
        where: {
            id: orderId
        }
    });

    if (!order) {
        throw new Error('ORDER_NOT_FOUND');
    }

    if (order.status !== 'PENDING' || order.riderId !== null) {
        throw new Error('ORDER_NOT_AVAILABLE');
    }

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

const rejectOrder = async ({ orderId, userId }) => {

    const user = await prisma.user.findUnique({
        where: {
            id: userId
        },
        select: {
            id: true,
            role: true
        }
    });

    if (!user) {
        throw new Error('USER_NOT_FOUND');
    }

    if (user.role !== 'RIDER') {
        throw new Error('UNAUTHORIZED_ROLE');
    }

    const order = await prisma.order.findUnique({
        where: {
            id: orderId
        }
    });

    if (!order) {
        throw new Error('ORDER_NOT_FOUND');
    }

    if (order.status !== 'PENDING' || order.riderId !== null) {
        throw new Error('ORDER_NOT_AVAILABLE');
    }

    return {
        success: true,
        message: 'Order rejected successfully',
        orderId,
        status: 'PENDING'
    };
};

module.exports = {
    acceptOrder,
    rejectOrder
};
