import UserRepository from '../repositories/user.repository.js';
import { UserDTO } from '../dto/user.dto.js';
import { generateToken } from '../utils/jwt.js';
import emailService from '../utils/email/email.service.js';
import crypto from 'crypto';

const userRepository = new UserRepository();

export default class SessionsController {
    async register(req, res) {
        try {
            const userData = req.body;
            const newUser = await userRepository.create(userData);

            res.status(201).json({
                status: 'success',
                message: 'Usuario registrado exitosamente',
                payload: newUser
            });
        } catch (error) {
            res.status(400).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            const user = await userRepository.findByEmail(email);
            if (!user) {
                return res.status(401).json({
                    status: 'error',
                    error: 'Credenciales inválidas'
                });
            }

            const isValid = await userRepository.validatePassword(user, password);
            if (!isValid) {
                return res.status(401).json({
                    status: 'error',
                    error: 'Credenciales inválidas'
                });
            }

            const token = generateToken(user);

            res.cookie('jwt', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 24 * 60 * 60 * 1000
            });

            const userDTO = new UserDTO(user);

            res.json({
                status: 'success',
                message: 'Login exitoso',
                token,
                payload: userDTO
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async current(req, res) {
        try {

            const userDTO = new UserDTO(req.user);

            res.json({
                status: 'success',
                payload: userDTO
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async logout(req, res) {
        res.clearCookie('jwt');
        res.json({
            status: 'success',
            message: 'Logout exitoso'
        });
    }

    async requestPasswordReset(req, res) {
        try {
            const { email } = req.body;

            const user = await userRepository.findByEmail(email);
            if (!user) {

                return res.json({
                    status: 'success',
                    message: 'Si el email existe, recibirás instrucciones para restablecer tu contraseña'
                });
            }

            const resetToken = crypto.randomBytes(32).toString('hex');
            const resetExpires = Date.now() + 3600000;

            await userRepository.setPasswordResetToken(email, resetToken, resetExpires);

            await emailService.sendPasswordResetEmail(email, resetToken);

            res.json({
                status: 'success',
                message: 'Email de recuperación enviado'
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: 'Error enviando email de recuperación'
            });
        }
    }

    async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;

            const users = await userRepository.findByPasswordResetToken(token);
            if (!users || users.length === 0) {
                return res.status(400).json({
                    status: 'error',
                    error: 'Token inválido o expirado'
                });
            }

            const user = users[0];

            const isSamePassword = await userRepository.validatePassword(user, newPassword);
            if (isSamePassword) {
                return res.status(400).json({
                    status: 'error',
                    error: 'La nueva contraseña no puede ser igual a la anterior'
                });
            }

            await userRepository.updatePassword(user._id, newPassword);

            res.json({
                status: 'success',
                message: 'Contraseña actualizada exitosamente'
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }
}