import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { List, LayoutGrid } from 'lucide-react';
import Navbar from '../components/Navbar';
import MobileNav from '../components/MobileNav';
import { StatusBadge, CategoryBadge } from '../components/Badge';
import Button from '../components/Button';
import './Applications.css';

const statusFilters = ['All', 'Saved', 'Applied', 'Pending', 'Received', 'Rejected'];
const accents = { govt: '#4CAF50', private: '#9B59B6', ngo: '#2EC4B6', college: '#3498DB' };

export default function Applications() {
    const [apps, setApps] = useState([]);
    const [stats, setStats] = useState({ total_applied: 0, total_received: 0, total_amount_received: 0, success_rate: 0 });
    const [filter, setFilter] = useState('All');
    const [view, setView] = useState('list');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const [appRes, statRes] = await Promise.all([
                    api.get('/applications'),
                    api.get('/applications/stats')
                ]);
                setApps(appRes.data.items || []);
                setStats(statRes.data || {});
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchApps();
    }, []);

    const filtered = filter === 'All' ? apps : apps.filter(a => a.status === filter.toLowerCase());
    const counts = {};
    statusFilters.forEach(s => {
        counts[s] = s === 'All' ? apps.length : apps.filter(a => a.status === s.toLowerCase()).length;
    });

    if (loading) return <div className="applications-page"><Navbar variant="dashboard" /><div className="container" style={{ paddingTop: 40 }}>Loading your applications...</div></div>;

    return (
        <div className="applications-page">
            <Navbar variant="dashboard" />
            <div className="container" style={{ paddingTop: 24, paddingBottom: 100 }}>
                <h2 style={{ marginBottom: 20 }}>My Applications</h2>

                {/* Summary */}
                <div className="app-summary">
                    <div className="app-summary-pill"><strong>{stats.total_applied || 0}</strong> Applied</div>
                    <div className="app-summary-pill"><strong>{stats.total_received || 0}</strong> Received</div>
                    <div className="app-summary-pill"><strong>Rs. {stats.total_amount_received?.toLocaleString() || 0}</strong> Received</div>
                    <div className="app-summary-pill"><strong>{stats.success_rate || 0}%</strong> Success Rate</div>
                </div>

                {/* Status tabs + view toggle */}
                <div className="app-controls">
                    <div className="status-tabs">
                        {statusFilters.map(s => (
                            <button key={s} className={`status-tab ${filter === s ? 'status-tab--active' : ''}`}
                                onClick={() => setFilter(s)}>
                                {s} <span className="status-tab__count">{counts[s]}</span>
                            </button>
                        ))}
                    </div>
                    <div className="view-toggle">
                        <button className={`view-btn ${view === 'list' ? 'view-btn--active' : ''}`} onClick={() => setView('list')}><List size={18} /></button>
                        <button className={`view-btn ${view === 'board' ? 'view-btn--active' : ''}`} onClick={() => setView('board')}><LayoutGrid size={18} /></button>
                    </div>
                </div>

                {/* List View */}
                {view === 'list' && (
                    <div className="app-list">
                        {filtered.map((a, i) => (
                            <div key={a.id} className="app-row animate-fade-in" style={{ animationDelay: `${i * 40}ms`, borderLeftColor: accents[a.category] }}>
                                <div className="app-row__main">
                                    <h4 className="app-row__name">{a.scholarship_name}</h4>
                                    <span className="text-small">{a.provider}</span>
                                </div>
                                <span className="app-row__amount text-number">
                                    {typeof a.amount === 'number' || !isNaN(Number(a.amount)) ? `Rs. ${Number(a.amount).toLocaleString()}` : a.amount}
                                </span>
                                <StatusBadge status={a.status} />
                                <span className="app-row__date text-small">{new Date(a.created_at).toLocaleDateString()}</span>
                                <Button variant="ghost" size="small" onClick={() => navigate(`/scholarship/${a.scholarship_id}`)}>View</Button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Board View */}
                {view === 'board' && (
                    <div className="kanban-board">
                        {['Saved', 'Applied', 'Pending', 'Received', 'Rejected'].map(col => {
                            const items = apps.filter(a => a.status === col.toLowerCase());
                            return (
                                <div key={col} className="kanban-col">
                                    <div className="kanban-col__header">
                                        <span>{col}</span>
                                        <span className="kanban-count">{items.length}</span>
                                    </div>
                                    {items.map(a => (
                                        <div key={a.id} className="kanban-card" style={{ borderLeftColor: accents[a.category] }}>
                                            <h4 className="kanban-card__name">{a.scholarship_name}</h4>
                                            <span className="text-small">{a.provider}</span>
                                            <span className="kanban-card__amount text-number">
                                                {typeof a.amount === 'number' || !isNaN(Number(a.amount)) ? `Rs. ${Number(a.amount).toLocaleString()}` : a.amount}
                                            </span>
                                        </div>
                                    ))}
                                    {items.length === 0 && <div className="kanban-empty">No items</div>}
                                </div>
                            );
                        })}
                    </div>
                )}

                {filtered.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-state__icon">📋</div>
                        <h3>You haven't applied to anything yet</h3>
                        <p className="text-small">You have 18 scholarships waiting for you</p>
                        <Button onClick={() => navigate('/dashboard')}>Browse Scholarships</Button>
                    </div>
                )}
            </div>
            <MobileNav />
        </div>
    );
}
