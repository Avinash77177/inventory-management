import express from "express";
import path from "path";
import mysql from "mysql2/promise";
import bodyParser from "body-parser";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Database connection
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'personal_project',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

// Dashboard - Show all products
app.get("/", async (req, res) => {
    try {
        const [items] = await db.query("SELECT * FROM stock_items ORDER BY item_code");
        console.log("Dashboard loaded with", items.length, "items"); // Debug log
        res.render("dashboard", { items });
    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).send("Error loading dashboard");
    }
});

// Goods In - Show form
app.get("/goods-in", (req, res) => {
    res.render("goods-in", { message: null, error: null });
});

// Goods In - Process form
app.post("/goods-in", async (req, res) => {
    const { code, qty } = req.body;
    
    console.log("Goods In - Code:", code, "Quantity:", qty); // Debug log
    
    if (!code || !qty) {
        return res.render("goods-in", { message: null, error: "Please provide both code and quantity" });
    }
    
    try {
        // Check if product exists
        const [product] = await db.query("SELECT * FROM stock_items WHERE item_code = ?", [code]);
        console.log("Product found:", product); // Debug log
        
        if (product.length === 0) {
            return res.render("goods-in", { message: null, error: `Item code "${code}" not found in database` });
        }
        
        // Update stock
        const [result] = await db.query(
            "UPDATE stock_items SET qty_on_hand = qty_on_hand + ? WHERE item_code = ?", 
            [parseInt(qty), code]
        );
        
        console.log("Update result:", result); // Debug log
        
        // Get updated product to verify
        const [updatedProduct] = await db.query("SELECT * FROM stock_items WHERE item_code = ?", [code]);
        console.log("Updated product:", updatedProduct[0]); // Debug log
        
        res.render("goods-in", { 
            message: `✓ Received ${qty} units of ${product[0].item_name} (${code}). New stock: ${updatedProduct[0].qty_on_hand} units`, 
            error: null 
        });
    } catch (error) {
        console.error("Goods In error:", error);
        res.render("goods-in", { message: null, error: "Error processing request: " + error.message });
    }
});

// Goods Out - Show form
app.get("/goods-out", async (req, res) => {
    try {
        const [items] = await db.query("SELECT * FROM stock_items");
        res.render("goods-out", { message: null, error: null, items: items });
    } catch (error) {
        console.error("Goods Out page error:", error);
        res.status(500).send("Error loading page");
    }
});

// Goods Out - Process form
app.post("/goods-out", async (req, res) => {
    const { code, qty } = req.body;
    
    console.log("Goods Out - Code:", code, "Quantity:", qty); // Debug log
    
    if (!code || !qty) {
        const [items] = await db.query("SELECT * FROM stock_items");
        return res.render("goods-out", { message: null, error: "Please provide both code and quantity", items: items });
    }
    
    try {
        // Check if product exists
        const [product] = await db.query("SELECT * FROM stock_items WHERE item_code = ?", [code]);
        console.log("Product found:", product); // Debug log
        
        if (product.length === 0) {
            const [items] = await db.query("SELECT * FROM stock_items");
            return res.render("goods-out", { message: null, error: `Item code "${code}" not found in database`, items: items });
        }
        
        // Check if enough stock
        if (product[0].qty_on_hand < qty) {
            const [items] = await db.query("SELECT * FROM stock_items");
            return res.render("goods-out", { 
                message: null, 
                error: `Insufficient stock! Only ${product[0].qty_on_hand} units available of ${product[0].item_name}`, 
                items: items 
            });
        }
        
        // Update stock
        const [result] = await db.query(
            "UPDATE stock_items SET qty_on_hand = qty_on_hand - ? WHERE item_code = ?", 
            [parseInt(qty), code]
        );
        
        console.log("Update result:", result); // Debug log
        
        // Get updated product to verify
        const [updatedProduct] = await db.query("SELECT * FROM stock_items WHERE item_code = ?", [code]);
        console.log("Updated product:", updatedProduct[0]); // Debug log
        
        // Check if low stock after update
        let warning = "";
        if (updatedProduct[0].qty_on_hand <= updatedProduct[0].min_qty) {
            warning = ` ⚠️ Warning: ${updatedProduct[0].item_name} is now at low stock level! (${updatedProduct[0].qty_on_hand} units left)`;
        }
        
        const [items] = await db.query("SELECT * FROM stock_items");
        res.render("goods-out", { 
            message: `✓ Sold ${qty} units of ${product[0].item_name} (${code}). New stock: ${updatedProduct[0].qty_on_hand} units${warning}`, 
            error: null, 
            items: items 
        });
    } catch (error) {
        console.error("Goods Out error:", error);
        const [items] = await db.query("SELECT * FROM stock_items");
        res.render("goods-out", { message: null, error: "Error processing request: " + error.message, items: items });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});