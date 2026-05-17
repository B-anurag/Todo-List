const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
	try {
		const { name, email, password } = req.body;

		if (!name || !email || !password) {
			return res.status(400).json({
				message: 'Name, email, and password are required'
			});
		}

		const normalizedEmail = email.trim().toLowerCase();
		const existingUser = await userModel.findOne({ email: normalizedEmail });

		if (existingUser) {
			return res.status(409).json({ message: 'Email already exists' });
		}

		const hashedPassword = await bcrypt.hash(password, 10);

		const user = await userModel.create({
			name: name.trim(),
			email: normalizedEmail,
			Password: hashedPassword
		});

		const token = jwt.sign(
			{ id: user._id, email: user.email },
			process.env.JWT_SECRET || 'development_secret_change_me',
			{ expiresIn: '7d' }
		);

		return res.status(201).json({
			message: 'User registered successfully',
			token,
			user: {
				id: user._id,
				name: user.name,
				email: user.email
			}
		});
	} catch (error) {
		if (error && error.code === 11000) {
			return res.status(409).json({ message: 'Email already exists' });
		}

		return res.status(500).json({ message: 'Internal server error' });
	}
};

const loginUser = async (req, res) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({
				message: 'Email and password are required'
			});
		}

		const normalizedEmail = email.trim().toLowerCase();
		const user = await userModel.findOne({ email: normalizedEmail });

		if (!user) {
			return res.status(401).json({ message: 'Invalid email or password' });
		}

		const isPasswordValid = await bcrypt.compare(password, user.Password);

		if (!isPasswordValid) {
			return res.status(401).json({ message: 'Invalid email or password' });
		}

		const token = jwt.sign(
			{ id: user._id, email: user.email },
			process.env.JWT_SECRET || 'development_secret_change_me',
			{ expiresIn: '7d' }
		);

		return res.status(200).json({
			message: 'Login successful',
			token,
			user: {
				id: user._id,
				name: user.name,
				email: user.email
			}
		});
	} catch (error) {
		return res.status(500).json({ message: 'Internal server error' });
	}
};

const getCurrentUser = async (req, res) => {
	try {
		const user = await userModel.findById(req.user.id).select('name email createdAt updatedAt');

		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}

		return res.status(200).json({ user });
	} catch (error) {
		return res.status(500).json({ message: 'Internal server error' });
	}
};

module.exports = {
	registerUser,
	loginUser,
	getCurrentUser
};