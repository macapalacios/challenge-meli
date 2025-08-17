import { Product, CreateProductRequest, UpdateProductRequest } from '../types/product';
import * as productModel from '../models/products';

export const getProducts = (): Product[] => {
    return productModel.getProducts();
};

export const getProductById = (id: number): Product | undefined => {
    return productModel.getProductById(id);
};

export const createProduct = (product: CreateProductRequest): Product => {
    return productModel.createProduct(product);
};

export const updateProduct = (id: number, product: UpdateProductRequest): Product | null => {
    return productModel.updateProduct(id, product);
};

export const deleteProduct = (id: number): Product | null => {
    return productModel.deleteProduct(id);
};
