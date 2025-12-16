import { Router } from 'express';
import cartsModel from '../models/carts.model.js';
import productsModel from '../models/products.model.js';
import ticketModel from '../models/ticket.model.js';
import { isAuthenticated, isUser } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/:cid', isAuthenticated, async (req, res) => {
    try {
        const { cid } = req.params;

        if (req.user.cart.toString() !== cid && req.user.role !== 'admin') {
            return res.status(403).json({
                status: 'error',
                error: 'No tienes permiso para ver este carrito'
            });
        }

        const cart = await cartsModel.findById(cid).populate('products.product');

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
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.post('/:cid/product/:pid', isAuthenticated, isUser, async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const { quantity = 1 } = req.body;

        if (req.user.cart.toString() !== cid) {
            return res.status(403).json({
                status: 'error',
                error: 'Solo puedes agregar productos a tu propio carrito'
            });
        }

        const product = await productsModel.findById(pid);
        if (!product) {
            return res.status(404).json({
                status: 'error',
                error: 'Producto no encontrado'
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                status: 'error',
                error: 'Stock insuficiente'
            });
        }

        const cart = await cartsModel.findById(cid);

        const productIndex = cart.products.findIndex(
            item => item.product.toString() === pid
        );

        if (productIndex > -1) {

            cart.products[productIndex].quantity += quantity;
        } else {

            cart.products.push({ product: pid, quantity });
        }

        await cart.save();

        res.json({
            status: 'success',
            message: 'Producto agregado al carrito',
            payload: cart
        });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.delete('/:cid/product/:pid', isAuthenticated, isUser, async (req, res) => {
    try {
        const { cid, pid } = req.params;

        if (req.user.cart.toString() !== cid) {
            return res.status(403).json({
                status: 'error',
                error: 'Solo puedes modificar tu propio carrito'
            });
        }

        const cart = await cartsModel.findByIdAndUpdate(
            cid,
            { $pull: { products: { product: pid } } },
            { new: true }
        );

        res.json({
            status: 'success',
            message: 'Producto eliminado del carrito',
            payload: cart
        });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.delete('/:cid', isAuthenticated, isUser, async (req, res) => {
    try {
        const { cid } = req.params;

        if (req.user.cart.toString() !== cid) {
            return res.status(403).json({
                status: 'error',
                error: 'Solo puedes vaciar tu propio carrito'
            });
        }

        const cart = await cartsModel.findByIdAndUpdate(
            cid,
            { products: [] },
            { new: true }
        );

        res.json({
            status: 'success',
            message: 'Carrito vaciado',
            payload: cart
        });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.post('/:cid/purchase', isAuthenticated, isUser, async (req, res) => {
    try {
        const { cid } = req.params;

        if (req.user.cart.toString() !== cid) {
            return res.status(403).json({
                status: 'error',
                error: 'Solo puedes comprar desde tu propio carrito'
            });
        }

        const cart = await cartsModel.findById(cid).populate('products.product');

        if (!cart || cart.products.length === 0) {
            return res.status(400).json({
                status: 'error',
                error: 'El carrito está vacío'
            });
        }

        let totalAmount = 0;
        const productsPurchased = [];
        const productsNotPurchased = [];

        for (const item of cart.products) {
            const product = item.product;
            const requestedQuantity = item.quantity;

            if (product.stock >= requestedQuantity) {

                totalAmount += product.price * requestedQuantity;
                productsPurchased.push({
                    product: product._id,
                    quantity: requestedQuantity,
                    price: product.price
                });

                product.stock -= requestedQuantity;
                await product.save();
            } else {

                productsNotPurchased.push({
                    product: product._id,
                    quantity: requestedQuantity,
                    reason: 'Stock insuficiente'
                });
            }
        }

        if (productsPurchased.length === 0) {
            return res.status(400).json({
                status: 'error',
                error: 'No se pudo procesar ningún producto por falta de stock'
            });
        }

        const ticket = await ticketModel.create({
            amount: totalAmount,
            purchaser: req.user.email,
            products: productsPurchased
        });

        if (productsNotPurchased.length > 0) {

            cart.products = productsNotPurchased.map(item => ({
                product: item.product,
                quantity: item.quantity
            }));
        } else {

            cart.products = [];
        }
        await cart.save();

        const response = {
            status: 'success',
            message: productsPurchased.length === cart.products.length
                ? 'Compra realizada exitosamente'
                : 'Compra parcialmente completada',
            payload: {
                ticket: {
                    id: ticket._id,
                    code: ticket.code,
                    amount: ticket.amount,
                    purchaser: ticket.purchaser,
                    purchase_datetime: ticket.purchase_datetime,
                    products: productsPurchased
                }
            }
        };

        if (productsNotPurchased.length > 0) {
            response.payload.productsNotPurchased = productsNotPurchased;
        }

        res.json(response);
    } catch (error) {
        console.error('Error en compra:', error);
        res.status(500).json({ status: 'error', error: error.message });
    }
});

export default router;
