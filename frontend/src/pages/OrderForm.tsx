import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { stockService } from '../services/stockService';
import { Stock, OrderItemInput } from '../types';

interface OrderItemWithStock extends OrderItemInput {
  stock: Stock;
}

const OrderForm: React.FC = () => {
  const navigate = useNavigate();

  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStockId, setSelectedStockId] = useState<string>('');
  const [orderItems, setOrderItems] = useState<OrderItemWithStock[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStocks();
  }, []);

  const loadStocks = async () => {
    try {
      const data = await stockService.getAll({ low_stock: false });
      setStocks(data.filter((s) => s.stock_count > 0));
    } catch (err) {
      setError('Failed to load stocks');
    }
  };

  const handleAddItem = () => {
    if (!selectedStockId) return;

    const stock = stocks.find((s) => s.id === parseInt(selectedStockId));
    if (!stock) return;

    // Check if already in cart
    if (orderItems.some((item) => item.stock_id === stock.id)) {
      alert('This item is already in the order');
      return;
    }

    setOrderItems([
      ...orderItems,
      {
        stock_id: stock.id,
        quantity: 1,
        stock,
      },
    ]);
    setSelectedStockId('');
  };

  const handleQuantityChange = (stockId: number, quantity: number) => {
    if (quantity < 1) return;

    const stock = stocks.find((s) => s.id === stockId);
    if (stock && quantity > stock.stock_count) {
      alert(`Only ${stock.stock_count} items available in stock`);
      return;
    }

    setOrderItems(
      orderItems.map((item) =>
        item.stock_id === stockId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (stockId: number) => {
    setOrderItems(orderItems.filter((item) => item.stock_id !== stockId));
  };

  const calculateTotal = () => {
    return orderItems.reduce(
      (total, item) => total + item.stock.selling_price * item.quantity,
      0
    );
  };

  const calculateProfit = () => {
    return orderItems.reduce(
      (profit, item) =>
        profit + (item.stock.selling_price - item.stock.buying_price) * item.quantity,
      0
    );
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (orderItems.length === 0) {
      setError('Please add at least one item to the order');
      setIsLoading(false);
      return;
    }

    try {
      await orderService.create({
        customer_name: customerName,
        address,
        phone_number: phoneNumber,
        items: orderItems.map((item) => ({
          stock_id: item.stock_id,
          quantity: item.quantity,
        })),
      });
      navigate('/orders');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create order');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>New Order</h2>
        <p>Create a new customer order</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          {/* Customer Information */}
          <h4 style={{ marginBottom: '16px', color: '#1a1a2e' }}>
            Customer Information
          </h4>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="customer_name">Customer Name *</label>
              <input
                type="text"
                id="customer_name"
                className="form-control"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone_number">Phone Number *</label>
              <input
                type="tel"
                id="phone_number"
                className="form-control"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter phone number"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="address">Address *</label>
            <input
              type="text"
              id="address"
              className="form-control"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter delivery address"
              required
            />
          </div>

          {/* Order Items */}
          <h4 style={{ marginBottom: '16px', color: '#1a1a2e', marginTop: '24px' }}>
            Order Items
          </h4>

          <div className="form-group">
            <label>Add Item to Order</label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
              <select
                value={selectedStockId}
                onChange={(e) => setSelectedStockId(e.target.value)}
                style={{ flex: 1 }}
                className="form-control"
              >
                <option value="">Select a product...</option>
                {stocks.map((stock) => (
                  <option key={stock.id} value={stock.id}>
                    {stock.character_name} - {stock.brand} - {stock.box_type} (
                    Stock: {stock.stock_count}, Price: {formatCurrency(stock.selling_price)})
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleAddItem}
                disabled={!selectedStockId}
              >
                Add Item
              </button>
            </div>
          </div>

          {/* Order Items List */}
          {orderItems.length > 0 && (
            <div className="order-items-list">
              <div className="order-item-row header">
                <div>Product</div>
                <div>Price</div>
                <div>Quantity</div>
                <div>Subtotal</div>
              </div>
              {orderItems.map((item) => (
                <div className="order-item-row" key={item.stock_id}>
                  <div>
                    <strong>{item.stock.character_name}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#666' }}>
                      {item.stock.brand} - {item.stock.box_type}
                    </div>
                  </div>
                  <div>{formatCurrency(item.stock.selling_price)}</div>
                  <div>
                    <input
                      type="number"
                      min="1"
                      max={item.stock.stock_count}
                      value={item.quantity}
                      onChange={(e) =>
                        handleQuantityChange(item.stock_id, parseInt(e.target.value) || 1)
                      }
                      className="form-control"
                      style={{ width: '80px' }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <strong>{formatCurrency(item.stock.selling_price * item.quantity)}</strong>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleRemoveItem(item.stock_id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Order Summary */}
          {orderItems.length > 0 && (
            <div
              style={{
                background: '#f8f9fa',
                padding: '16px',
                borderRadius: '8px',
                marginTop: '16px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                }}
              >
                <span>Total Price:</span>
                <strong>{formatCurrency(calculateTotal())}</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                }}
              >
                <span>Estimated Profit:</span>
                <strong style={{ color: '#00c853' }}>
                  {formatCurrency(calculateProfit())}
                </strong>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || orderItems.length === 0}
            >
              {isLoading ? 'Creating Order...' : 'Create Order'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/orders')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;
