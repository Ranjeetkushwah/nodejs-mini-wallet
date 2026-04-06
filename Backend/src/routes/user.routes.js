const express = require('express');
const router = express.Router();
const userController = require('../controller/user.controller');

router.post('/users', userController.createUser);

router.get('/users/:userId', userController.getUser);

router.get('/users', userController.getAllUsers);

module.exports = router;
