import ticketModel from '../../models/ticket.model.js';

export default class TicketDAO {
    async create(ticketData) {
        try {
            return await ticketModel.create(ticketData);
        } catch (error) {
            throw new Error(`Error creating ticket: ${error.message}`);
        }
    }

    async findById(id) {
        try {
            return await ticketModel.findById(id).populate('products.product');
        } catch (error) {
            throw new Error(`Error finding ticket by id: ${error.message}`);
        }
    }

    async findByCode(code) {
        try {
            return await ticketModel.findOne({ code }).populate('products.product');
        } catch (error) {
            throw new Error(`Error finding ticket by code: ${error.message}`);
        }
    }

    async findByPurchaser(email) {
        try {
            return await ticketModel.find({ purchaser: email }).sort({ purchase_datetime: -1 });
        } catch (error) {
            throw new Error(`Error finding tickets by purchaser: ${error.message}`);
        }
    }
}