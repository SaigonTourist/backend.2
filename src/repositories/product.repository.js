import ProductDAO from '../dao/mongo/product.dao.js';

export default class ProductRepository {
    constructor() {
        this.productDAO = new ProductDAO();
    }

    async create(productData) {
        try {

            if (!productData.title || !productData.code || !productData.price) {
                throw new Error('Faltan campos requeridos');
            }

            const existingProduct = await this.productDAO.findByCode(productData.code);
            if (existingProduct) {
                throw new Error('El código del producto ya existe');
            }

            return await this.productDAO.create(productData);
        } catch (error) {
            throw error;
        }
    }

    async findById(id) {
        try {
            return await this.productDAO.findById(id);
        } catch (error) {
            throw error;
        }
    }

    async findAll(filter = {}, options = {}) {
        try {
            return await this.productDAO.findAll(filter, options);
        } catch (error) {
            throw error;
        }
    }

    async updateById(id, productData) {
        try {

            if (productData.code) {
                const existingProduct = await this.productDAO.findByCode(productData.code);
                if (existingProduct && existingProduct._id.toString() !== id) {
                    throw new Error('El código del producto ya existe');
                }
            }

            return await this.productDAO.updateById(id, productData);
        } catch (error) {
            throw error;
        }
    }

    async deleteById(id) {
        try {
            return await this.productDAO.deleteById(id);
        } catch (error) {
            throw error;
        }
    }

    async updateStock(id, quantity) {
        try {
            const product = await this.findById(id);
            if (!product) {
                throw new Error('Producto no encontrado');
            }

            if (product.stock < quantity) {
                throw new Error('Stock insuficiente');
            }

            return await this.productDAO.updateStock(id, quantity);
        } catch (error) {
            throw error;
        }
    }
}