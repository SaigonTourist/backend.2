import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT || 8080;
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';
export const PRIVATE_KEY = process.env.JWT_SECRET || 'CoderSecretKey';