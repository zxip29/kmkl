import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { pool } from '../config/database';

// Get dashboard statistics
export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Total stock count
    const stockCountResult = await pool.query('SELECT COUNT(*) as total, COALESCE(SUM(stock_count), 0) as items FROM stocks');

    // Total orders
    const ordersCountResult = await pool.query('SELECT COUNT(*) as total FROM orders');

    // Total profit (all time)
    const profitResult = await pool.query('SELECT COALESCE(SUM(profit), 0) as total_profit FROM orders');

    // Low stock items (count <= 5)
    const lowStockResult = await pool.query(
      `SELECT id, character_name, brand, stock_count, box_type
       FROM stocks
       WHERE stock_count <= 5
       ORDER BY stock_count ASC`
    );

    // Recent orders (last 5)
    const recentOrdersResult = await pool.query(
      `SELECT o.id, o.customer_name, o.total_price, o.order_date,
              COUNT(oi.id) as item_count
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       GROUP BY o.id
       ORDER BY o.order_date DESC
       LIMIT 5`
    );

    res.json({
      totalStockItems: parseInt(stockCountResult.rows[0].items),
      totalStockTypes: parseInt(stockCountResult.rows[0].total),
      totalOrders: parseInt(ordersCountResult.rows[0].total),
      totalProfit: parseFloat(profitResult.rows[0].total_profit),
      lowStockItems: lowStockResult.rows,
      recentOrders: recentOrdersResult.rows
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};

// Get profit analytics
export const getProfitAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { period } = req.query; // 'daily', 'weekly', 'monthly', 'yearly'

    let dateFormat: string;
    switch (period) {
      case 'daily':
        dateFormat = 'YYYY-MM-DD';
        break;
      case 'weekly':
        dateFormat = 'IYYY-IW';
        break;
      case 'yearly':
        dateFormat = 'YYYY';
        break;
      case 'monthly':
      default:
        dateFormat = 'YYYY-MM';
    }

    const query = `
      SELECT
        TO_CHAR(order_date, $1) as period,
        COUNT(*) as order_count,
        COALESCE(SUM(total_price), 0) as total_revenue,
        COALESCE(SUM(total_cost), 0) as total_cost,
        COALESCE(SUM(profit), 0) as total_profit
      FROM orders
      GROUP BY TO_CHAR(order_date, $1)
      ORDER BY period DESC
      LIMIT 30
    `;

    const result = await pool.query(query, [dateFormat]);
    res.json(result.rows);
  } catch (error) {
    console.error('Profit analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch profit analytics' });
  }
};

// Get stock value analytics
export const getStockAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Stock by brand
    const byBrand = await pool.query(
      `SELECT brand,
              COUNT(*) as count,
              SUM(stock_count) as total_items,
              SUM(stock_count * buying_price) as total_investment,
              SUM(stock_count * selling_price) as potential_revenue
       FROM stocks
       GROUP BY brand
       ORDER BY total_items DESC`
    );

    // Stock by box type
    const byBoxType = await pool.query(
      `SELECT box_type,
              COUNT(*) as count,
              SUM(stock_count) as total_items
       FROM stocks
       GROUP BY box_type
       ORDER BY total_items DESC`
    );

    res.json({
      byBrand: byBrand.rows,
      byBoxType: byBoxType.rows
    });
  } catch (error) {
    console.error('Stock analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch stock analytics' });
  }
};
