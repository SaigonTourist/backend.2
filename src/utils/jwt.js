import jwt from 'jsonwebtoken';
import { PRIVATE_KEY } from '../config/config.js';

export const generateToken = (user) => {
    const token = jwt.sign(
        {
            id: user._id,
            email: user.email,
            role: user.role
        },
        PRIVATE_KEY,
        {
            expiresIn: '24h'
        }
    );
    return token;
};

export const authToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
        return res.status(401).json({ status: 'error', error: 'No autenticado' });
    }

    const token = authHeader.split(' ')[1];
    
    jwt.verify(token, PRIVATE_KEY, (error, credentials) => {
        if (error) {
            return res.status(403).json({ status: 'error', error: 'No autorizado' });
        }
        req.user = credentials;
        next();
    });
};
