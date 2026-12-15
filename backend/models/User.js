const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    npm: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    fakultas: {
        type: String,
        required: true
    },
    prodi: {
        type: String,
        required: true
    },
    angkatan: {
        type: String,
        required: true
    },
    whatsapp: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);