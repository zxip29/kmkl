import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';

interface StockBody {
  character_name: string;
  brand: string;
  box_type: string;
  box_condition: string;
  stock_count: number;
  buying_price: number;
  selling_price: number;
}

// Get all stocks with optional search and filters
export const getAllStocks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { search, brand, box_type, low_stock } = req.query;

    let query = 'SELECT * FROM stocks WHERE 1=1';
    const values: (string | number)[] = [];
    let paramCount = 1;

    if (search) {
      query += ` AND character_name ILIKE $${paramCount}`;
      values.push(`%${search}%`);
      paramCount++;
    }

    if (brand) {
      query += ` AND brand = $${paramCount}`;
      values.push(brand as string);
      paramCount++;
    }

    if (box_type) {
      query += ` AND box_type = $${paramCount}`;
      values.push(box_type as string);
      paramCount++;
    }

    if (low_stock === 'true') {
      query += ` AND stock_count <= 5`;
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Get stocks error:', error);
    res.status(500).json({ error: 'Failed to fetch stocks' });
  }
};

// Get single stock by ID
export const getStockById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM stocks WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Stock not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get stock error:', error);
    res.status(500).json({ error: 'Failed to fetch stock' });
  }
};

// Create new stock
export const createStock = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { character_name, brand, box_type, box_condition, stock_count, buying_price, selling_price }: StockBody = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    // Validation
    if (!character_name || !brand || !box_type || !box_condition) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO stocks (image_url, character_name, brand, box_type, box_condition, stock_count, buying_price, selling_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [image_url, character_name, brand, box_type, box_condition, stock_count || 0, buying_price, selling_price]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create stock error:', error);
    res.status(500).json({ error: 'Failed to create stock' });
  }
};

// Update stock
export const updateStock = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { character_name, brand, box_type, box_condition, stock_count, buying_price, selling_price }: StockBody = req.body;

    // Check if stock exists
    const existing = await pool.query('SELECT * FROM stocks WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Stock not found' });
      return;
    }

    const stock = existing.rows[0];
    const image_url = req.file ? `/uploads/${req.file.filename}` : stock.image_url;

    const result = await pool.query(
      `UPDATE stocks SET
        image_url = COALESCE($1, image_url),
        character_name = COALESCE($2, character_name),
        brand = COALESCE($3, brand),
        box_type = COALESCE($4, box_type),
        box_condition = COALESCE($5, box_condition),
        stock_count = COALESCE($6, stock_count),
        buying_price = COALESCE($7, buying_price),
        selling_price = COALESCE($8, selling_price),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [image_url, character_name, brand, box_type, box_condition, stock_count, buying_price, selling_price, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({ error: 'Failed to update stock' });
  }
};

// Delete stock
export const deleteStock = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Check if stock has orders
    const orderCheck = await pool.query(
      'SELECT COUNT(*) FROM order_items WHERE stock_id = $1',
      [id]
    );

    if (parseInt(orderCheck.rows[0].count) > 0) {
      res.status(400).json({ error: 'Cannot delete stock with existing orders' });
      return;
    }

    const result = await pool.query('DELETE FROM stocks WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Stock not found' });
      return;
    }

    res.json({ message: 'Stock deleted successfully' });
  } catch (error) {
    console.error('Delete stock error:', error);
    res.status(500).json({ error: 'Failed to delete stock' });
  }
};

// Get available brands
export const getBrands = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT DISTINCT brand FROM stocks ORDER BY brand');
    res.json(result.rows.map(r => r.brand));
  } catch (error) {
    console.error('Get brands error:', error);
    res.status(500).json({ error: 'Failed to fetch brands' });
  }
};
