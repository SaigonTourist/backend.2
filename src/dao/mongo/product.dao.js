import productsModel from '../../models/products.model.js';

export default class ProductDAO {
    async create(productData) {
        try {
            return await productsModel.create(productData);
        } catch (error) {
            throw new Error(`Error creating product: ${error.message}`);
        }
    }

    async findById(id) {
        try {
            return await productsModel.findById(id);
        } catch (error) {
            throw new Error(`Error finding product by id: ${error.message}`);
        }
    }

    async findByCode(code) {
        try {
            return await productsModel.findOne({ code });
        } catch (error) {
            throw new Error(`Error finding product by code: ${error.message}`);
        }
    }

    async updateById(id, productData) {
        try {
            return await productsModel.findByIdAndUpdate(id, productData, { new: true });
        } catch (error) {
            throw new Error(`Error updating product: ${error.message}`);
        }
    }

    async deleteById(id) {
        try {
            return await productsModel.findByIdAndDelete(id);
        } catch (error) {
            throw new Error(`Error deleting product: ${error.message}`);
        }
    }

    async findAll(filter = {}, options = {}) {
        try {
            const { limit, page, sort } = options;
            const query = productsModel.find(filter);

            if (limit) query.limit(parseInt(limit));
            if (page) query.skip((page - 1) * limit);
            if (sort) query.sort(sort);

            return await query.exec();
        } catch (error) {
            throw new Error(`Error finding products: ${error.message}`);
        }
    }

    async updateStock(id, quantity) {
        try {
            return await productsModel.findByIdAndUpdate(
                id,
                { $inc: { stock: -quantity } },
                { new: true }
            );
        } catch (error) {
            throw new Error(`Error updating stock: ${error.message}`);
        }
    }
}