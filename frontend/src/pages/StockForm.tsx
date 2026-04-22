import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { stockService } from '../services/stockService';
import { Stock } from '../types';

interface FormData {
  character_name: string;
  brand: string;
  box_type: string;
  box_condition: string;
  stock_count: string;
  buying_price: string;
  selling_price: string;
}

const StockForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [formData, setFormData] = useState<FormData>({
    character_name: '',
    brand: '',
    box_type: 'MISB',
    box_condition: 'Good',
    stock_count: '',
    buying_price: '',
    selling_price: '',
  });

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [brands, setBrands] = useState<string[]>([]);

  const boxTypes = ['MISB', 'MIB', 'BIB', 'Boxless'];
  const boxConditions = ['Good', 'Damaged'];

  useEffect(() => {
    loadBrands();
    if (isEdit) {
      loadStock();
    }
  }, [id]);

  const loadBrands = async () => {
    try {
      const data = await stockService.getBrands();
      setBrands(data);
    } catch (err) {
      console.error('Failed to load brands');
    }
  };

  const loadStock = async () => {
    try {
      const stock = await stockService.getById(parseInt(id!));
      setFormData({
        character_name: stock.character_name,
        brand: stock.brand,
        box_type: stock.box_type,
        box_condition: stock.box_condition,
        stock_count: stock.stock_count.toString(),
        buying_price: stock.buying_price.toString(),
        selling_price: stock.selling_price.toString(),
      });
      if (stock.image_url) {
        setImagePreview(`http://localhost:5000${stock.image_url}`);
      }
    } catch (err: any) {
      setError('Failed to load stock');
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const submitData = new FormData();
    submitData.append('character_name', formData.character_name);
    submitData.append('brand', formData.brand);
    submitData.append('box_type', formData.box_type);
    submitData.append('box_condition', formData.box_condition);
    submitData.append('stock_count', formData.stock_count);
    submitData.append('buying_price', formData.buying_price);
    submitData.append('selling_price', formData.selling_price);

    if (image) {
      submitData.append('image', image);
    }

    try {
      if (isEdit) {
        await stockService.update(parseInt(id!), submitData);
      } else {
        await stockService.create(submitData);
      }
      navigate('/stocks');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save stock');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>{isEdit ? 'Edit Stock' : 'Add New Stock'}</h2>
        <p>{isEdit ? 'Update stock information' : 'Add a new figure to your inventory'}</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          {/* Image Upload */}
          <div className="form-group">
            <label>Product Image</label>
            <div className="image-upload" onClick={() => document.getElementById('image-input')?.click()}>
              <input
                id="image-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              {imagePreview ? (
                <div>
                  <img src={imagePreview} alt="Preview" />
                  <p className="mt-1">Click to change image</p>
                </div>
              ) : (
                <div>
                  <p>📁 Click to upload image</p>
                  <p style={{ fontSize: '0.85rem', color: '#666' }}>
                    Supports: JPG, PNG, GIF, WebP
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="form-row">
            {/* Character Name */}
            <div className="form-group">
              <label htmlFor="character_name">Character Name *</label>
              <input
                type="text"
                id="character_name"
                name="character_name"
                className="form-control"
                value={formData.character_name}
                onChange={handleInputChange}
                placeholder="e.g., Goku, Naruto"
                required
              />
            </div>

            {/* Brand */}
            <div className="form-group">
              <label htmlFor="brand">Brand *</label>
              <select
                id="brand"
                name="brand"
                className="form-control"
                value={formData.brand}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Brand</option>
                <option value="Bandai">Bandai</option>
                <option value="Ichiban">Ichiban</option>
                <option value="Banpresto">Banpresto</option>
                <option value="Megahouse">Megahouse</option>
                <option value="Good Smile">Good Smile</option>
                <option value="Taito">Taito</option>
                <option value="Sega">Sega</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            {/* Box Type */}
            <div className="form-group">
              <label htmlFor="box_type">Box Type *</label>
              <select
                id="box_type"
                name="box_type"
                className="form-control"
                value={formData.box_type}
                onChange={handleInputChange}
                required
              >
                {boxTypes.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>

            {/* Box Condition */}
            <div className="form-group">
              <label htmlFor="box_condition">Box Condition *</label>
              <select
                id="box_condition"
                name="box_condition"
                className="form-control"
                value={formData.box_condition}
                onChange={handleInputChange}
                required
              >
                {boxConditions.map((bc) => (
                  <option key={bc} value={bc}>
                    {bc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            {/* Stock Count */}
            <div className="form-group">
              <label htmlFor="stock_count">Stock Count *</label>
              <input
                type="number"
                id="stock_count"
                name="stock_count"
                className="form-control"
                value={formData.stock_count}
                onChange={handleInputChange}
                placeholder="0"
                min="0"
                required
              />
            </div>

            {/* Buying Price */}
            <div className="form-group">
              <label htmlFor="buying_price">Buying Price (per piece) *</label>
              <input
                type="number"
                id="buying_price"
                name="buying_price"
                className="form-control"
                value={formData.buying_price}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </div>

            {/* Selling Price */}
            <div className="form-group">
              <label htmlFor="selling_price">Selling Price (per piece) *</label>
              <input
                type="number"
                id="selling_price"
                name="selling_price"
                className="form-control"
                value={formData.selling_price}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </div>
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : isEdit ? 'Update Stock' : 'Add Stock'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/stocks')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockForm;
