const walletService = require('../services/wallet.service');

class WalletController {
  async createWallet(req, res) {
    try {
      const { userId } = req.body;

      if (!userId || typeof userId !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'userId is required and must be a string'
        });
      }

      const wallet = await walletService.createWallet(userId);
      
      res.status(201).json({
        success: true,
        data: {
          userId: wallet.userId,
          balance: wallet.balance,
          isActive: wallet.isActive,
          createdAt: wallet.createdAt
        }
      });
    } catch (error) {
      if (error.message === 'Wallet already exists for this user') {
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

  async creditWallet(req, res) {
    try {
      const { userId } = req.params;
      const { amount, referenceId } = req.body;

      if (!amount || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount is required and must be a number greater than 0'
        });
      }

      if (!referenceId || typeof referenceId !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'referenceId is required and must be a string'
        });
      }

      const result = await walletService.creditWallet(userId, amount, referenceId);

      if (!result.success && result.message === 'Duplicate transaction') {
        return res.status(409).json({
          success: false,
          message: 'Transaction with this referenceId already exists',
          data: {
            transactionId: result.transaction.transactionId,
            type: result.transaction.type,
            amount: result.transaction.amount,
            status: result.transaction.status,
            referenceId: result.transaction.referenceId,
            createdAt: result.transaction.createdAt
          }
        });
      }

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.message || 'Credit transaction failed',
          data: result.transaction || null
        });
      }

      res.status(200).json({
        success: true,
        data: {
          userId: result.wallet.userId,
          balance: result.wallet.balance,
          transaction: {
            transactionId: result.transaction.transactionId,
            type: result.transaction.type,
            amount: result.transaction.amount,
            status: result.transaction.status,
            referenceId: result.transaction.referenceId,
            balanceBefore: result.transaction.balanceBefore,
            balanceAfter: result.transaction.balanceAfter,
            createdAt: result.transaction.createdAt
          }
        }
      });
    } catch (error) {
      console.error('Credit wallet error:', {
        userId: req.params.userId,
        amount: req.body.amount,
        referenceId: req.body.referenceId,
        error: error.message,
        stack: error.stack
      });

      if (error.message === 'User not found or inactive') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message === 'Wallet not found') {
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

  async debitWallet(req, res) {
    try {
      const { userId } = req.params;
      const { amount, referenceId } = req.body;

      if (!amount || typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount is required and must be a number greater than 0'
        });
      }

      if (!referenceId || typeof referenceId !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'referenceId is required and must be a string'
        });
      }

      const result = await walletService.debitWallet(userId, amount, referenceId);

      if (!result.success && result.message === 'Duplicate transaction') {
        return res.status(409).json({
          success: false,
          message: 'Transaction with this referenceId already exists',
          data: {
            transactionId: result.transaction.transactionId,
            type: result.transaction.type,
            amount: result.transaction.amount,
            status: result.transaction.status,
            referenceId: result.transaction.referenceId,
            failureReason: result.transaction.failureReason,
            createdAt: result.transaction.createdAt
          }
        });
      }

      if (!result.success && result.message === 'Insufficient balance') {
        return res.status(400).json({
          success: false,
          message: result.message,
          data: {
            transaction: {
              transactionId: result.transaction.transactionId,
              type: result.transaction.type,
              amount: result.transaction.amount,
              status: result.transaction.status,
              referenceId: result.transaction.referenceId,
              failureReason: result.transaction.failureReason,
              balanceBefore: result.transaction.balanceBefore,
              balanceAfter: result.transaction.balanceAfter,
              createdAt: result.transaction.createdAt
            }
          }
        });
      }

      res.status(200).json({
        success: true,
        data: {
          userId: result.wallet.userId,
          balance: result.wallet.balance,
          transaction: {
            transactionId: result.transaction.transactionId,
            type: result.transaction.type,
            amount: result.transaction.amount,
            status: result.transaction.status,
            referenceId: result.transaction.referenceId,
            balanceBefore: result.transaction.balanceBefore,
            balanceAfter: result.transaction.balanceAfter,
            createdAt: result.transaction.createdAt
          }
        }
      });
    } catch (error) {
      if (error.message === 'Wallet not found') {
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

  async getWalletDetails(req, res) {
    try {
      const { userId } = req.params;

      const result = await walletService.getWalletDetails(userId);

      res.status(200).json({
        success: true,
        data: {
            user: {
                userId: result.user.userId,
                email: result.user.email,
                name: result.user.name,
                isActive: result.user.isActive
            },
            wallet: {
              userId: result.wallet.userId,
              balance: result.wallet.balance,
              isActive: result.wallet.isActive,
              createdAt: result.wallet.createdAt,
                updatedAt: result.wallet.updatedAt
            },
          transactions: result.transactions.map(tx => ({
            transactionId: tx.transactionId,
            type: tx.type,
            amount: tx.amount,
            status: tx.status,
            referenceId: tx.referenceId,
            balanceBefore: tx.balanceBefore,
            balanceAfter: tx.balanceAfter,
            failureReason: tx.failureReason,
            createdAt: tx.createdAt
          }))
        }
      });
    } catch (error) {
        if (error.message === 'User not found or inactive' || error.message === 'Wallet not found') {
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
}

module.exports = new WalletController();