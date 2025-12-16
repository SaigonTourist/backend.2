import UserDAO from '../dao/mongo/user.dao.js';
import { UserDTO, CreateUserDTO } from '../dto/user.dto.js';
import { createHash, isValidPassword } from '../utils/bcrypt.js';
import CartRepository from './cart.repository.js';

export default class UserRepository {
    constructor() {
        this.userDAO = new UserDAO();
        this.cartRepository = new CartRepository();
    }

    async create(userData) {
        try {
            const createUserDTO = new CreateUserDTO(userData);
            createUserDTO.validate();

            const existingUser = await this.userDAO.findByEmail(createUserDTO.email);
            if (existingUser) {
                throw new Error('El usuario ya existe');
            }

            createUserDTO.password = createHash(createUserDTO.password);

            const cart = await this.cartRepository.create();
            createUserDTO.cart = cart._id;

            const user = await this.userDAO.create(createUserDTO);
            return new UserDTO(user);
        } catch (error) {
            throw error;
        }
    }

    async findById(id) {
        try {
            const user = await this.userDAO.findById(id);
            if (!user) return null;
            return new UserDTO(user);
        } catch (error) {
            throw error;
        }
    }

    async findByEmail(email) {
        try {
            const user = await this.userDAO.findByEmail(email);
            if (!user) return null;
            return user;
        } catch (error) {
            throw error;
        }
    }

    async validatePassword(user, password) {
        return isValidPassword(user, password);
    }

    async updatePassword(userId, newPassword) {
        try {
            const hashedPassword = createHash(newPassword);
            const updatedUser = await this.userDAO.updateById(userId, {
                password: hashedPassword,
                passwordResetToken: null,
                passwordResetExpires: null
            });
            return new UserDTO(updatedUser);
        } catch (error) {
            throw error;
        }
    }

    async setPasswordResetToken(email, token, expires) {
        try {
            const user = await this.userDAO.findByEmail(email);
            if (!user) return null;

            return await this.userDAO.updateById(user._id, {
                passwordResetToken: token,
                passwordResetExpires: expires
            });
        } catch (error) {
            throw error;
        }
    }

    async findByPasswordResetToken(token) {
        try {
            return await this.userDAO.findAll({
                passwordResetToken: token,
                passwordResetExpires: { $gt: Date.now() }
            });
        } catch (error) {
            throw error;
        }
    }
}