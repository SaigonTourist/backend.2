import CartRepository from '../repositories/cart.repository.js';
import TicketRepository from '../repositories/ticket.repository.js';
import emailService from '../utils/email/email.service.js';

const cartRepository = new CartRepository();
const ticketRepository = new TicketRepository();

export default class CartsController {
    async createCart(req, res) {
        try {
            const newCart = await cartRepository.create();

            res.status(201).json({
                status: 'success',
                message: 'Carrito creado exitosamente',
                payload: newCart
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async getCart(req, res) {
        try {
            const { cid } = req.params;
            const cart = await cartRepository.findById(cid);

            if (!cart) {
                return res.status(404).json({
                    status: 'error',
                    error: 'Carrito no encontrado'
                });
            }

            res.json({
                status: 'success',
                payload: cart
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async addProductToCart(req, res) {
        try {
            const { cid, pid } = req.params;
            const { quantity = 1 } = req.body;

            if (req.user.cart.toString() !== cid && req.user.role !== 'admin') {
                return res.status(403).json({
                    status: 'error',
                    error: 'Solo puedes agregar productos a tu propio carrito'
                });
            }

            const updatedCart = await cartRepository.addProduct(cid, pid, quantity);

            res.json({
                status: 'success',
                message: 'Producto agregado al carrito',
                payload: updatedCart
            });
        } catch (error) {
            res.status(400).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async removeProductFromCart(req, res) {
        try {
            const { cid, pid } = req.params;

            if (req.user.cart.toString() !== cid && req.user.role !== 'admin') {
                return res.status(403).json({
                    status: 'error',
                    error: 'Solo puedes modificar tu propio carrito'
                });
            }

            const updatedCart = await cartRepository.removeProduct(cid, pid);

            res.json({
                status: 'success',
                message: 'Producto eliminado del carrito',
                payload: updatedCart
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async updateCart(req, res) {
        try {
            const { cid } = req.params;
            const { products } = req.body;

            if (req.user.cart.toString() !== cid && req.user.role !== 'admin') {
                return res.status(403).json({
                    status: 'error',
                    error: 'Solo puedes modificar tu propio carrito'
                });
            }

            const updatedCart = await cartRepository.updateCart(cid, products);

            res.json({
                status: 'success',
                message: 'Carrito actualizado',
                payload: updatedCart
            });
        } catch (error) {
            res.status(400).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async clearCart(req, res) {
        try {
            const { cid } = req.params;

            if (req.user.cart.toString() !== cid && req.user.role !== 'admin') {
                return res.status(403).json({
                    status: 'error',
                    error: 'Solo puedes limpiar tu propio carrito'
                });
            }

            const clearedCart = await cartRepository.clearCart(cid);

            res.json({
                status: 'success',
                message: 'Carrito vaciado',
                payload: clearedCart
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async purchaseCart(req, res) {
        try {
            const { cid } = req.params;

            if (req.user.cart.toString() !== cid) {
                return res.status(403).json({
                    status: 'error',
                    error: 'Solo puedes realizar compras desde tu propio carrito'
                });
            }

            const { ticket, productsNotPurchased } = await ticketRepository.createPurchase(
                cid,
                req.user.email
            );

            try {
                await emailService.sendPurchaseConfirmation(req.user.email, ticket);
            } catch (emailError) {
                console.error('Error enviando email de confirmación:', emailError);

            }

            const response = {
                status: 'success',
                message: 'Compra procesada exitosamente',
                payload: {
                    ticket: {
                        id: ticket._id,
                        code: ticket.code,
                        amount: ticket.amount,
                        purchaser: ticket.purchaser,
                        purchase_datetime: ticket.purchase_datetime
                    }
                }
            };

            if (productsNotPurchased.length > 0) {
                response.payload.productsNotPurchased = productsNotPurchased;
                response.message = 'Compra procesada parcialmente. Algunos productos no tenían stock suficiente.';
            }

            res.json(response);
        } catch (error) {
            res.status(400).json({
                status: 'error',
                error: error.message
            });
        }
    }
}