import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            throw new Error('MONGODB_URI environment variable is missing in .env');
        }
        mongoose.connection.on('connected', () => console.log('MongoDB connected'));
        await mongoose.connect(mongoUri);
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
    }
};

export default connectDB;