import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import cors from 'cors';
import morgan from 'morgan';
import initializePassport from './config/passport.config.js';
import sessionsRouter from './routes/sessions.router.js';
import productsRouter from './routes/products.router.js';
import cartsRouter from './routes/carts.router.js';
import { PORT, MONGODB_URI } from './config/config.js';

const app = express();

// Middlewares
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Inicializar Passport
initializePassport();
app.use(passport.initialize());

// Rutas
app.use('/api/sessions', sessionsRouter);
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        status: 'success', 
        message: 'E-commerce Backend - Entrega Final Coderhouse',
        version: '2.0.0',
        endpoints: {
            sessions: {
                register: 'POST /api/sessions/register',
                login: 'POST /api/sessions/login',
                current: 'GET /api/sessions/current',
                logout: 'POST /api/sessions/logout'
            },
            products: {
                list: 'GET /api/products',
                detail: 'GET /api/products/:pid',
                create: 'POST /api/products (admin)',
                update: 'PUT /api/products/:pid (admin)',
                delete: 'DELETE /api/products/:pid (admin)'
            },
            carts: {
                view: 'GET /api/carts/:cid',
                addProduct: 'POST /api/carts/:cid/product/:pid (user)',
                removeProduct: 'DELETE /api/carts/:cid/product/:pid (user)',
                clear: 'DELETE /api/carts/:cid (user)',
                purchase: 'POST /api/carts/:cid/purchase (user)'
            }
        }
    });
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({ 
        status: 'error', 
        error: 'Endpoint no encontrado' 
    });
});

// Manejo de errores generales
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        status: 'error', 
        error: 'Error interno del servidor' 
    });
});

// Conexión a MongoDB
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Conectado a MongoDB exitosamente');
        console.log('📦 Base de datos:', MONGODB_URI.split('/').pop());
        app.listen(PORT, () => {
            console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
            console.log(`📝 Entorno: ${process.env.NODE_ENV || 'development'}`);
            console.log('🚀 Entrega Final - Backend Coderhouse');
        });
    })
    .catch(error => {
        console.error('❌ Error conectando a MongoDB:', error);
        process.exit(1);
    });

export default app;
