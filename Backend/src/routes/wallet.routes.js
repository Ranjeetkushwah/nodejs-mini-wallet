const express = require('express');
const router = express.Router();
const walletController = require('../controller/wallet.controller');

router.post('/wallets', walletController.createWallet);

router.post('/wallets/:userId/credit', walletController.creditWallet);

router.post('/wallets/:userId/debit', walletController.debitWallet);

router.get('/wallets/:userId', walletController.getWalletDetails);

module.exports = router;