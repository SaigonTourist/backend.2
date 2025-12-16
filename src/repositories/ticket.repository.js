import TicketDAO from '../dao/mongo/ticket.dao.js';
import CartRepository from './cart.repository.js';
import ProductRepository from './product.repository.js';

export default class TicketRepository {
    constructor() {
        this.ticketDAO = new TicketDAO();
        this.cartRepository = new CartRepository();
        this.productRepository = new ProductRepository();
    }

    async createPurchase(cartId, purchaserEmail) {
        try {

            const cart = await this.cartRepository.findById(cartId);
            if (!cart || cart.products.length === 0) {
                throw new Error('Carrito vacío o no encontrado');
            }

            let totalAmount = 0;
            const productsToPurchase = [];
            const productsNotPurchased = [];

            for (const item of cart.products) {
                const product = item.product;
                const requestedQuantity = item.quantity;

                try {

                    await this.productRepository.updateStock(product._id, requestedQuantity);

                    productsToPurchase.push({
                        product: product._id,
                        quantity: requestedQuantity,
                        price: product.price
                    });

                    totalAmount += product.price * requestedQuantity;
                } catch (error) {

                    productsNotPurchased.push({
                        product: product._id,
                        quantity: requestedQuantity,
                        reason: error.message
                    });
                }
            }

            if (productsToPurchase.length === 0) {
                throw new Error('No se pudo procesar ningún producto del carrito por falta de stock');
            }

            const ticketData = {
                amount: totalAmount,
                purchaser: purchaserEmail,
                products: productsToPurchase
            };

            const ticket = await this.ticketDAO.create(ticketData);

            if (productsNotPurchased.length > 0) {
                const remainingProducts = productsNotPurchased.map(item => ({
                    product: item.product,
                    quantity: item.quantity
                }));
                await this.cartRepository.updateCart(cartId, remainingProducts);
            } else {

                await this.cartRepository.clearCart(cartId);
            }

            return {
                ticket,
                productsNotPurchased
            };
        } catch (error) {
            throw error;
        }
    }

    async findById(id) {
        try {
            return await this.ticketDAO.findById(id);
        } catch (error) {
            throw error;
        }
    }

    async findByPurchaser(email) {
        try {
            return await this.ticketDAO.findByPurchaser(email);
        } catch (error) {
            throw error;
        }
    }
}