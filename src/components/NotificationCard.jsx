import './NotificationCard.css';

const getTypeStyle = (type) => {
    const styles = {
        new_match: { border: '#FF6B35', bg: '#FFF3EE', emoji: '🎯' },
        deadline_7: { border: '#EF476F', bg: '#FFF0F3', emoji: '⏰' },
        deadline_30: { border: '#FFD166', bg: '#FFFBF0', emoji: '📅' },
        deadline_1: { border: '#EF476F', bg: '#FFF0F3', emoji: '🚨' },
        system: { border: '#2EC4B6', bg: '#E8FAF9', emoji: '💡' },
        reminder: { border: '#9B59B6', bg: '#F8F0FF', emoji: '🔔' },
    };
    return styles[type] || styles.system;
};

export default function NotificationCard({ type = 'system', title, body, time, unread }) {
    const style = getTypeStyle(type);

    return (
        <div className={`notification-card ${unread ? 'notification-card--unread' : ''}`}
            style={{
                borderLeftColor: style.border,
                backgroundColor: unread ? style.bg : '#FFFFFF',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                transition: 'box-shadow 0.2s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'}
        >
            <div className="notification-card__icon" style={{ background: 'transparent', fontSize: '24px', padding: 0 }}>
                {style.emoji}
            </div>
            <div className="notification-card__content">
                <h4 className="notification-card__title" style={{ fontWeight: 'bold', color: '#1A1A2E' }}>{title}</h4>
                <p className="notification-card__body" style={{ color: '#6B7280', marginTop: '4px' }}>{body}</p>
            </div>
            <span className="notification-card__time" style={{ fontSize: '12px', color: '#9CA3AF' }}>{time}</span>
        </div>
    );
}
