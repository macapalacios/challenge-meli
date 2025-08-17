import { Product, ProductsData, CreateProductRequest, UpdateProductRequest } from '../types/product';
import config from '../config/environment';
import path from 'path';
import fs from 'fs';

// Load products from the configured database path
const loadProducts = (): Product[] => {
    try {
        const dbPath = path.resolve(config.database.path);
        
        // Check if file exists
        if (!fs.existsSync(dbPath)) {
            console.warn(`Database file not found at ${dbPath}. Creating with empty products array.`);
            const emptyData: ProductsData = { products: [] };
            fs.writeFileSync(dbPath, JSON.stringify(emptyData, null, 2));
            return [];
        }
        
        const rawData = fs.readFileSync(dbPath, 'utf8');
        const data: ProductsData = JSON.parse(rawData);
        
        console.log(`✅ Products loaded from: ${dbPath}`);
        console.log(`📦 Found ${data.products.length} products`);
        
        return data.products;
    } catch (error) {
        console.error('Error loading products:', error);
        console.warn('Falling back to empty products array');
        return [];
    }
};

// Save products to the configured database path
const saveProducts = (products: Product[]): void => {
    try {
        const dbPath = path.resolve(config.database.path);
        const data: ProductsData = { products };
        
        // Ensure directory exists
        const dir = path.dirname(dbPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
        console.log(`💾 Products saved to: ${dbPath}`);
    } catch (error) {
        console.error('Error saving products:', error);
    }
};

let products: Product[] = loadProducts();

export const getProducts = (): Product[] => {
    return products;
};

export const getProductById = (id: number): Product | undefined => {
    return products.find((product: Product) => product.id === id);
};

export const createProduct = (productData: CreateProductRequest): Product => {
    // Generate new ID
    const newId: number = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    
    const newProduct: Product = {
        id: newId,
        name: productData.name,
        price: productData.price,
        description: productData.description || '',
        category: productData.category || '',
        image: productData.image || 'https://via.placeholder.com/150'
    };
    
    products.push(newProduct);
    saveProducts(products); // Save to file
    return newProduct;
};

export const updateProduct = (id: number, updatedProductData: UpdateProductRequest): Product | null => {
    const index: number = products.findIndex((product: Product) => product.id === id);
    
    if (index !== -1) {
        products[index] = { 
            ...products[index], 
            ...updatedProductData, 
            id: id // Ensure ID doesn't change
        };
        saveProducts(products); // Save to file
        return products[index];
    }
    
    return null;
};

export const deleteProduct = (id: number): Product | null => {
    const index: number = products.findIndex((product: Product) => product.id === id);
    
    if (index !== -1) {
        const deletedProduct: Product = products.splice(index, 1)[0];
        saveProducts(products); // Save to file
        return deletedProduct;
    }
    
    return null;
};
