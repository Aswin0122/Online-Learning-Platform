// Get public configuration
export const getConfig = async (req, res) => {
    try {
        res.status(200).json({
            razorpayKey: process.env.RAZORPAY_KEY_ID || '',
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
