const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const querystring = require('querystring');

// Set loggedInUser variable
let loggedInUser = null;
class UsersController {

    static async register(req, res) {
        try {
            const { name, email, password } = req.body;
            if (!name || !email || !password) {
                return res.status(400).json({ message: 'All fields are required' });
            }
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(409).json({ message: 'Email already registered' });
            }
            const hashedPassword = await bcrypt.hash(password, 10);
            const user = await User.create({ name, email, password: hashedPassword });
            res.status(201).json({ message: 'User registered successfully' });
        } catch (err) {
            res.status(500).json({ message: 'Server error', error: err.message });
        }
    };

    static async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ message: 'Email and password required' });
            }
            const user = await User.findOne({ email });
            if (!user) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            const token = jwt.sign({ userId: user._id, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1d' });
            loggedInUser = { userId: user._id, name: user.name };
            res.json({ token, user: loggedInUser });
        } catch (err) {
            res.status(500).json({ message: 'Server error', error: err.message });
        }
    };

    static async exchangeGithubToken(req, res) {
        const code = req.query.code;        
        try {
            const tokenRes = await axios.post(
                'https://github.com/login/oauth/access_token',
                querystring.stringify({
                    client_id: process.env.GITHUB_CLIENT_ID,
                    client_secret: process.env.GITHUB_CLIENT_SECRET,
                    code,
                    redirect_uri: process.env.GITHUB_REDIRECT_URI,
                }),
                {
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                }
            );
            const access_token = tokenRes.data.access_token;
            // Fetch GitHub user data
            const userRes = await axios.get('https://api.github.com/user', {
                headers: { Authorization: `Bearer ${access_token}` },
            });
            const githubUser = userRes.data;            
            res.json({
                success: true,
                githubUser,
                access_token,
            });
        } catch (err) {
            console.error('GitHub OAuth Error:>>>>>>>' );
            return res.status(500).send('OAuth failed');
        }
    };

}
module.exports = UsersController;
