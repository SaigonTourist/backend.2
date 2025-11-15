import { Router } from 'express';
import passport from 'passport';
import { generateToken } from '../utils/jwt.js';
import cartsModel from '../models/carts.model.js';

const router = Router();

router.post('/register', async (req, res, next) => {
    passport.authenticate('register', async (err, user, info) => {
        if (err) {
            return res.status(500).json({ status: 'error', error: err.message });
        }
        
        if (!user) {
            return res.status(400).json({ status: 'error', error: info.message });
        }

        try {
            const newCart = await cartsModel.create({ products: [] });
            
            user.cart = newCart._id;
            await user.save();

            res.status(201).json({
                status: 'success',
                message: 'Usuario registrado exitosamente',
                payload: {
                    id: user._id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    age: user.age,
                    role: user.role,
                    cart: user.cart
                }
            });
        } catch (error) {
            res.status(500).json({ status: 'error', error: error.message });
        }
    })(req, res, next);
});

router.post('/login', async (req, res, next) => {
    passport.authenticate('login', async (err, user, info) => {
        if (err) {
            return res.status(500).json({ status: 'error', error: err.message });
        }
        
        if (!user) {
            return res.status(401).json({ status: 'error', error: info.message });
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
                    role: user.role
                }
            });
        } catch (error) {
            res.status(500).json({ status: 'error', error: error.message });
        }
    })(req, res, next);
});

router.get('/current', 
    passport.authenticate('current', { session: false }),
    (req, res) => {
        res.json({
            status: 'success',
            payload: {
                id: req.user._id,
                first_name: req.user.first_name,
                last_name: req.user.last_name,
                email: req.user.email,
                age: req.user.age,
                role: req.user.role,
                cart: req.user.cart
            }
        });
    }
);

router.post('/logout', (req, res) => {
    res.clearCookie('jwt');
    res.json({ status: 'success', message: 'Logout exitoso' });
});

export default router;