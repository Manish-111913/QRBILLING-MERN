import React, { useState, useEffect } from 'react';
import './OrdersPage.css';
import './shared.css';
import { Clock, CheckCircle2, Truck, ChefHat, Package, MapPin, Phone, MessageCircle } from 'lucide-react';

// Simplified adaptive version of Orders tracking screen for web.

const statusSteps = [
  { key: 'preparing', label: 'Preparing', icon: ChefHat, color: '#fbbf24' },
  { key: 'ready', label: 'Ready', icon: Package, color: '#10b981' },
  { key: 'out-for-delivery', label: 'On the way', icon: Truck, color: '#3b82f6' },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2, color: '#22c55e' }
];

export default function OrdersPage() {
  const [order, setOrder] = useState({
    id: 'ORD-2024-001',
    items: ['Crispy Calamari x2', 'Grilled Salmon x1', 'Chocolate Lava Cake x1'],
    total: 44.47,
    orderTime: new Date(Date.now() - 15*60*1000),
    estimatedDelivery: new Date(Date.now() + 25*60*1000),
    currentStatus: 'preparing',
    statusHistory: [ { status: 'preparing', timestamp: new Date(Date.now() - 15*60*1000) } ],
    deliveryAddress: '123 Main Street, Apt 4B, New York, NY 10001',
    contactNumber: '+1 (555) 123-4567'
  });

  useEffect(()=>{
    if (order.currentStatus === 'preparing') {
      const t = setTimeout(()=> {
        setOrder(prev => ({ ...prev, currentStatus: 'ready', statusHistory: [...prev.statusHistory, { status: 'ready', timestamp: new Date() }] }));
      }, 8000);
      return () => clearTimeout(t);
    }
  }, [order.currentStatus]);

  const progress = (status) => {
    const idx = statusSteps.findIndex(s => s.key === status);
    return (idx+1)/statusSteps.length * 100;
  };

  const formatTime = (d) => d.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12:true });
  const etaText = () => { const diff = order.estimatedDelivery.getTime() - Date.now(); const m = Math.ceil(diff/60000); return m>0? `${m} minutes` : 'Arriving soon'; };

  return (
    <div className="qr-orders">
      <div className="qr-orders-head">
        <h2>Order Tracking</h2>
        <span className="order-id">#{order.id}</span>
      </div>
      <div className="qr-status-card qr-surface-card">
        <div className="status-row">
          <div className="status-icon" style={{ background: statusSteps.find(s=>s.key===order.currentStatus)?.color || '#666' }}>
            {React.createElement(statusSteps.find(s=>s.key===order.currentStatus)?.icon || Clock, { size:24, color:'#fff' })}
          </div>
          <div className="status-text">
            <h4>{order.currentStatus.replace(/-/g,' ')}</h4>
            <p>Estimated delivery: {etaText()}</p>
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: progress(order.currentStatus)+'%' }} />
        </div>
      </div>
      <div className="qr-timeline qr-surface-card alt">
        <h3>Order Progress</h3>
        {statusSteps.map((step, idx) => {
          const currentIdx = statusSteps.findIndex(s=>s.key===order.currentStatus);
            const isCompleted = idx <= currentIdx;
            const history = order.statusHistory.find(h=>h.status===step.key);
            return (
              <div key={step.key} className="timeline-item">
                <div className="timeline-icon-wrap">
                  <div className={"timeline-icon" + (isCompleted? ' done':'')} style={isCompleted? { background: step.color, borderColor: step.color } : {}}>
                    {React.createElement(step.icon, { size:16, color: isCompleted ? '#fff' : '#666' })}
                  </div>
                  {idx < statusSteps.length-1 && <div className={"timeline-line" + (isCompleted? ' done':'')}/>}    
                </div>
                <div className="timeline-text">
                  <div className={"label" + (isCompleted? ' done':'')}>{step.label}</div>
                  {history && <div className="time">{formatTime(history.timestamp)}</div>}
                </div>
              </div>
            );
        })}
      </div>

      <div className="qr-order-details qr-surface-card">
        <h3>Order Details</h3>
        <div className="row"><span>Order Time:</span><span>{formatTime(order.orderTime)}</span></div>
        <div className="row items"><span>Items:</span><div>{order.items.map((it,i)=><div key={i}>{it}</div>)}</div></div>
        <div className="row total"><span>Total:</span><span>${order.total.toFixed(2)}</span></div>
      </div>
      <div className="qr-delivery-info qr-surface-card alt">
        <h3>Delivery Information</h3>
        <div className="info-row"><MapPin size={18} /> <span>{order.deliveryAddress}</span></div>
        <div className="info-row"><Phone size={18} /> <span>{order.contactNumber}</span></div>
      </div>

      <div className="qr-action-buttons">
        <button><Phone size={16}/> Call Restaurant</button>
        <button><MessageCircle size={16}/> Live Chat</button>
      </div>
    </div>
  );
}
