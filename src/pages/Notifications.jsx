import { useState, useEffect } from 'react';
import { Clock, Bell, Gift, AlertTriangle, Settings } from 'lucide-react';
import Navbar from '../components/Navbar';
import MobileNav from '../components/MobileNav';
import NotificationCard from '../components/NotificationCard';
import Button from '../components/Button';
import './Notifications.css';

import { api } from '../services/api';

const filters = ['All', 'Unread', 'Deadlines', 'New Matches', 'Updates'];

export default function Notifications() {
    const [filter, setFilter] = useState('All');
    const [notifs, setNotifs] = useState([]);
    const [loading, setLoading] = useState(true);

    const timeAgo = (dateString) => {
        const now = new Date();
        const date = new Date(dateString);
        const diff = Math.floor((now - date) / 1000);
        if (diff < 60) return 'Just now';
        if (diff < 3600) return Math.floor(diff / 60) + ' minutes ago';
        if (diff < 86400) return Math.floor(diff / 3600) + ' hours ago';
        if (diff < 604800) return Math.floor(diff / 86400) + ' days ago';
        return date.toLocaleDateString('en-IN');
    };

    const getGroupDate = (dateString) => {
        const now = new Date();
        const date = new Date(dateString);
        now.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays <= 7) return 'This Week';
        return 'Earlier';
    };

    const fetchNotifs = async () => {
        try {
            const res = await api.get('/notifications?limit=50');
            const items = res.data.items || res.data.notifications || res.data || [];
            const mapped = items.map(n => ({
                id: n.id,
                type: n.type,
                title: n.title,
                body: n.message || n.title,
                unread: n.is_read === 0,
                time: timeAgo(n.created_at),
                date: getGroupDate(n.created_at)
            }));
            setNotifs(mapped);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifs();
    }, []);

    const handleMarkRead = async () => {
        try {
            await api.put('/notifications/read-all');
            fetchNotifs();
        } catch (e) { }
    };

    const filtered = notifs.filter(n => {
        if (filter === 'All') return true;
        if (filter === 'Unread') return n.unread;
        if (filter === 'Deadlines') return n.type && n.type.startsWith('deadline');
        if (filter === 'New Matches') return n.type === 'new_match';
        if (filter === 'Updates') return n.type === 'status_update' || n.type === 'system' || n.type === 'reminder';
        return true;
    });

    const grouped = {};
    filtered.forEach(n => {
        if (!grouped[n.date]) grouped[n.date] = [];
        grouped[n.date].push(n);
    });

    return (
        <div className="notifications-page">
            <Navbar variant="dashboard" />
            <div className="container" style={{ paddingTop: 24, paddingBottom: 100 }}>
                <div className="notif-header">
                    <h2>Notifications</h2>
                    <Button variant="ghost" size="small" onClick={handleMarkRead}>Mark all read</Button>
                </div>

                <div className="notif-filters">
                    {filters.map(f => (
                        <button key={f} className={`filter-pill ${filter === f ? 'filter-pill--active' : ''}`}
                            onClick={() => setFilter(f)}>
                            {f}
                        </button>
                    ))}
                </div>

                <div className="notif-list">
                    {Object.entries(grouped).map(([date, items]) => (
                        <div key={date} className="notif-group">
                            <span className="text-label">{date}</span>
                            <div className="notif-group__items">
                                {items.map((n, i) => (
                                    <NotificationCard key={i} {...n} />
                                ))}
                            </div>
                        </div>
                    ))}

                    {filtered.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-state__icon">🔔</div>
                            <h3>You're all caught up</h3>
                            <p className="text-small">We'll notify you before every deadline</p>
                        </div>
                    )}
                </div>
            </div>
            <MobileNav />
        </div>
    );
}
