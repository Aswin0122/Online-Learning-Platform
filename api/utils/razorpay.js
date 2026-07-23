import Razorpay from 'razorpay';

let razorpayInstance = null;

export const getRazorpay = () => {
    if (!razorpayInstance) {
        const keyId = process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;

        if (!keyId || !keySecret || keyId === 'rzp_test_your_key_id') {
            console.warn('Razorpay keys not configured. Payment features will be disabled.');
            return null;
        }

        razorpayInstance = new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
        });
    }
    return razorpayInstance;
};

// For backward compatibility
export default {
    orders: {
        create: async (options) => {
            const instance = getRazorpay();
            if (!instance) {
                throw new Error('Razorpay is not configured. Please add your API keys to .env file.');
            }
            return instance.orders.create(options);
        },
        fetch: async (orderId) => {
            const instance = getRazorpay();
            if (!instance) {
                throw new Error('Razorpay is not configured. Please add your API keys to .env file.');
            }
            return instance.orders.fetch(orderId);
        }
    }
};
