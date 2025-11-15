import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import cors from 'cors';
import morgan from 'morgan';
import initializePassport from './config/passport.config.js';
import sessionsRouter from './routes/sessions.router.js';
import { PORT, MONGODB_URI } from './config/config.js';

const app = express();

app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

initializePassport();
app.use(passport.initialize());

app.use('/api/sessions', sessionsRouter);

app.get('/', (req, res) => {
    res.json({ 
        status: 'success', 
        message: 'Servidor de E-commerce funcionando correctamente',
        endpoints: {
            register: 'POST /api/sessions/register',
            login: 'POST /api/sessions/login',
            current: 'GET /api/sessions/current',
            logout: 'POST /api/sessions/logout'
        }
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        status: 'error', 
        error: 'Algo salió mal!' 
    });
});

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Conectado a MongoDB exitosamente');
        app.listen(PORT, () => {
            console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
            console.log(`📝 Entorno: ${process.env.NODE_ENV || 'development'}`);
        });
    })
    .catch(error => {
        console.error('❌ Error conectando a MongoDB:', error);
        process.exit(1);
    });

export default app;