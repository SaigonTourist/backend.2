import { Router } from 'express';
import passport from 'passport';
import { generateToken } from '../utils/jwt.js';
import cartsModel from '../models/carts.model.js';
import userModel from '../models/user.model.js';
import { createHash } from '../utils/bcrypt.js';

const router = Router();

router.post('/register', async (req, res) => {
    try {
        const { first_name, last_name, email, age, password, role } = req.body;

        if (!first_name || !last_name || !email || !age || !password) {
            return res.status(400).json({
                status: 'error',
                error: 'Todos los campos son requeridos'
            });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                status: 'error',
                error: 'El usuario ya existe'
            });
        }

        const newCart = await cartsModel.create({ products: [] });

        const newUser = await userModel.create({
            first_name,
            last_name,
            email,
            age: parseInt(age),
            password: createHash(password),
            role: role || 'user',
            cart: newCart._id
        });

        console.log('Usuario creado exitosamente:', newUser._id);

        res.status(201).json({
            status: 'success',
            message: 'Usuario registrado exitosamente',
            payload: {
                id: newUser._id,
                first_name: newUser.first_name,
                last_name: newUser.last_name,
                email: newUser.email,
                age: newUser.age,
                role: newUser.role,
                cart: newUser.cart
            }
        });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({
            status: 'error',
            error: error.message
        });
    }
});

router.post('/login', async (req, res, next) => {
    passport.authenticate('login', async (err, user, info) => {
        if (err) {
            console.error('Error en authenticate:', err);
            return res.status(500).json({ status: 'error', error: err.message });
        }

        if (!user) {
            console.log('Usuario no autenticado:', info);
            return res.status(401).json({
                status: 'error',
                error: info?.message || 'Credenciales inválidas'
            });
        }

        try {
            const token = generateToken(user);

            res.cookie('jwt', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 24 * 60 * 60 * 1000
            });

            res.json({
                status: 'success',
                message: 'Login exitoso',
                token,
                payload: {
                    id: user._id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    role: user.role,
                    cart: user.cart
                }
            });
        } catch (error) {
            console.error('Error generando token:', error);
            res.status(500).json({ status: 'error', error: error.message });
        }
    })(req, res, next);
});

router.get('/current',
    passport.authenticate('current', { session: false }),
    (req, res) => {
        if (!req.user) {
            return res.status(401).json({
                status: 'error',
                error: 'No autorizado'
            });
        }

        const userDTO = {
            id: req.user._id,
            first_name: req.user.first_name,
            last_name: req.user.last_name,
            email: req.user.email,
            age: req.user.age,
            role: req.user.role,
            cart: req.user.cart,
            full_name: `${req.user.first_name} ${req.user.last_name}`
        };

        res.json({
            status: 'success',
            payload: userDTO
        });
    }
);

router.post('/logout', (req, res) => {
    res.clearCookie('jwt');
    res.json({ status: 'success', message: 'Logout exitoso' });
});

router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                status: 'error',
                error: 'Email es requerido'
            });
        }

        res.json({
            status: 'success',
            message: 'Si el email existe, recibirás instrucciones para restablecer tu contraseña'
        });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.post('/reset-password', async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                status: 'error',
                error: 'Token y nueva contraseña son requeridos'
            });
        }

        res.json({
            status: 'success',
            message: 'Contraseña actualizada (funcionalidad en desarrollo)'
        });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

export default router;
