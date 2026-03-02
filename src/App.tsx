import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Trash2, Loader2, Database, RefreshCw,
  Utensils, Package, Users, ShoppingBag,
  CheckCircle, XCircle
} from 'lucide-react';
import { supabase } from './lib/supabase';
import LandingPage from './components/LandingPage';

// Type definitions based on your schema
type TableName = 'menu' | 'inventory' | 'users' | 'orders';

const App: React.FC = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [activeTable, setActiveTable] = useState<TableName>('menu');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Form states
  const [formData, setFormData] = useState<any>({});

  const fetchTableData = async (table: TableName) => {
    setIsRefreshing(true);
    setLoading(true);
    const { data: result, error } = await supabase
      .from(table)
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      console.error(`Error fetching ${table}:`, error.message);
    } else {
      setData(result || []);
    }
    setLoading(false);
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (!showLanding) {
      fetchTableData(activeTable);
      setIsAdding(false);
      setFormData({});
    }
  }, [activeTable, showLanding]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: result, error } = await supabase
      .from(activeTable)
      .insert([formData])
      .select();

    if (error) {
      console.error('Error adding item:', error.message);
      alert(`Error: ${error.message}\nMake sure your policies allow inserts!`);
    } else if (result) {
      setData([result[0], ...data]);
      setFormData({});
      setIsAdding(false);
    }
    setLoading(false);
  };

  const handleDeleteItem = async (id: number) => {
    const { error } = await supabase
      .from(activeTable)
      .delete()
      .match({ id });

    if (error) {
      console.error('Error deleting item:', error.message);
    } else {
      setData(data.filter((item) => item.id !== id));
    }
  };

  const renderFormFields = () => {
    switch (activeTable) {
      case 'menu':
        return (
          <>
            <input
              type="text"
              className="input-field"
              placeholder="Item Name"
              required
              onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
            />
            <input
              type="text"
              className="input-field"
              placeholder="Category (e.g. Breakfast, Mains)"
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
            <input
              type="number"
              step="0.01"
              className="input-field"
              placeholder="Price"
              required
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
            />
            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                id="available"
                onChange={(e) => setFormData({ ...formData, availability_status: e.target.checked })}
              />
              <label htmlFor="available">Available in Stock</label>
            </div>
          </>
        );
      case 'inventory':
        return (
          <>
            <input
              type="text"
              className="input-field"
              placeholder="Item Name"
              required
              onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
            />
            <input
              type="number"
              className="input-field"
              placeholder="Quantity Available"
              required
              onChange={(e) => setFormData({ ...formData, quantity_available: parseInt(e.target.value) })}
            />
            <input
              type="number"
              className="input-field"
              placeholder="Reorder Level"
              onChange={(e) => setFormData({ ...formData, reorder_level: parseInt(e.target.value) })}
            />
            <input
              type="text"
              className="input-field"
              placeholder="Supplier"
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            />
          </>
        );
      case 'users':
        return (
          <>
            <input
              type="text"
              className="input-field"
              placeholder="Full Name"
              required
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <input
              type="email"
              className="input-field"
              placeholder="Email"
              required
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <select
              className="input-field"
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="customer">Customer</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </>
        );
      default:
        return <p>Orders are usually generated via transactions. Insert not available here.</p>;
    }
  };

  const renderCardContent = (item: any) => {
    switch (activeTable) {
      case 'menu':
        return (
          <>
            <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
              <div className="card-title">{item.item_name}</div>
              <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>₹{item.price}</span>
            </div>
            <p className="card-desc" style={{ marginBottom: '0.5rem' }}>{item.category}</p>
            <div className="flex-between">
              <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {item.availability_status ? (
                  <CheckCircle size={14} color="#10b981" />
                ) : (
                  <XCircle size={14} color="#ef4444" />
                )}
                {item.availability_status ? 'Available' : 'Sold Out'}
              </span>
            </div>
          </>
        );
      case 'inventory':
        return (
          <>
            <div className="card-title">{item.item_name}</div>
            <div style={{ margin: '0.5rem 0', fontSize: '1.2rem' }}>
              <span style={{ color: item.quantity_available <= item.reorder_level ? 'var(--danger)' : 'white' }}>
                {item.quantity_available}
              </span>
              <span style={{ fontSize: '0.8rem', opacity: 0.5 }}> in stock</span>
            </div>
            <p className="card-desc">Supplier: {item.supplier || 'N/A'}</p>
          </>
        );
      case 'users':
        return (
          <>
            <div className="card-title">{item.name}</div>
            <p className="card-desc">{item.email}</p>
            <div className="flex-between">
              <span className="btn" style={{ fontSize: '0.7rem', padding: '2px 8px', background: 'rgba(255,255,255,0.1)' }}>
                {item.role}
              </span>
              <span style={{ opacity: 0.5, fontSize: '0.7rem' }}>{item.phone}</span>
            </div>
          </>
        );
      case 'orders':
        return (
          <>
            <div className="flex-between">
              <div className="card-title">Order #{item.id}</div>
              <span style={{ fontWeight: 'bold' }}>₹{item.total_amount}</span>
            </div>
            <p className="card-desc">Date: {new Date(item.order_date).toLocaleString()}</p>
            <div className={`btn`} style={{
              fontSize: '0.7rem',
              padding: '4px 12px',
              background: item.status === 'completed' ? 'rgba(16,185,129,0.2)' : 'rgba(99,102,241,0.2)',
              color: item.status === 'completed' ? 'var(--accent)' : 'var(--primary)'
            }}>
              Status: {item.status}
            </div>
          </>
        );
    }
  };

  const navItems = [
    { id: 'menu', label: 'Menu', icon: Utensils },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
  ];

  return (
    <AnimatePresence mode="wait">
      {showLanding ? (
        <motion.div
          key="landing"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
        >
          <LandingPage onStart={() => setShowLanding(false)} />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="container"
        >
          <header className="nav">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="logo"
            >
              <span>SmartCanteen</span>
            </motion.div>

            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '5px', borderRadius: '15px' }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.id}
                    whileTap={{ scale: 0.95 }}
                    className={`btn ${activeTable === item.id ? 'btn-primary' : ''}`}
                    style={{ background: activeTable === item.id ? '' : 'transparent', padding: '0.5rem 1rem' }}
                    onClick={() => setActiveTable(item.id as TableName)}
                  >
                    <Icon size={18} />
                    <span className="hide-mobile">{item.label}</span>
                  </motion.button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary" onClick={() => setIsAdding(!isAdding)}>
                {isAdding ? 'Cancel' : <Plus size={20} />}
              </button>
              <button
                className="btn"
                style={{ background: 'rgba(255,255,255,0.1)' }}
                onClick={() => fetchTableData(activeTable)}
              >
                <RefreshCw size={20} className={isRefreshing ? 'animate-spin' : ''} />
              </button>
            </div>
          </header>

          <AnimatePresence>
            {isAdding && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="glass-card"
                style={{ marginBottom: '2rem', overflow: 'hidden' }}
                onSubmit={handleAddItem}
              >
                <h2 style={{ marginBottom: '1.5rem' }}>Add to {activeTable}</h2>
                {renderFormFields()}
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" /> : 'Confirm Add'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <main>
            {loading && data.length === 0 ? (
              <div className="empty-state">
                <Loader2 size={40} className="animate-spin" style={{ margin: '0 auto 1rem' }} />
                <p>Scanning {activeTable}...</p>
              </div>
            ) : (
              <motion.div
                className="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <AnimatePresence mode="popLayout">
                  {data.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="glass-card"
                      whileHover={{ y: -5, borderColor: 'var(--primary)' }}
                    >
                      <div style={{ position: 'relative' }}>
                        {renderCardContent(item)}
                        <motion.button
                          whileHover={{ scale: 1.1, color: '#ef4444' }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDeleteItem(item.id)}
                          className="btn-danger"
                          style={{
                            position: 'absolute',
                            top: '-10px',
                            right: '-10px',
                            padding: '0.4rem',
                            borderRadius: '50%',
                            border: '1px solid rgba(239,68,68,0.2)'
                          }}
                        >
                          <Trash2 size={14} />
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </main>

          <style>{`
            .hide-mobile { display: inline-block; }
            @media (max-width: 600px) {
              .hide-mobile { display: none; }
            }
            .animate-spin { animation: spin 1s linear infinite; }
            @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default App;
