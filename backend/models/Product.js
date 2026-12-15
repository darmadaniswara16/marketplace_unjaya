const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    seller: { type: String, required: true }, // Nama Mahasiswa
    prodi: { type: String, required: true },   // Prodi Mahasiswa
    whatsapp: { type: String, required: true }, // Nomor WhatsApp Penjual
    createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Product', productSchema)