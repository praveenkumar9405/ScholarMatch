import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X, Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import Avatar from './Avatar';
import Button from './Button';
import './Navbar.css';

export default function Navbar({ variant = 'landing' }) {
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const isLanding = variant === 'landing';
    const isAdmin = variant === 'admin';
    const { t, i18n } = useTranslation();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (isLanding || !user) return;
        const fetchUnread = async () => {
            try {
                const res = await api.get('/notifications/unread-count');
                setUnreadCount(res.data.count);
            } catch (err) { }
        };
        fetchUnread();
        const interval = setInterval(fetchUnread, 30000);
        return () => clearInterval(interval);
    }, [isLanding, user]);

    const changeLanguage = (e) => {
        i18n.changeLanguage(e.target.value);
    };

    const dashLinks = [
        { to: '/dashboard', label: t('dashboard') },
        { to: '/applications', label: t('applications') },
        { to: '/notifications', label: t('notifications') || 'Notifications' },
    ];

    const adminLinks = [
        { to: '/admin', label: t('dashboard') },
        { to: '/admin/scholarships', label: t('scholarships') },
        { to: '/admin/students', label: t('students') || 'Students' },
    ];

    const landingLinks = [
        { to: '/', label: t('nav_home') },
        { to: '#how-it-works', label: t('nav_how') },
        { to: '#features', label: t('nav_features') },
        { to: '#about', label: t('nav_about') },
    ];

    const links = isAdmin ? adminLinks : isLanding ? landingLinks : dashLinks;

    const handleNavClick = (e, to) => {
        if (to.startsWith('#') && isLanding) {
            e.preventDefault();
            const id = to.replace('#', '');
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            if (menuOpen) setMenuOpen(false);
        }
    };

    return (
        <nav className="navbar">
            <div className="navbar__inner container">
                <Link to={isAdmin ? '/admin' : isLanding ? '/' : '/dashboard'} className="navbar__logo">
                    <span className="logo-scholar">Scholar</span>
                    <span className="logo-match">Match</span>
                    {isAdmin && <span className="admin-badge">ADMIN</span>}
                </Link>

                <div className={`navbar__links hide-mobile`}>
                    {links.map(link => (
                        <Link
                            key={link.to}
                            to={link.to}
                            onClick={(e) => handleNavClick(e, link.to)}
                            className={`navbar__link ${(location.pathname === link.to || location.hash === link.to) ? 'navbar__link--active' : ''}`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                <div className="navbar__right">
                    {isLanding ? (
                        <>
                            <Button variant="ghost" className="hide-mobile" onClick={() => navigate('/login')}>{t('login') || 'Login'}</Button>
                            <Button variant="primary" size="small" onClick={() => navigate('/register')}>Get Started</Button>
                        </>
                    ) : (
                        <>
                            <button className="navbar__bell hide-mobile" onClick={() => navigate('/notifications')}>
                                <Bell size={20} />
                                {unreadCount > 0 && <span className="navbar__bell-badge">{unreadCount}</span>}
                            </button>

                            <div className="navbar__avatar hide-mobile" style={{ position: 'relative' }}>
                                <div
                                    onClick={() => setShowMenu(!showMenu)}
                                    style={{ cursor: 'pointer' }}
                                    title="User Menu"
                                >
                                    <Avatar name={isAdmin ? 'Admin' : (user?.name || 'Student')} size={36} />
                                </div>

                                {showMenu && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '48px', right: 0,
                                        background: 'white',
                                        borderRadius: '12px',
                                        border: '1px solid #EBEBEB',
                                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                                        minWidth: '180px',
                                        zIndex: 1000,
                                        overflow: 'hidden',
                                        animation: 'slideDown 0.2s ease',
                                    }}>
                                        <div style={{ padding: '12px 16px', borderBottom: '1px solid #EBEBEB' }}>
                                            <p style={{ margin: 0, fontWeight: '600', fontSize: '14px', color: '#1A1A2E' }}>
                                                {user?.name}
                                            </p>
                                            <p style={{ margin: 0, fontSize: '12px', color: '#9B9B9B' }}>
                                                {user?.email}
                                            </p>
                                        </div>
                                        <button onClick={() => { setShowMenu(false); navigate('/profile'); }}
                                            style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '14px', color: '#1A1A2E', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            👤 My Profile
                                        </button>
                                        <button onClick={() => { setShowMenu(false); navigate('/profile/edit'); }}
                                            style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '14px', color: '#1A1A2E', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            ✏️ Edit Profile
                                        </button>
                                        <button onClick={() => { setShowMenu(false); navigate('/applications'); }}
                                            style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '14px', color: '#1A1A2E', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            📋 My Applications
                                        </button>
                                        <div style={{ borderTop: '1px solid #EBEBEB' }}>
                                            <button onClick={() => { setShowMenu(false); logout(); navigate('/login'); }}
                                                style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '14px', color: '#EF476F', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                                                🚪 Logout
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                    <select
                        onChange={changeLanguage}
                        value={i18n.language || 'en'}
                        style={{ marginLeft: 16, padding: '4px 8px', borderRadius: 4, border: '1px solid #ccc', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                    >
                        <option value="en">EN</option>
                        <option value="hi">हिंदी</option>
                        <option value="ta">தமிழ்</option>
                    </select>
                    <button className="navbar__hamburger hide-desktop" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {menuOpen && (
                <div className="navbar__mobile-menu">
                    {links.map(link => (
                        <Link key={link.to} to={link.to} className="navbar__mobile-link" onClick={(e) => handleNavClick(e, link.to)}>
                            {link.label}
                        </Link>
                    ))}
                    {isLanding && (
                        <>
                            <Link to="/login" className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>Login</Link>
                            <Link to="/register" className="navbar__mobile-link navbar__mobile-link--cta" onClick={() => setMenuOpen(false)}>Get Started</Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}
