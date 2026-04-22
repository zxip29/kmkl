import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { Order } from '../types';

const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    loadOrders();
  }, [startDate, endDate]);

  const loadOrders = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await orderService.getAll({
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      });
      setOrders(data);
    } catch (err: any) {
      setError('Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this order?')) {
      return;
    }

    try {
      await orderService.delete(id);
      setOrders(orders.filter((o) => o.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete order');
    }
  };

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
      minute: '2-digit',
    });
  };

  return (
    <div>
      <div className="page-header">
        <h2>Order Management</h2>
        <p>View and manage customer orders</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Order History</h3>
          <Link to="/orders/new" className="btn btn-primary">
            + New Order
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            From:
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            To:
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>
          {(startDate || endDate) && (
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {isLoading ? (
          <div className="text-center">Loading...</div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Items</th>
                  <th>Total Price</th>
                  <th>Profit</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>#{order.id}</strong>
                      </td>
                      <td>{order.customer_name}</td>
                      <td>{order.phone_number}</td>
                      <td>{order.item_count || order.items?.length} items</td>
                      <td>{formatCurrency(order.total_price)}</td>
                      <td>
                        <span
                          className={`badge ${
                            order.profit >= 0 ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {formatCurrency(order.profit)}
                        </span>
                      </td>
                      <td>{formatDate(order.order_date)}</td>
                      <td>
                        <Link
                          to={`/orders/${order.id}`}
                          className="btn btn-sm btn-secondary"
                          style={{ marginRight: '8px' }}
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDelete(order.id)}
                          className="btn btn-sm btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderList;
