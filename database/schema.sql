-- FigureShop Database Schema
-- Run this SQL to create the database structure

-- Create users table for authentication
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create stocks table for inventory
CREATE TABLE stocks (
    id SERIAL PRIMARY KEY,
    image_url VARCHAR(500),
    character_name VARCHAR(200) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    box_type VARCHAR(50) NOT NULL,
    box_condition VARCHAR(50) NOT NULL,
    stock_count INTEGER NOT NULL DEFAULT 0,
    buying_price DECIMAL(10, 2) NOT NULL,
    selling_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create orders table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    total_cost DECIMAL(10, 2) NOT NULL,
    profit DECIMAL(10, 2) NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create order_items table (junction table for orders and stocks)
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    stock_id INTEGER NOT NULL REFERENCES stocks(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    unit_buying_price DECIMAL(10, 2) NOT NULL,
    unit_selling_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    profit DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_stock_id ON order_items(stock_id);
CREATE INDEX idx_stocks_character_name ON stocks(character_name);
CREATE INDEX idx_stocks_brand ON stocks(brand);
CREATE INDEX idx_orders_order_date ON orders(order_date);

-- Note: Run the seed script to create the admin user:
-- cd backend && npx ts-node src/config/seed.ts
-- This will create admin user with password: admin123
