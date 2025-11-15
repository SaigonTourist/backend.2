#!/bin/bash

echo "Creando estructura de archivos..."

# Crear directorios
mkdir -p src/config
mkdir -p src/models
mkdir -p src/routes
mkdir -p src/utils
mkdir -p src/middlewares
mkdir -p src/controllers

# Crear archivo bcrypt.js
cat > src/utils/bcrypt.js << 'EOF'
import bcrypt from 'bcrypt';

export const createHash = (password) => {
    return bcrypt.hashSync(password, bcrypt.genSaltSync(10));
};

export const isValidPassword = (user, password) => {
    return bcrypt.compareSync(password, user.password);
};
EOF

# Crear archivo jwt.js
cat > src/utils/jwt.js << 'EOF'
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
EOF

echo "✅ Archivos creados exitosamente"
ls -la src/utils/
