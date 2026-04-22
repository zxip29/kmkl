import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { stockService } from '../services/stockService';
import { Stock } from '../types';

const StockList: React.FC = () => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [boxType, setBoxType] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [brands, setBrands] = useState<string[]>([]);

  const boxTypes = ['MISB', 'MIB', 'BIB', 'Boxless'];

  useEffect(() => {
    loadBrands();
    loadStocks();
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      loadStocks();
    }, 500);
    return () => clearTimeout(debounce);
  }, [search, brand, boxType, lowStockOnly]);

  const loadBrands = async () => {
    try {
      const data = await stockService.getBrands();
      setBrands(data);
    } catch (err) {
      console.error('Failed to load brands');
    }
  };

  const loadStocks = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await stockService.getAll({
        search: search || undefined,
        brand: brand || undefined,
        box_type: boxType || undefined,
        low_stock: lowStockOnly || undefined,
      });
      setStocks(data);
    } catch (err: any) {
      setError('Failed to load stocks');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      await stockService.delete(id);
      setStocks(stocks.filter((s) => s.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete stock');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const getImageUrl = (imageUrl: string | null) => {
    if (!imageUrl) return null;
    return `http://localhost:5000${imageUrl}`;
  };

  return (
    <div>
      <div className="page-header">
        <h2>Stock Management</h2>
        <p>Manage your figure inventory</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Inventory</h3>
          <Link to="/stocks/new" className="btn btn-primary">
            + Add Stock
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <input
            type="text"
            placeholder="Search by character name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select value={boxType} onChange={(e) => setBoxType(e.target.value)}>
            <option value="">All Box Types</option>
            {boxTypes.map((bt) => (
              <option key={bt} value={bt}>
                {bt}
              </option>
            ))}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
            />
            Low Stock Only
          </label>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {isLoading ? (
          <div className="text-center">Loading...</div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Character Name</th>
                  <th>Brand</th>
                  <th>Box Type</th>
                  <th>Condition</th>
                  <th>Stock</th>
                  <th>Buy Price</th>
                  <th>Sell Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stocks.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center">
                      No stocks found. Add your first stock item!
                    </td>
                  </tr>
                ) : (
                  stocks.map((stock) => (
                    <tr key={stock.id}>
                      <td>
                        {stock.image_url ? (
                          <img
                            src={getImageUrl(stock.image_url)}
                            alt={stock.character_name}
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
                        <strong>{stock.character_name}</strong>
                      </td>
                      <td>{stock.brand}</td>
                      <td>{stock.box_type}</td>
                      <td>
                        <span
                          className={`badge ${
                            stock.box_condition === 'Good'
                              ? 'badge-success'
                              : 'badge-warning'
                          }`}
                        >
                          {stock.box_condition}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            stock.stock_count <= 5
                              ? 'badge-danger'
                              : 'badge-success'
                          }`}
                        >
                          {stock.stock_count}
                        </span>
                      </td>
                      <td>{formatCurrency(stock.buying_price)}</td>
                      <td>{formatCurrency(stock.selling_price)}</td>
                      <td>
                        <Link
                          to={`/stocks/edit/${stock.id}`}
                          className="btn btn-sm btn-secondary"
                          style={{ marginRight: '8px' }}
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(stock.id, stock.character_name)}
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

export default StockList;
