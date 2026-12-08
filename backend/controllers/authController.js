
const Customer = require('../models/Customer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER CUSTOMER
const register = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        // Check if customer already exists
        const existingCustomer = await Customer.findOne({ email });

        if (existingCustomer) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create customer
        const customer = await Customer.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: 'customer'
        });

        res.status(201).json({
            message: 'Registration successful',
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                role: customer.role
            }
        });

    } catch (error) {
        next(error);
    }
};


// LOGIN CUSTOMER
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const customer = await Customer.findOne({ email })
            .select('+password');

        if (!customer) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            customer.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: customer._id,
                role: customer.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1h'
            }
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                role: customer.role
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { register, login };
