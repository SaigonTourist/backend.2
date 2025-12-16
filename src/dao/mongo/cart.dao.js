import cartsModel from '../../models/carts.model.js';

export default class CartDAO {
    async create(cartData = { products: [] }) {
        try {
            return await cartsModel.create(cartData);
        } catch (error) {
            throw new Error(`Error creating cart: ${error.message}`);
        }
    }

    async findById(id) {
        try {
            return await cartsModel.findById(id).populate('products.product');
        } catch (error) {
            throw new Error(`Error finding cart by id: ${error.message}`);
        }
    }

    async updateById(id, cartData) {
        try {
            return await cartsModel.findByIdAndUpdate(id, cartData, { new: true });
        } catch (error) {
            throw new Error(`Error updating cart: ${error.message}`);
        }
    }

    async deleteById(id) {
        try {
            return await cartsModel.findByIdAndDelete(id);
        } catch (error) {
            throw new Error(`Error deleting cart: ${error.message}`);
        }
    }

    async addProduct(cartId, productId, quantity = 1) {
        try {
            const cart = await this.findById(cartId);
            if (!cart) throw new Error('Cart not found');

            const productIndex = cart.products.findIndex(
                p => p.product._id.toString() === productId
            );

            if (productIndex > -1) {
                cart.products[productIndex].quantity += quantity;
            } else {
                cart.products.push({ product: productId, quantity });
            }

            return await cart.save();
        } catch (error) {
            throw new Error(`Error adding product to cart: ${error.message}`);
        }
    }

    async removeProduct(cartId, productId) {
        try {
            return await cartsModel.findByIdAndUpdate(
                cartId,
                { $pull: { products: { product: productId } } },
                { new: true }
            );
        } catch (error) {
            throw new Error(`Error removing product from cart: ${error.message}`);
        }
    }

    async clearCart(cartId) {
        try {
            return await cartsModel.findByIdAndUpdate(
                cartId,
                { products: [] },
                { new: true }
            );
        } catch (error) {
            throw new Error(`Error clearing cart: ${error.message}`);
        }
    }
}