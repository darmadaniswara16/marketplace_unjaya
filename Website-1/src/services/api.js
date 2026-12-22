import { API_BASE } from './http';
const API_URL = `${API_BASE}/api`

// 1. Ambil semua produk dari database
export const fetchProducts = async () => {
    try {
        const response = await fetch(`${API_URL}/products`)
        if (!response.ok) throw new Error('Gagal memuat produk')
        return await response.json()
    } catch (error) {
        console.error('Error fetching products:', error)
        return []
    }
}

// 2. Tambah produk baru ke database
export const createProduct = async (productData) => {
    try {
        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        })
        if (!response.ok) throw new Error('Gagal menambah produk')
        return await response.json()
    } catch (error) {
        console.error('Error creating product:', error)
        throw error
    }
}

// 3. Hapus produk dari database
export const deleteProduct = async (productId) => {
    try {
        const response = await fetch(`${API_URL}/products/${productId}`, {
            method: 'DELETE'
        })
        if (!response.ok) throw new Error('Gagal menghapus produk')
        return await response.json()
    } catch (error) {
        console.error('Error deleting product:', error)
        throw error
    }
}

// 4. Registrasi & Verifikasi Mahasiswa UNJAYA (Kirim OTP)
export const registerUser = async (userData) => {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Registrasi gagal')
        return data
    } catch (error) {
        throw error
    }
}

// 5. Verifikasi Kode OTP Email Kampus
export const verifyOtp = async (verificationData) => {
    try {
        const response = await fetch(`${API_URL}/auth/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(verificationData)
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Verifikasi OTP gagal')
        return data
    } catch (error) {
        throw error
    }
}

// 6. Login Mahasiswa
export const loginUser = async (credentials) => {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Login gagal')
        return data
    } catch (error) {
        throw error
    }
}