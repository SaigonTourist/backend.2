import ProductRepository from '../repositories/product.repository.js';

const productRepository = new ProductRepository();

export default class ProductsController {
    async getProducts(req, res) {
        try {
            const { limit = 10, page = 1, sort, query } = req.query;

            const filter = query ? { category: query } : {};
            const options = {
                limit: parseInt(limit),
                page: parseInt(page),
                sort: sort ? { price: sort === 'asc' ? 1 : -1 } : {}
            };

            const products = await productRepository.findAll(filter, options);

            res.json({
                status: 'success',
                payload: products
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async getProductById(req, res) {
        try {
            const { pid } = req.params;
            const product = await productRepository.findById(pid);

            if (!product) {
                return res.status(404).json({
                    status: 'error',
                    error: 'Producto no encontrado'
                });
            }

            res.json({
                status: 'success',
                payload: product
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async createProduct(req, res) {
        try {
            const productData = req.body;
            const newProduct = await productRepository.create(productData);

            res.status(201).json({
                status: 'success',
                message: 'Producto creado exitosamente',
                payload: newProduct
            });
        } catch (error) {
            res.status(400).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async updateProduct(req, res) {
        try {
            const { pid } = req.params;
            const productData = req.body;

            const updatedProduct = await productRepository.updateById(pid, productData);

            if (!updatedProduct) {
                return res.status(404).json({
                    status: 'error',
                    error: 'Producto no encontrado'
                });
            }

            res.json({
                status: 'success',
                message: 'Producto actualizado exitosamente',
                payload: updatedProduct
            });
        } catch (error) {
            res.status(400).json({
                status: 'error',
                error: error.message
            });
        }
    }

    async deleteProduct(req, res) {
        try {
            const { pid } = req.params;

            const deletedProduct = await productRepository.deleteById(pid);

            if (!deletedProduct) {
                return res.status(404).json({
                    status: 'error',
                    error: 'Producto no encontrado'
                });
            }

            res.json({
                status: 'success',
                message: 'Producto eliminado exitosamente'
            });
        } catch (error) {
            res.status(500).json({
                status: 'error',
                error: error.message
            });
        }
    }
}