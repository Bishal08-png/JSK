import { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Search, Eye, EyeOff } from 'lucide-react'

const emptyForm = { name: '', quantity: '', mrp: '', discountPercent: '0', buyingPrice: '0', productType: 'product' }

export default function Inventory() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [showBuyingPrice, setShowBuyingPrice] = useState(false)
  const [activeTab, setActiveTab] = useState('product') // 'product' or 'service'

  const fetch = async () => {
    try { const { data } = await api.get('/products'); setProducts(data) }
    catch { toast.error('Failed to load products') }
  }

  useEffect(() => { fetch() }, [])

  const finalPrice = () => {
    const m = parseFloat(form.mrp) || 0
    const d = parseFloat(form.discountPercent) || 0
    return (m - (m * d) / 100).toFixed(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    // For services, ensure quantity is 0 and discount is 0 if not provided
    const payload = { 
      ...form, 
      productType: activeTab,
      quantity: activeTab === 'service' ? 0 : form.quantity,
      discountPercent: activeTab === 'service' ? 0 : form.discountPercent,
      buyingPrice: activeTab === 'service' ? 0 : form.buyingPrice
    }

    try {
      if (editId) {
        await api.put(`/products/${editId}`, payload)
        toast.success(`${activeTab === 'product' ? 'Product' : 'Service'} updated!`)
      } else {
        await api.post('/products', payload)
        toast.success(`${activeTab === 'product' ? 'Product' : 'Service'} added!`)
      }
      setForm(emptyForm); setEditId(null); setShowForm(false)
      fetch()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving data')
    } finally { setLoading(false) }
  }

  const handleEdit = (p) => {
    setForm({ 
      name: p.name, 
      quantity: p.quantity, 
      mrp: p.mrp, 
      discountPercent: p.discountPercent, 
      buyingPrice: p.buyingPrice || '',
      productType: p.productType || 'product'
    })
    setActiveTab(p.productType || 'product')
    setEditId(p._id); setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this item?')) return
    try { await api.delete(`/products/${id}`); toast.success('Item removed'); fetch() }
    catch { toast.error('Failed to remove item') }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) && 
    (p.productType || 'product') === activeTab
  )
  const fmt = (n) => `₹${Number(n).toFixed(2)}`
  const dateStr = (d) => new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })

  return (
    <div>
      <div className="page-header-row inventory-header-row" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontSize:22, fontWeight:800 }}>Inventory Management</h2>
          <p style={{ color:'var(--text-muted)', fontSize:13 }}>Manage your products and services</p>
        </div>
        <button className="btn btn-primary inventory-add-btn" onClick={() => { setForm(emptyForm); setEditId(null); setShowForm(s => !s) }}>
          <Plus size={16} /> {showForm ? 'Cancel' : `Add ${activeTab === 'product' ? 'Product' : 'Service'}`}
        </button>
      </div>

      {/* Tabs */}
      <div className="inventory-tabs">
        <button 
          className="inventory-tab-btn"
          onClick={() => { setActiveTab('product'); setShowForm(false); setEditId(null); }}
          style={{ 
            color: activeTab === 'product' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom: activeTab === 'product' ? '2px solid var(--accent)' : '2px solid transparent',
          }}
        >
          📦 Physical Products
        </button>
        <button 
          className="inventory-tab-btn"
          onClick={() => { setActiveTab('service'); setShowForm(false); setEditId(null); }}
          style={{ 
            color: activeTab === 'service' ? 'var(--accent)' : 'var(--text-muted)',
            borderBottom: activeTab === 'service' ? '2px solid var(--accent)' : '2px solid transparent',
          }}
        >
          ⚡ Shop Services
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom:24 }}>
          <h3 style={{ fontSize:16, fontWeight:700, marginBottom:20 }}>
            {editId ? `✏️ Edit ${activeTab === 'product' ? 'Product' : 'Service'}` : `➕ Add New ${activeTab === 'product' ? 'Product' : 'Service'}`}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-2 inventory-form-grid">
              <div className="form-group">
                <label className="form-label">{activeTab === 'product' ? 'Product Name' : 'Service Name'} *</label>
                <input className="form-control" placeholder={activeTab === 'product' ? "e.g. Classmate Notebook" : "e.g. Xerox (B&W)"} value={form.name} onChange={set('name')} required />
              </div>
              
              {activeTab === 'product' && (
                <div className="form-group">
                  <label className="form-label">Quantity *</label>
                  <input className="form-control" type="number" min="0" placeholder="e.g. 100" value={form.quantity} onChange={set('quantity')} required />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">{activeTab === 'product' ? 'MRP (₹)' : 'Price per Unit (₹)'} *</label>
                <input className="form-control" type="number" min="0" step="0.01" placeholder="e.g. 50.00" value={form.mrp} onChange={set('mrp')} required />
              </div>

              {activeTab === 'product' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Discount % *</label>
                    <input className="form-control" type="number" min="0" max="100" step="0.01" placeholder="e.g. 10" value={form.discountPercent} onChange={set('discountPercent')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Buying Price (₹)</label>
                    <input className="form-control" type="number" min="0" step="0.01" placeholder="e.g. 35.00" value={form.buyingPrice} onChange={set('buyingPrice')} />
                  </div>
                </>
              )}
            </div>

            {activeTab === 'product' && form.mrp && (
              <div style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.25)', borderRadius:10, padding:'12px 16px', marginBottom:16, display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ fontSize:13, color:'var(--text-muted)' }}>Calculated Final Price:</span>
                <span style={{ fontSize:20, fontWeight:800, color:'var(--accent)' }}>₹{finalPrice()}</span>
              </div>
            )}

            <div className="inventory-form-actions" style={{ display:'flex', gap:10 }}>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Saving...' : editId ? `Update ${activeTab === 'product' ? 'Product' : 'Service'}` : `Add ${activeTab === 'product' ? 'Product' : 'Service'}`}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm) }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="inventory-toolbar">
          <div className="search-bar inventory-search">
            <Search size={16} />
            <input className="form-control" placeholder={`Search ${activeTab}s...`} value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft:38 }} />
          </div>
          {activeTab === 'product' && (
            <button className="btn btn-secondary btn-sm inventory-buying-btn" onClick={() => setShowBuyingPrice(!showBuyingPrice)}>
              {showBuyingPrice ? <EyeOff size={16} /> : <Eye size={16} />}
              {showBuyingPrice ? 'Hide Buying Price' : 'Show Buying Price'}
            </button>
          )}
        </div>
        
        {filtered.length === 0 ? (
          <p style={{ color:'var(--text-muted)', fontSize:14, textAlign:'center', padding:'32px 0' }}>
            {search ? `No ${activeTab}s found.` : `No ${activeTab}s added yet. Click "Add ${activeTab === 'product' ? 'Product' : 'Service'}" to get started.`}
          </p>
        ) : (
          <>
            <div className="table-wrap inventory-table-desktop">
              <table>
                <thead>
                  {activeTab === 'product' ? (
                    <tr><th>Product Name</th><th>Qty</th><th>MRP</th><th>Discount</th>{showBuyingPrice && <th>Buying Price</th>}<th>Final Price</th><th>Date Added</th><th>Actions</th></tr>
                  ) : (
                    <tr><th>Service Name</th><th>Price per Unit</th><th>Date Added</th><th>Actions</th></tr>
                  )}
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p._id}>
                      <td style={{ fontWeight:600 }}>{p.name}</td>
                      {activeTab === 'product' ? (
                        <>
                          <td>
                            <span className={`badge ${p.quantity === 0 ? 'badge-danger' : p.quantity < 10 ? 'badge-warning' : 'badge-success'}`}>
                              {p.quantity}
                            </span>
                          </td>
                          <td style={{ color:'var(--text-muted)', textDecoration:'line-through' }}>{fmt(p.mrp)}</td>
                          <td><span className="badge badge-warning">{p.discountPercent}% OFF</span></td>
                          {showBuyingPrice && <td style={{ color:'var(--text-muted)' }}>{fmt(p.buyingPrice || 0)}</td>}
                          <td style={{ color:'var(--accent)', fontWeight:700 }}>{fmt(p.finalPrice)}</td>
                        </>
                      ) : (
                        <td style={{ color:'var(--accent)', fontWeight:700 }}>{fmt(p.mrp)}</td>
                      )}
                      <td style={{ color:'var(--text-muted)', fontSize:12 }}>{dateStr(p.dateAdded)}</td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(p)} title="Edit"><Pencil size={13} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)} title="Delete"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="inventory-cards-mobile">
              {filtered.map(p => (
                <div key={p._id} className="inventory-mobile-card">
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:10 }}>
                    <div style={{ fontWeight:700, fontSize:15, color:'var(--text)', wordBreak:'break-word', flex:1 }}>
                      {p.name}
                    </div>
                    {activeTab === 'product' ? (
                      <span className={`badge ${p.quantity === 0 ? 'badge-danger' : p.quantity < 10 ? 'badge-warning' : 'badge-success'}`} style={{ flexShrink:0 }}>
                        {p.quantity === 0 ? 'Out of Stock' : `Qty: ${p.quantity}`}
                      </span>
                    ) : (
                      <span className="badge badge-purple" style={{ flexShrink:0 }}>Service</span>
                    )}
                  </div>

                  {activeTab === 'product' ? (
                    <div style={{ display:'flex', alignItems:'center', flexWrap:'wrap', gap:8 }}>
                      <span style={{ color:'var(--accent)', fontWeight:800, fontSize:16 }}>{fmt(p.finalPrice)}</span>
                      <span style={{ color:'var(--text-muted)', textDecoration:'line-through', fontSize:13 }}>{fmt(p.mrp)}</span>
                      <span className="badge badge-warning">{p.discountPercent}% OFF</span>
                      {showBuyingPrice && (
                        <span style={{ color:'var(--text-muted)', fontSize:12, marginLeft:'auto' }}>
                          Buy: {fmt(p.buyingPrice || 0)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div style={{ color:'var(--accent)', fontWeight:800, fontSize:16 }}>
                      {fmt(p.mrp)} <span style={{ fontSize:12, fontWeight:500, color:'var(--text-muted)' }}>/ unit</span>
                    </div>
                  )}

                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8, paddingTop:8, borderTop:'1px solid var(--border)' }}>
                    <span style={{ color:'var(--text-muted)', fontSize:12 }}>Added {dateStr(p.dateAdded)}</span>
                    <div style={{ display:'flex', gap:8 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(p)} title="Edit">
                        <Pencil size={13} /> Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)} title="Delete">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}


