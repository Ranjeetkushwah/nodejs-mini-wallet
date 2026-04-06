const { v4: uuidv4 } = require('uuid');
const Wallet = require('../model/wallet.model');
const Transaction = require('../model/transaction.model');
const User = require('../model/user.model');
const logger = require('../utils/logger');
const { default: mongoose } = require('mongoose');

class WalletService {
  async createWallet(userId) {
    logger.debug('Creating wallet for user', { userId });

    try {
      const user = await User.findOne({ userId, isActive: true });
      logger.debug('User lookup result', { user: user ? 'found' : 'not found' });

      if (!user) {
        logger.error('User not found or inactive', { userId });
        throw new Error('User not found or inactive');
      }

      const existingWallet = await Wallet.findOne({ userId });
      logger.debug('Existing wallet check', { wallet: existingWallet ? 'exists' : 'not found' });

      if (existingWallet) {
        logger.error('Wallet already exists', { userId, walletId: existingWallet._id });
        throw new Error('Wallet already exists for this user');
      }

      logger.info('Creating new wallet', { userId });
      const wallet = new Wallet({ userId });
      await wallet.save();
      logger.info('Wallet created successfully', { userId, walletId: wallet._id });
      
      return wallet;
    } catch (error) {
      logger.error('Error creating wallet', { userId, error: error.message, code: error.code });

      if (error.code === 11000) {
        throw new Error('Wallet already exists for this user');
      }
      throw error;
    }
  }

  async creditWallet(userId, amount, referenceId) {
    logger.info('Credit wallet request started', { userId, amount, referenceId });

    if (amount <= 0) {
      logger.error('Invalid amount', { amount, error: 'Amount must be greater than 0' });
      throw new Error('Amount must be greater than 0');
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const user = await User.findOne({ userId, isActive: true });
      logger.debug('User lookup result', { user: user ? 'found' : 'not found' });

      if (!user) {
        throw new Error('User not found or inactive');
      }

      const existingTransaction = await Transaction.findOne({ referenceId, userId });
      logger.debug('Existing transaction check', { referenceId, exists: !!existingTransaction });

      if (existingTransaction) {
        return {
          success: false,
          message: 'Duplicate transaction',
          transaction: existingTransaction
        };
      }

      const wallet = await Wallet.findOne({ userId });
      logger.debug('Wallet found', { userId, balance: wallet?.balance });

      if (!wallet) {
        throw new Error('Wallet not found');
      }

      const balanceBefore = wallet.balance;
      const balanceAfter = balanceBefore + amount;
      logger.info('Processing credit', { balanceBefore, amount, balanceAfter });

      const updatedWallet = await Wallet.findOneAndUpdate(
        { userId },
        { balance: balanceAfter }
      );

      const transaction = new Transaction({
        transactionId: uuidv4(),
        userId,
        type: 'CREDIT',
        amount,
        status: 'SUCCESS',
        referenceId,
        balanceBefore,
        balanceAfter
      });

      await transaction.save();
      logger.info('Credit transaction completed successfully', {
        userId,
        amount, 
        transactionId: transaction.transactionId,
        balanceBefore,
        balanceAfter 
      });

      return {
        success: true,
        wallet: updatedWallet,
        transaction
      };
    } catch (error) {
      logger.error('Credit wallet error', {
        userId,
        amount,
        referenceId,
        error: error.message, 
        stack: error.stack
      });

      await session.abortTransaction();
      session.endSession();
      throw error;
    } finally {
      await session.commitTransaction();
      session.endSession();
    }
  }

  async debitWallet(userId, amount, referenceId) {
    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    try {
      const user = await User.findOne({ userId, isActive: true });
      if (!user) {
        throw new Error('User not found or inactive');
      }

      const existingTransaction = await Transaction.findOne({ referenceId, userId });
      if (existingTransaction) {
        return {
          success: false,
          message: 'Duplicate transaction',
          transaction: existingTransaction
        };
      }

      const wallet = await Wallet.findOne({ userId });
      if (!wallet) {
        throw new Error('Wallet not found');
      }

      const balanceBefore = wallet.balance;
      
      if (balanceBefore < amount) {
        const failedTransaction = new Transaction({
          transactionId: uuidv4(),
          userId,
          type: 'DEBIT',
          amount,
          status: 'FAILED',
          referenceId,
          balanceBefore,
          balanceAfter: balanceBefore,
          failureReason: 'Insufficient balance'
        });

        await failedTransaction.save();

        return {
          success: false,
          message: 'Insufficient balance',
          transaction: failedTransaction
        };
      }

      const balanceAfter = balanceBefore - amount;

      const updatedWallet = await Wallet.findOneAndUpdate(
        { userId },
        { balance: balanceAfter },
        { new: true }
      );

      const transaction = new Transaction({
        transactionId: uuidv4(),
        userId,
        type: 'DEBIT',
        amount,
        status: 'SUCCESS',
        referenceId,
        balanceBefore,
        balanceAfter
      });

      await transaction.save();

      return {
        success: true,
        wallet: updatedWallet,
        transaction
      };
    } catch (error) {
      throw error;
    }
  }

  async getWalletDetails(userId) {
    try {
      const user = await User.findOne({ userId, isActive: true });
      if (!user) {
        throw new Error('User not found or inactive');
      }

      const wallet = await Wallet.findOne({ userId });
      if (!wallet) {
        throw new Error('Wallet not found');
      }

      const transactions = await Transaction.find({ userId })
        .sort({ createdAt: -1 })
        .limit(10);

      return {
        user,
        wallet,
        transactions
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new WalletService();
