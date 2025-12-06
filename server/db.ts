import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) {
  console.warn("MONGODB_URI is not set, defaulting to local instance");
}

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/travelguardpro';
    await mongoose.connect(uri);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};