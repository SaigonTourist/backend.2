import { Router } from 'express';
import productsModel from '../models/products.model.js';
import { isAuthenticated, isAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const { limit = 10, page = 1, sort, query } = req.query;

        const filter = query ? { category: query } : {};
        const products = await productsModel.find(filter)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort(sort ? { price: sort === 'asc' ? 1 : -1 } : {});

        const count = await productsModel.countDocuments(filter);

        res.json({
            status: 'success',
            payload: products,
            totalPages: Math.ceil(count / limit),
            currentPage: page
        });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.get('/:pid', async (req, res) => {
    try {
        const product = await productsModel.findById(req.params.pid);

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
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.post('/', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const { title, description, code, price, stock, category, thumbnails } = req.body;

        if (!title || !description || !code || !price || !stock || !category) {
            return res.status(400).json({
                status: 'error',
                error: 'Todos los campos son requeridos excepto thumbnails'
            });
        }

        const existingProduct = await productsModel.findOne({ code });
        if (existingProduct) {
            return res.status(400).json({
                status: 'error',
                error: 'El código del producto ya existe'
            });
        }

        const newProduct = await productsModel.create({
            title,
            description,
            code,
            price,
            stock,
            category,
            thumbnails: thumbnails || [],
            status: true
        });

        res.status(201).json({
            status: 'success',
            message: 'Producto creado exitosamente',
            payload: newProduct
        });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.put('/:pid', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const { pid } = req.params;
        const updateData = req.body;

        delete updateData._id;

        const updatedProduct = await productsModel.findByIdAndUpdate(
            pid,
            updateData,
            { new: true }
        );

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
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.delete('/:pid', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const { pid } = req.params;

        const deletedProduct = await productsModel.findByIdAndDelete(pid);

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
        res.status(500).json({ status: 'error', error: error.message });
    }
});

export default router;
