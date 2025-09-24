import React, { useState, useMemo } from 'react';
import './MenuPage.css';
import './shared.css';
import { Search, Filter, Clock, Star, Plus, Minus, X, TrendingUp, Heart, Tag, DollarSign, Timer } from 'lucide-react';

// Web-adapted version of the Expo Menu screen.
// Replaces React Native components with standard HTML elements and CSS classes.

const initialItems = [
  { id: '1', name: 'Crispy Calamari', description: 'Tender calamari, lightly battered and fried, served with a zesty marinara sauce.', price: 12.99, image: 'https://images.pexels.com/photos/3026805/pexels-photo-3026805.jpeg?auto=compress&cs=tinysrgb&w=400', category: 'Starters', prepTime: 8, isAvailable: true, isTrending: true, isLiked: true, hasOffer: false, rating: 4.8, customizations: ['Spicy', 'Extra crispy', 'No sauce'], recommendations: ['Garlic Bread', 'Caesar Salad'] },
  { id: '2', name: 'Grilled Salmon', description: 'Fresh salmon fillet, grilled to perfection, served with roasted vegetables and a lemon-dill sauce.', price: 18.50, image: 'https://images.pexels.com/photos/842571/pexels-photo-842571.jpeg?auto=compress&cs=tinysrgb&w=400', category: 'Main Course', prepTime: 15, isAvailable: true, isTrending: false, isLiked: true, hasOffer: true, rating: 4.9, customizations: ['Medium rare', 'Well done', 'Extra vegetables'], recommendations: ['White Rice', 'Steamed Broccoli'] },
  { id: '3', name: 'Truffle Pasta', description: 'Fresh fettuccine with wild mushrooms, truffle oil, and parmesan cheese.', price: 16.75, image: 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=400', category: 'Main Course', prepTime: 12, isAvailable: false, isTrending: true, isLiked: false, hasOffer: false, rating: 4.6, customizations: ['Extra truffle', 'No mushrooms', 'Gluten-free'], recommendations: ['Caesar Salad', 'Garlic Bread'] },
  { id: '4', name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with a molten chocolate center, served with vanilla ice cream.', price: 9.50, image: 'https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=400', category: 'Desserts', prepTime: 10, isAvailable: true, isTrending: true, isLiked: true, hasOffer: false, rating: 4.7, customizations: ['Extra ice cream', 'No ice cream', 'Berry sauce'], recommendations: ['Espresso', 'Cappuccino'] },
];

const categories = ['All', 'Starters', 'Main Course', 'Desserts', 'Drinks'];
const filterDefs = [
  { id: 'trending', name: 'Trending', icon: TrendingUp },
  { id: 'liked', name: 'Most Liked', icon: Heart },
  { id: 'offers', name: 'Offers', icon: Tag },
  { id: 'price', name: 'Price', icon: DollarSign },
  { id: 'time', name: 'Prep Time', icon: Timer },
];

export default function MenuPage({ onSelectAdd, onQuantityChange, quantities = {} }) {
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('All');
  const [filters, setFilters] = useState([]);
  const [localQuantities, setLocalQuantities] = useState(quantities);
  // Sync when parent changes (e.g., cart modifications from CartPage)
  React.useEffect(()=>{ setLocalQuantities(quantities); }, [quantities]);
  const [modalItem, setModalItem] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [recommendation, setRecommendation] = useState(null);

  const toggleFilter = (id) => {
    setFilters(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const updateQty = (id, change) => {
    setLocalQuantities(prev => {
      const next = { ...prev, [id]: Math.max(0, (prev[id] || 0) + change) };
      const item = initialItems.find(i=>i.id===id);
      if (item && onQuantityChange) onQuantityChange(item, next[id]);
      return next;
    });
  };

  const filtered = useMemo(() => {
    return initialItems.filter(item => {
      if (category !== 'All' && item.category !== category) return false;
      if (searchText && !item.name.toLowerCase().includes(searchText.toLowerCase())) return false;
      if (filters.includes('trending') && !item.isTrending) return false;
      if (filters.includes('liked') && !item.isLiked) return false;
      if (filters.includes('offers') && !item.hasOffer) return false;
      return true;
    }).sort((a,b) => {
      if (filters.includes('price')) return a.price - b.price;
      if (filters.includes('time')) return a.prepTime - b.prepTime;
      return 0;
    });
  }, [searchText, category, filters]);

  const handleOpen = (item) => {
    if (!item.isAvailable) { alert('Item unavailable today.'); return; }
    setModalItem(item);
    if (item.recommendations?.length) {
      setRecommendation(item.recommendations.join(' & '));
      setTimeout(() => setRecommendation(null), 3000);
    }
  };

  return (
    <div className="qr-menu-container">
      <div className="qr-header"><h2>QR Billing Menu</h2></div>
      <div className="qr-search-bar">
        <Search size={18} />
        <input value={searchText} onChange={e=>setSearchText(e.target.value)} placeholder="Search for food" />
        <button className="qr-filter-toggle" onClick={()=>setShowFilters(s=>!s)}>
          <Filter size={18} color="#fbbf24" />
        </button>
      </div>

      {showFilters && (
        <div className="qr-filters">
          {filterDefs.map(f => {
            const Icon = f.icon; const active = filters.includes(f.id);
            return (
              <button key={f.id} onClick={()=>toggleFilter(f.id)} className={"qr-filter-chip" + (active? ' active':'')}>
                <Icon size={14} /> {f.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="qr-categories">
        {categories.map(c => (
          <button key={c} onClick={()=>setCategory(c)} className={"qr-cat" + (category===c? ' active':'')}>{c}</button>
        ))}
      </div>

      <div className="qr-grid">
        {filtered.map(item => (
          <div key={item.id} className={"qr-item" + (!item.isAvailable? ' unavailable':'')} onClick={() => handleOpen(item)}>
            <div className="qr-img-wrap">
              <img src={item.image} alt={item.name} />
              <div className="qr-badge time"><Clock size={10} /> {item.prepTime}m</div>
              {item.hasOffer && <div className="qr-badge offer">Offer</div>}
              {!item.isAvailable && <div className="qr-overlay">Empty</div>}
            </div>
            <div className="qr-info">
              <h4>{item.name}</h4>
              <p>{item.description}</p>
              <div className="qr-footer-line">
                <span className="price">${item.price}</span>
                <span className="rating"><Star size={12} fill="#fbbf24" color="#fbbf24" /> {item.rating}</span>
              </div>
              <div className="qr-qty">
                <button onClick={(e)=>{e.stopPropagation(); item.isAvailable && updateQty(item.id,-1);}} disabled={!item.isAvailable}><Minus size={14}/></button>
                <span>{localQuantities[item.id]||0}</span>
                <button onClick={(e)=>{e.stopPropagation(); item.isAvailable && updateQty(item.id,1);}} disabled={!item.isAvailable}><Plus size={14}/></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalItem && (
        <div className="qr-modal-backdrop" onClick={()=>setModalItem(null)}>
          <div className="qr-modal" onClick={e=>e.stopPropagation()}>
            <div className="qr-modal-head">
              <h3>{modalItem.name}</h3>
              <button onClick={()=>setModalItem(null)}><X size={20} /></button>
            </div>
            <img src={modalItem.image} alt={modalItem.name} className="qr-modal-img" />
            <p>{modalItem.description}</p>
            <h5>Customizations</h5>
            <ul className="qr-customizations">
              {modalItem.customizations?.map((c,i)=>(<li key={i}>{c}</li>))}
            </ul>
            <div className="qr-modal-footer">
              <div className="modal-price">${modalItem.price}</div>
              <button className="add-btn" onClick={()=>{ updateQty(modalItem.id,1); onSelectAdd && onSelectAdd(modalItem); setModalItem(null); }}> <Plus size={16}/> Add to Cart</button>
            </div>
          </div>
        </div>
      )}

      {recommendation && (
        <div className="qr-recommend">
          Perfect Combo! Try {recommendation} with this item!
        </div>
      )}
    </div>
  );
}
