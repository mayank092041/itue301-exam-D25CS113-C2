
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = require('../config/db');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

const seedData = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Create 3 hubs
        const hubs = [
            {
                name: 'Ahmedabad Main Hub',
                city: 'Ahmedabad',
                pincode: '380001',
                isOperational: true
            },
            {
                name: 'Surat Main Hub',
                city: 'Surat',
                pincode: '395003',
                isOperational: true
            },
            {
                name: 'Mumbai Main Hub',
                city: 'Mumbai',
                pincode: '400001',
                isOperational: false
            }
        ];

        // Insert or update hubs
        for (const hubData of hubs) {
            await Hub.findOneAndUpdate(
                {
                    city: hubData.city,
                    pincode: hubData.pincode
                },
                { $set: hubData },
                {
                    upsert: true,
                    returnDocument: 'after',
                    runValidators: true
                }
            );
        }

        console.log('3 Hubs created successfully');


        // Agent account details from environment variables
        const agentEmail = process.env.AGENT_EMAIL;
        const agentPassword = process.env.AGENT_PASSWORD;

        if (!agentEmail || !agentPassword) {
            throw new Error(
                'Please add AGENT_EMAIL and AGENT_PASSWORD in your .env file'
            );
        }

        // Check whether agent already exists
        let agent = await Customer.findOne({
            email: agentEmail
        });

        if (!agent) {
            // Hash agent password
            const hashedPassword = await bcrypt.hash(
                agentPassword,
                10
            );

            // Create agent account
            agent = await Customer.create({
                name: 'SwiftParcel Agent',
                email: agentEmail,
                password: hashedPassword,
                phone: '9999999999',
                role: 'agent'
            });

            console.log('Agent account created successfully');

        } else {
            // Ensure this account has agent role
            agent.role = 'agent';
            await agent.save();

            console.log('Existing account updated to agent role');
        }

        console.log('Database seeding completed');

    } catch (error) {
        console.error('Seeding failed:', error.message);

    } finally {
        await mongoose.disconnect();
        console.log('MongoDB connection closed');
    }
};

seedData();
