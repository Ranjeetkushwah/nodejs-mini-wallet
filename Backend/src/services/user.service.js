const User = require('../model/user.model');
const Wallet = require('../model/wallet.model');

class UserService {
  async createUser(userData) {
    try {
      const { userId, email, name } = userData;
      
      const existingUser = await User.findOne({ 
        $or: [{ userId }, { email }] 
      });
      
      if (existingUser) {
        throw new Error('User with this userId or email already exists');
      }

      const user = new User({ userId, email, name });
      await user.save();
      
      return user;
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('User with this userId or email already exists');
      }
      throw error;
    }
  }

  async getUser(userId) {
    try {
      const user = await User.findOne({ userId, isActive: true });
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      throw error;
    }
  }

  async getAllUsers() {
    try {
      const users = await User.find({ isActive: true })
        .select('-__v');
      return users;
    } catch (error) {
      throw error;
    }
  }

  async getUserWithWallet(userId) {
    try {
      const user = await this.getUser(userId);
      
      const wallet = await Wallet.findOne({ userId });
      
      return {
        user,
        wallet: wallet || null
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new UserService();
