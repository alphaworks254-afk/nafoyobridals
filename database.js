const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

// Database paths
const DB_DIR = path.join(__dirname, 'db');
const PRODUCTS_FILE = path.join(DB_DIR, 'products.json');
const IMAGES_DIR = path.join(__dirname, 'img', 'products');

// Initialize database
async function initDatabase() {
    try {
        // Create directories if they don't exist
        await fs.mkdir(DB_DIR, { recursive: true });
        await fs.mkdir(IMAGES_DIR, { recursive: true });

        // Create products file if it doesn't exist
        try {
            await fs.access(PRODUCTS_FILE);
        } catch {
            await fs.writeFile(PRODUCTS_FILE, JSON.stringify([]));
        }
    } catch (error) {
        console.error('Error initializing database:', error);
        throw error;
    }
}

// Get all products
async function getProducts() {
    try {
        const data = await fs.readFile(PRODUCTS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading products:', error);
        return [];
    }
}

// Add new product
async function addProduct(product, imageBuffer, imageExt) {
    try {
        // Generate unique ID for product
        const productId = crypto.randomUUID();
        
        // Generate image filename and save image
        const imageFilename = `${productId}${imageExt}`;
        const imagePath = path.join(IMAGES_DIR, imageFilename);
        await fs.writeFile(imagePath, imageBuffer);

        // Add product to database
        const products = await getProducts();
        const newProduct = {
            id: productId,
            name: product.name,
            price: parseFloat(product.price),
            inStock: parseInt(product.inStock),
            image: `/img/products/${imageFilename}`,
            createdAt: new Date().toISOString()
        };

        products.push(newProduct);
        await fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2));
        return newProduct;
    } catch (error) {
        console.error('Error adding product:', error);
        throw error;
    }
}

// Update product
async function updateProduct(id, updates) {
    try {
        const products = await getProducts();
        const index = products.findIndex(p => p.id === id);
        if (index === -1) throw new Error('Product not found');

        products[index] = { ...products[index], ...updates };
        await fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2));
        return products[index];
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    }
}

// Delete product
async function deleteProduct(id) {
    try {
        const products = await getProducts();
        const product = products.find(p => p.id === id);
        if (!product) throw new Error('Product not found');

        // Delete image if it exists
        if (product.image) {
            const imagePath = path.join(__dirname, product.image);
            await fs.unlink(imagePath).catch(() => {});
        }

        // Update products list
        const updatedProducts = products.filter(p => p.id !== id);
        await fs.writeFile(PRODUCTS_FILE, JSON.stringify(updatedProducts, null, 2));
        return true;
    } catch (error) {
        console.error('Error deleting product:', error);
        throw error;
    }
}

module.exports = {
    initDatabase,
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
};