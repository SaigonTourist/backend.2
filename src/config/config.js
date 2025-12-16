import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT || 8080;
export const NODE_ENV = process.env.NODE_ENV || 'development';

export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce';

export const PRIVATE_KEY = process.env.JWT_SECRET || 'CoderSecretKey';
export const JWT_SECRET = process.env.JWT_SECRET || 'CoderSecretKey';
export const COOKIE_SECRET = process.env.COOKIE_SECRET || 'CoderCookieSecret';

export const EMAIL_SERVICE = process.env.EMAIL_SERVICE || 'gmail';
export const EMAIL_USER = process.env.EMAIL_USER;
export const EMAIL_PASS = process.env.EMAIL_PASS;

export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ecommerce.com';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123456';