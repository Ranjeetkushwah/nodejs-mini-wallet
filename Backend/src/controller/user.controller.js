const userService = require('../services/user.service');

class UserController {
  async createUser(req, res) {
    try {
      const { userId, email, name } = req.body;

      if (!userId || typeof userId !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'userId is required and must be a string'
        });
      }

      if (!email || typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({
          success: false,
          message: 'Valid email is required'
        });
      }

      if (!name || typeof name !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'name is required and must be a string'
        });
      }

      const user = await userService.createUser({ userId, email, name });
      
      res.status(201).json({
        success: true,
        data: {
          userId: user.userId,
          email: user.email,
          name: user.name,
          isActive: user.isActive,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      if (error.message === 'User with this userId or email already exists') {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  async getUser(req, res) {
    try {
      const { userId } = req.params;

      const result = await userService.getUserWithWallet(userId);

      res.status(200).json({
        success: true,
        data: {
          user: {
            userId: result.user.userId,
            email: result.user.email,
            name: result.user.name,
            isActive: result.user.isActive,
            createdAt: result.user.createdAt
          },
          wallet: result.wallet ? {
            userId: result.wallet.userId,
            balance: result.wallet.balance,
            isActive: result.wallet.isActive,
            createdAt: result.wallet.createdAt
          } : null
        }
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  async getAllUsers(req, res) {
    try {
      const users = await userService.getAllUsers();

      res.status(200).json({
        success: true,
        data: users.map(user => ({
          userId: user.userId,
          email: user.email,
          name: user.name,
          isActive: user.isActive,
          createdAt: user.createdAt
        }))
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
}

module.exports = new UserController();
