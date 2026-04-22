import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';

interface OrderItem {
  stock_id: number;
  quantity: number;
}

interface OrderBody {
  customer_name: string;
  address: string;
  phone_number: string;
  items: OrderItem[];
}

// Get all orders with optional date filter
export const getAllOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { start_date, end_date } = req.query;

    let query = `
      SELECT o.*,
             COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE 1=1
    `;

    const values: (string | number)[] = [];
    let paramCount = 1;

    if (start_date) {
      query += ` AND o.order_date >= $${paramCount}`;
      values.push(start_date as string);
      paramCount++;
    }

    if (end_date) {
      query += ` AND o.order_date <= $${paramCount}`;
      values.push(end_date as string);
      paramCount++;
    }

    query += ' GROUP BY o.id ORDER BY o.order_date DESC';

    const result = await pool.query(query, values);

    // Fetch order items for each order
    const orders = await Promise.all(
      result.rows.map(async (order) => {
        const itemsResult = await pool.query(
          `SELECT oi.*, s.character_name, s.brand, s.box_type, s.image_url
           FROM order_items oi
           JOIN stocks s ON oi.stock_id = s.id
           WHERE oi.order_id = $1`,
          [order.id]
        );
        return {
          ...order,
          items: itemsResult.rows
        };
      })
    );

    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// Get single order by ID
export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);

    if (orderResult.rows.length === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const itemsResult = await pool.query(
      `SELECT oi.*, s.character_name, s.brand, s.box_type, s.image_url
       FROM order_items oi
       JOIN stocks s ON oi.stock_id = s.id
       WHERE oi.order_id = $1`,
      [id]
    );

    res.json({
      ...orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

// Create new order
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  const client = await pool.connect();

  try {
    const { customer_name, address, phone_number, items }: OrderBody = req.body;

    // Validation
    if (!customer_name || !address || !phone_number || !items || items.length === 0) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    await client.query('BEGIN');

    let totalPrice = 0;
    let totalCost = 0;
    const orderItems: {
      stock_id: number;
      quantity: number;
      unit_buying_price: number;
      unit_selling_price: number;
      subtotal: number;
      profit: number;
    }[] = [];

    // Validate stock and calculate totals
    for (const item of items) {
      const stockResult = await client.query(
        'SELECT * FROM stocks WHERE id = $1 FOR UPDATE',
        [item.stock_id]
      );

      if (stockResult.rows.length === 0) {
        await client.query('ROLLBACK');
        res.status(404).json({ error: `Stock item ${item.stock_id} not found` });
        return;
      }

      const stock = stockResult.rows[0];

      if (stock.stock_count < item.quantity) {
        await client.query('ROLLBACK');
        res.status(400).json({
          error: `Insufficient stock for ${stock.character_name}. Available: ${stock.stock_count}, Requested: ${item.quantity}`
        });
        return;
      }

      const subtotal = stock.selling_price * item.quantity;
      const cost = stock.buying_price * item.quantity;
      const profit = subtotal - cost;

      totalPrice += subtotal;
      totalCost += cost;

      orderItems.push({
        stock_id: item.stock_id,
        quantity: item.quantity,
        unit_buying_price: stock.buying_price,
        unit_selling_price: stock.selling_price,
        subtotal,
        profit
      });
    }

    const totalProfit = totalPrice - totalCost;

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (customer_name, address, phone_number, total_price, total_cost, profit)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [customer_name, address, phone_number, totalPrice, totalCost, totalProfit]
    );

    const orderId = orderResult.rows[0].id;

    // Create order items and update stock
    for (const orderItem of orderItems) {
      await client.query(
        `INSERT INTO order_items (order_id, stock_id, quantity, unit_buying_price, unit_selling_price, subtotal, profit)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [orderId, orderItem.stock_id, orderItem.quantity, orderItem.unit_buying_price, orderItem.unit_selling_price, orderItem.subtotal, orderItem.profit]
      );

      await client.query(
        'UPDATE stocks SET stock_count = stock_count - $1 WHERE id = $2',
        [orderItem.quantity, orderItem.stock_id]
      );
    }

    await client.query('COMMIT');

    // Fetch the created order with items
    const itemsResult = await client.query(
      `SELECT oi.*, s.character_name, s.brand, s.box_type, s.image_url
       FROM order_items oi
       JOIN stocks s ON oi.stock_id = s.id
       WHERE oi.order_id = $1`,
      [orderId]
    );

    res.status(201).json({
      ...orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    client.release();
  }
};

// Delete order (does not restore stock)
export const deleteOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM orders WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ error: 'Failed to delete order' });
  }
};
