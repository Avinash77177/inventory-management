-- Create database
CREATE DATABASE IF NOT EXISTS supermarket_db;
USE supermarket_db;

-- Stock items table
CREATE TABLE IF NOT EXISTS stock_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    item_code VARCHAR(50) UNIQUE NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    qty_on_hand INT NOT NULL DEFAULT 0,
    min_qty INT NOT NULL DEFAULT 5,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data from supermarket operations
INSERT INTO stock_items (item_code, item_name, qty_on_hand, min_qty) VALUES
('GR-001', 'Basmati Rice 5kg', 45, 20),
('GR-002', 'Wheat Flour 2kg', 32, 15),
('GR-003', 'Sugar 1kg', 28, 10),
('GR-004', 'Cooking Oil 1L', 15, 12),
('GR-005', 'Salt 1kg', 52, 15),

('DAIRY-001', 'Fresh Milk 1L', 8, 10),
('DAIRY-002', 'Butter 500g', 12, 8),
('DAIRY-003', 'Cheese Slice 200g', 6, 5),
('DAIRY-004', 'Yogurt 500ml', 18, 10),
('DAIRY-005', 'Eggs 6pcs', 24, 15),

('BEV-001', 'Coca Cola 1.5L', 35, 20),
('BEV-002', 'Orange Juice 1L', 9, 10),
('BEV-003', 'Mineral Water 500ml', 85, 40),
('BEV-004', 'Energy Drink 250ml', 22, 15),

('SNACKS-001', 'Potato Chips 100g', 42, 20),
('SNACKS-002', 'Biscuits 200g', 18, 12),
('SNACKS-003', 'Chocolate Bar 50g', 31, 15),

('CANNED-001', 'Baked Beans 400g', 25, 10),
('CANNED-002', 'Tuna 150g', 11, 8),
('CANNED-003', 'Tomato Sauce 500g', 38, 15),

('CLEAN-001', 'Laundry Detergent 2kg', 14, 10),
('CLEAN-002', 'Dish Soap 500ml', 27, 12),
('CLEAN-003', 'Toilet Cleaner 750ml', 19, 8),

('FRESH-001', 'Apples 1kg', 22, 15),
('FRESH-002', 'Bananas 1kg', 8, 10),
('FRESH-003', 'Onions 1kg', 45, 20),
('FRESH-004', 'Potatoes 2kg', 38, 20);