const express = require('express');
const router = express.Router();
const UsersController = require('../controllers/user-controller');
 
router.post('/register', UsersController.register);
router.post('/login', UsersController.login);
router.get('/github/callback',UsersController.exchangeGithubToken);

module.exports = router;
