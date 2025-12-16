import userModel from '../../models/user.model.js';

export default class UserDAO {
    async create(userData) {
        try {
            return await userModel.create(userData);
        } catch (error) {
            throw new Error(`Error creating user: ${error.message}`);
        }
    }

    async findById(id) {
        try {
            return await userModel.findById(id);
        } catch (error) {
            throw new Error(`Error finding user by id: ${error.message}`);
        }
    }

    async findByEmail(email) {
        try {
            return await userModel.findOne({ email });
        } catch (error) {
            throw new Error(`Error finding user by email: ${error.message}`);
        }
    }

    async updateById(id, userData) {
        try {
            return await userModel.findByIdAndUpdate(id, userData, { new: true });
        } catch (error) {
            throw new Error(`Error updating user: ${error.message}`);
        }
    }

    async deleteById(id) {
        try {
            return await userModel.findByIdAndDelete(id);
        } catch (error) {
            throw new Error(`Error deleting user: ${error.message}`);
        }
    }

    async findAll(filter = {}) {
        try {
            return await userModel.find(filter);
        } catch (error) {
            throw new Error(`Error finding users: ${error.message}`);
        }
    }
}