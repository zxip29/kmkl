import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { DashboardStats } from '../types';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err: any) {
      setError('Failed to load dashboard statistics');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="text-center">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  if (!stats) {
    return null;
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of your FigureShop business</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <h4>Total Stock Items</h4>
          <div className="value">{stats.totalStockItems}</div>
          <div className="change">{stats.totalStockTypes} unique products</div>
        </div>

        <div className="stat-card green">
          <h4>Total Profit</h4>
          <div className="value">{formatCurrency(stats.totalProfit)}</div>
          <div className="change positive">All time earnings</div>
        </div>

        <div className="stat-card orange">
          <h4>Total Orders</h4>
          <div className="value">{stats.totalOrders}</div>
          <div className="change">Orders processed</div>
        </div>

        <div className="stat-card purple">
          <h4>Low Stock Alert</h4>
          <div className="value">{stats.lowStockItems.length}</div>
          <div className="change negative">Items need restocking</div>
        </div>
      </div>

      {/* Low Stock Warning */}
      {stats.lowStockItems.length > 0 && (
        <div className="low-stock-warning">
          <h4>⚠️ Low Stock Warning</h4>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Character Name</th>
                  <th>Brand</th>
                  <th>Box Type</th>
                  <th>Stock Count</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stats.lowStockItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.character_name}</td>
                    <td>{item.brand}</td>
                    <td>{item.box_type}</td>
                    <td>
                      <span className={`badge ${item.stock_count <= 2 ? 'badge-danger' : 'badge-warning'}`}>
                        {item.stock_count}
                      </span>
                    </td>
                    <td>
                      <Link to={`/stocks/edit/${item.id}`} className="btn btn-sm btn-primary">
                        Restock
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="card">
        <div className="card-header">
          <h3>Recent Orders</h3>
          <Link to="/orders" className="btn btn-sm btn-secondary">View All</Link>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length > 0 ? (
                stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer_name}</td>
                    <td>{order.item_count} items</td>
                    <td>{formatCurrency(order.total_price)}</td>
                    <td>{formatDate(order.order_date)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center">No orders yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
