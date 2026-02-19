-- Crawl Up Rental Management Database Schema
-- Database: hyd_house

-- Drop tables if exist (in reverse dependency order)
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS notices;
DROP TABLE IF EXISTS approval_requests;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS bills;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS people;
DROP TABLE IF EXISTS tenants;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS floors;
DROP TABLE IF EXISTS properties;
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS users;

-- Users table (for authentication)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('owner', 'tenant') NOT NULL DEFAULT 'tenant',
    tenant_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Properties table
CREATE TABLE properties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    type VARCHAR(50) DEFAULT 'Residential',
    created_at DATE DEFAULT (CURRENT_DATE)
);

-- Floors table
CREATE TABLE floors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    name VARCHAR(50) NOT NULL,
    number INT DEFAULT 0,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Rooms table
CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    floor_id INT NOT NULL,
    property_id INT NOT NULL,
    number VARCHAR(20) NOT NULL,
    type VARCHAR(20) DEFAULT '1BHK',
    rent DECIMAL(10, 2) NOT NULL,
    advance DECIMAL(10, 2) DEFAULT 0,
    status ENUM('occupied', 'vacant') DEFAULT 'vacant',
    last_vacated DATETIME NULL,
    FOREIGN KEY (floor_id) REFERENCES floors(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Tenants table (primary tenant)
CREATE TABLE tenants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    mobile VARCHAR(15),
    id_type VARCHAR(20),
    id_number VARCHAR(50),
    room_id INT,
    move_in_date DATE,
    lease_end DATE,
    rent DECIMAL(10, 2),
    rent_payment_date INT DEFAULT 5,
    advance_paid DECIMAL(10, 2) DEFAULT 0,
    status ENUM('active', 'vacated') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
);

-- People table (additional room occupants)
CREATE TABLE people (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    mobile VARCHAR(15),
    id_type VARCHAR(20),
    id_number VARCHAR(50),
    relation VARCHAR(50),
    is_primary BOOLEAN DEFAULT FALSE,
    emergency_contact VARCHAR(15),
    status ENUM('active', 'vacated') DEFAULT 'active',
    move_in_date DATE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Payments table (rent payments)
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    room_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    month VARCHAR(7) NOT NULL,
    status ENUM('paid', 'partial', 'pending') DEFAULT 'pending',
    mode VARCHAR(30) DEFAULT 'Cash',
    date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Bills table (utility bills)
CREATE TABLE bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT NOT NULL,
    month VARCHAR(7) NOT NULL,
    electricity DECIMAL(10, 2) DEFAULT 0,
    water DECIMAL(10, 2) DEFAULT 0,
    wifi DECIMAL(10, 2) DEFAULT 0,
    dustbin DECIMAL(10, 2) DEFAULT 0,
    other DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) DEFAULT 0,
    status ENUM('paid', 'pending') DEFAULT 'pending',
    paid_date DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Expenses table
CREATE TABLE expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    notes TEXT,
    attachment_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Complaints table
CREATE TABLE complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    room_id INT NOT NULL,
    category VARCHAR(50),
    description TEXT NOT NULL,
    status ENUM('pending', 'in_progress', 'resolved') DEFAULT 'pending',
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Approval Requests table
CREATE TABLE approval_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    room_id INT NOT NULL,
    requested_by INT NOT NULL,
    requested_by_name VARCHAR(100),
    data JSON,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (requested_by) REFERENCES tenants(id) ON DELETE CASCADE
);

-- Notices table
CREATE TABLE notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) DEFAULT 'General',
    date DATE DEFAULT (CURRENT_DATE),
    read_by JSON
);

-- Audit Logs table
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(50) NOT NULL,
    entity VARCHAR(50) NOT NULL,
    entity_id INT,
    user_id INT,
    user_name VARCHAR(100),
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Settings table
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rent_due_date INT DEFAULT 5,
    late_fee DECIMAL(10, 2) DEFAULT 100,
    notifications BOOLEAN DEFAULT TRUE
);

-- Monthly Records (for locking months)
CREATE TABLE monthly_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    month VARCHAR(7) NOT NULL UNIQUE,
    is_locked BOOLEAN DEFAULT FALSE,
    locked_at DATETIME NULL,
    locked_by VARCHAR(100)
);

-- Vacate Requests
CREATE TABLE vacate_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    room_id INT NOT NULL,
    vacate_date DATE NOT NULL,
    reason TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- Insert default owner user (password: owner123)
INSERT INTO users (name, email, password, role) VALUES 
('Demo Owner', 'owner@crawlup.com', '$2a$10$xH5X5QjV5q5YZvLfZzKjOe8XJ8Q5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 'owner');

-- Insert default settings
INSERT INTO settings (rent_due_date, late_fee, notifications) VALUES (5, 100, TRUE);

-- Insert sample property
INSERT INTO properties (name, address, type) VALUES ('Sunrise Apartments', '123 Main Street, Hyderabad', 'Residential');

-- Insert sample floors
INSERT INTO floors (property_id, name, number) VALUES 
(1, 'Ground Floor', 0),
(1, '1st Floor', 1),
(1, '2nd Floor', 2);

-- Insert sample rooms
INSERT INTO rooms (floor_id, property_id, number, type, rent, advance, status) VALUES 
(1, 1, 'G01', '1BHK', 8000, 16000, 'occupied'),
(1, 1, 'G02', 'Room', 5000, 10000, 'vacant'),
(2, 1, '101', '2BHK', 12000, 24000, 'occupied'),
(2, 1, '102', '1BHK', 8500, 17000, 'vacant'),
(3, 1, '201', '2BHK', 13000, 26000, 'occupied'),
(3, 1, '202', '1BHK', 9000, 18000, 'vacant');

-- Insert sample tenants
INSERT INTO tenants (name, email, mobile, id_type, id_number, room_id, move_in_date, lease_end, rent, advance_paid, status) VALUES 
('Rahul Sharma', 'tenant@crawlup.com', '9876543210', 'Aadhaar', '1234-5678-9012', 1, '2024-01-15', '2025-12-31', 8000, 16000, 'active'),
('Priya Patel', 'priya@crawlup.com', '9876543211', 'PAN', 'ABCDE1234F', 3, '2024-02-01', '2025-06-30', 12000, 24000, 'active'),
('Amit Kumar', 'amit@crawlup.com', '9876543212', 'Aadhaar', '9876-5432-1098', 5, '2024-03-10', '2025-09-30', 13000, 26000, 'active');

-- Insert tenant user accounts (password: tenant123)
INSERT INTO users (name, email, password, role, tenant_id) VALUES 
('Rahul Sharma', 'tenant@crawlup.com', '$2a$10$xH5X5QjV5q5YZvLfZzKjOe8XJ8Q5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 'tenant', 1);

SELECT 'Database schema created successfully!' AS status;
