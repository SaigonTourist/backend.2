import mongoose from 'mongoose';

const ticketCollection = 'tickets';

function generateCode() {
    return 'TICKET-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9).toUpperCase();
}

const ticketSchema = new mongoose.Schema({
    code: {
        type: String,
        unique: true,
        default: generateCode,
        required: true
    },
    purchase_datetime: {
        type: Date,
        default: Date.now,
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    purchaser: {
        type: String,
        required: true
    },
    products: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'products',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        price: {
            type: Number,
            required: true,
            min: 0
        }
    }],
    status: {
        type: String,
        enum: ['pending', 'completed', 'cancelled'],
        default: 'completed'
    }
}, {
    timestamps: true
});

const ticketModel = mongoose.model(ticketCollection, ticketSchema);

export default ticketModel;
