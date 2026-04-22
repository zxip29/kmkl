import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { Order } from '../types';

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  const loadOrder = async () => {
    try {
      const data = await orderService.getById(parseInt(id!));
      setOrder(data);
    } catch (err: any) {
      setError('Failed to load order');
    } finally {
      setIsLoading(false);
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

  const getImageUrl = (imageUrl: string | null) => {
    if (!imageUrl) return null;
    return `http://localhost:5000${imageUrl}`;
  };

  if (isLoading) {
    return <div className="text-center">Loading order details...</div>;
  }

  if (error || !order) {
    return <div className="alert alert-error">{error || 'Order not found'}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Order #{order.id}</h2>
        <p>Order details and items</p>
      </div>

      <div className="card">
        {/* Customer Information */}
        <h3 style={{ marginBottom: '16px', color: '#1a1a2e' }}>
          Customer Information
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div>
            <label style={{ fontSize: '0.85rem', color: '#666' }}>Customer Name</label>
            <div style={{ fontWeight: 500 }}>{order.customer_name}</div>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#666' }}>Phone Number</label>
            <div style={{ fontWeight: 500 }}>{order.phone_number}</div>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#666' }}>Order Date</label>
            <div style={{ fontWeight: 500 }}>{formatDate(order.order_date)}</div>
          </div>
        </div>
        <div style={{ marginBottom: '24px' }}>
          <label style={{ fontSize: '0.85rem', color: '#666' }}>Address</label>
          <div style={{ fontWeight: 500 }}>{order.address}</div>
        </div>

        {/* Order Items */}
        <h3 style={{ marginBottom: '16px', color: '#1a1a2e' }}>Order Items</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Product</th>
                <th>Box Type</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.image_url ? (
                      <img
                        src={getImageUrl(item.image_url)}
                        alt={item.character_name}
                        style={{
                          width: '50px',
                          height: '50px',
                          objectFit: 'cover',
                          borderRadius: '4px',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '50px',
                          height: '50px',
                          background: '#f0f0f0',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        No Img
                      </div>
                    )}
                  </td>
                  <td>
                    <strong>{item.character_name}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#666' }}>
                      {item.brand}
                    </div>
                  </td>
                  <td>{item.box_type}</td>
                  <td>{formatCurrency(item.unit_selling_price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.subtotal)}</td>
                  <td>
                    <span
                      className={`badge ${
                        item.profit >= 0 ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {formatCurrency(item.profit)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5} className="text-right">
                  <strong>Total Cost:</strong>
                </td>
                <td>{formatCurrency(order.total_cost)}</td>
                <td>-</td>
              </tr>
              <tr>
                <td colSpan={5} className="text-right">
                  <strong>Total Price:</strong>
                </td>
                <td>{formatCurrency(order.total_price)}</td>
                <td>-</td>
              </tr>
              <tr>
                <td colSpan={5} className="text-right">
                  <strong>Total Profit:</strong>
                </td>
                <td>
                  <span
                    className={`badge ${
                      order.profit >= 0 ? 'badge-success' : 'badge-danger'
                    }`}
                  >
                    {formatCurrency(order.profit)}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/orders')}>
            Back to Orders
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
