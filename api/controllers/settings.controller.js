import { errorHandler } from '../utils/error.js';
import User from '../models/user.model.js';

export const getSystemSettings = async (req, res, next) => {
  try {
    const admin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
    if (!admin) {
      return res.status(200).json({
        maintenance: false,
        allowRegistration: true,
        siteName: 'Learnify Platform'
      });
    }
    res.status(200).json(admin.settings.system);
  } catch (error) {
    next(error);
  }
};
