import CartDAO from '../dao/mongo/cart.dao.js';
import ProductRepository from './product.repository.js';

export default class CartRepository {
    constructor() {
        this.cartDAO = new CartDAO();
        this.productRepository = new ProductRepository();
    }

    async create() {
        try {
            return await this.cartDAO.create();
        } catch (error) {
            throw error;
        }
    }

    async findById(id) {
        try {
            return await this.cartDAO.findById(id);
        } catch (error) {
            throw error;
        }
    }

    async addProduct(cartId, productId, quantity = 1) {
        try {

            const product = await this.productRepository.findById(productId);
            if (!product) {
                throw new Error('Producto no encontrado');
            }

            if (product.stock < quantity) {
                throw new Error('Stock insuficiente');
            }

            return await this.cartDAO.addProduct(cartId, productId, quantity);
        } catch (error) {
            throw error;
        }
    }

    async removeProduct(cartId, productId) {
        try {
            return await this.cartDAO.removeProduct(cartId, productId);
        } catch (error) {
            throw error;
        }
    }

    async clearCart(cartId) {
        try {
            return await this.cartDAO.clearCart(cartId);
        } catch (error) {
            throw error;
        }
    }

    async updateCart(cartId, products) {
        try {
            return await this.cartDAO.updateById(cartId, { products });
        } catch (error) {
            throw error;
        }
    }
}