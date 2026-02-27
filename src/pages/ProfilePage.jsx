import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { api } from '../services/api';

const LoadingSpinner = () => (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid #f3f3f3', borderTop: '3px solid #FF6B35', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
);

export default function ProfilePage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showLogoutConfirm,
        setShowLogoutConfirm] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const res = await api.get('/auth/me');
            if (res.success) setProfile(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        setShowLogoutConfirm(true);
    };

    const confirmLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div style={{
            maxWidth: '800px',
            margin: '0 auto',
            padding: '32px 20px',
        }}>

            {/* PROFILE HEADER CARD */}
            <div style={{
                background: 'linear-gradient(135deg, #1A1A2E, #2D2D4E)',
                borderRadius: '20px',
                padding: '40px',
                marginBottom: '24px',
                position: 'relative',
                overflow: 'hidden',
            }}>

                {/* Background decoration */}
                <div style={{
                    position: 'absolute',
                    top: '-40px', right: '-40px',
                    width: '200px', height: '200px',
                    borderRadius: '50%',
                    background: 'rgba(255,107,53,0.1)',
                }} />

                {/* Avatar */}
                <div style={{
                    width: '80px', height: '80px',
                    borderRadius: '50%',
                    background: '#FF6B35',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '32px',
                    fontWeight: '700',
                    color: 'white',
                    marginBottom: '16px',
                    border: '3px solid rgba(255,255,255,0.2)',
                }}>
                    {user?.name?.charAt(0).toUpperCase()}
                </div>

                {/* Name and email */}
                <h1 style={{
                    color: 'white',
                    margin: '0 0 4px',
                    fontSize: '24px',
                    fontWeight: '700',
                }}>
                    {user?.name}
                </h1>
                <p style={{
                    color: '#9B9B9B',
                    margin: '0 0 4px',
                    fontSize: '14px',
                }}>
                    {user?.email}
                </p>
                <p style={{
                    color: '#9B9B9B',
                    margin: '0 0 20px',
                    fontSize: '14px',
                }}>
                    📱 {profile?.mobile || 'Not provided'}
                </p>

                {/* Profile complete badge */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: user?.profile_complete
                        ? 'rgba(6,214,160,0.2)'
                        : 'rgba(255,107,53,0.2)',
                    color: user?.profile_complete
                        ? '#06D6A0' : '#FF6B35',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '13px',
                    fontWeight: '600',
                }}>
                    {user?.profile_complete
                        ? '✅ Profile Complete'
                        : '⚠️ Profile Incomplete'}
                </div>

                {/* Logout button */}
                <button
                    onClick={handleLogout}
                    style={{
                        position: 'absolute',
                        top: '24px', right: '24px',
                        background: 'rgba(239,71,111,0.15)',
                        color: '#EF476F',
                        border: '1px solid rgba(239,71,111,0.3)',
                        borderRadius: '10px',
                        padding: '10px 20px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={e => {
                        e.target.style.background =
                            'rgba(239,71,111,0.25)';
                    }}
                    onMouseLeave={e => {
                        e.target.style.background =
                            'rgba(239,71,111,0.15)';
                    }}
                >
                    🚪 Logout
                </button>
            </div>

            {/* DETAILS GRID */}
            <div style={{
                display: 'grid',
                gridTemplateColumns:
                    'repeat(auto-fit, minmax(340px, 1fr))',
                gap: '16px',
                marginBottom: '24px',
            }}>

                {/* Personal Info Card */}
                <InfoCard title="👤 Personal Information">
                    <InfoRow label="Full Name"
                        value={user?.name} />
                    <InfoRow label="Email"
                        value={user?.email} />
                    <InfoRow label="Mobile"
                        value={profile?.mobile
                            || 'Not provided'} />
                    <InfoRow label="Gender"
                        value={profile?.gender} />
                    <InfoRow label="Date of Birth"
                        value={profile?.dob} />
                    <InfoRow label="Home State"
                        value={profile?.home_state} />
                    <InfoRow label="District"
                        value={profile?.home_district} />
                    <InfoRow label="Background"
                        value={profile?.background} />
                </InfoCard>

                {/* Academic Info Card */}
                <InfoCard title="🎓 Academic Information">
                    <InfoRow label="College"
                        value={profile?.college} />
                    <InfoRow label="University"
                        value={profile?.university} />
                    <InfoRow label="Course"
                        value={profile?.course} />
                    <InfoRow label="Stream"
                        value={profile?.stream} />
                    <InfoRow label="Current Year"
                        value={profile?.current_year
                            ? 'Year ' + profile.current_year
                            : null} />
                    <InfoRow label="CGPA"
                        value={profile?.cgpa} />
                    <InfoRow label="10th Percentage"
                        value={profile?.tenth_percent
                            ? profile.tenth_percent + '%'
                            : null} />
                    <InfoRow label="12th Percentage"
                        value={profile?.twelfth_percent
                            ? profile.twelfth_percent + '%'
                            : null} />
                </InfoCard>

                {/* Family Info Card */}
                <InfoCard title="👨‍👩‍👧 Family Information">
                    <InfoRow label="Caste Category"
                        value={profile?.caste_category} />
                    <InfoRow label="Family Income"
                        value={profile?.family_income} />
                    <InfoRow label="Father Occupation"
                        value={profile?.father_occupation} />
                    <InfoRow label="Mother Occupation"
                        value={profile?.mother_occupation} />
                    <InfoRow label="Siblings"
                        value={profile?.siblings_count} />
                    <InfoRow label="First Generation"
                        value={profile?.first_gen
                            ? 'Yes' : 'No'} />
                    <InfoRow label="Parents Govt Employee"
                        value={profile?.parents_govt_emp
                            ? 'Yes' : 'No'} />
                </InfoCard>

                {/* Special Info Card */}
                <InfoCard title="⭐ Special Categories">
                    <InfoRow label="Disability"
                        value={profile?.has_disability
                            ? 'Yes — ' + (profile?.disability_type
                                || 'Not specified')
                            : 'No'} />
                    <InfoRow label="Sports Level"
                        value={profile?.sports_level} />
                    <InfoRow label="NCC Cadet"
                        value={profile?.is_ncc ? 'Yes' : 'No'} />
                    <InfoRow label="NSS Member"
                        value={profile?.is_nss ? 'Yes' : 'No'} />
                    <InfoRow label="Minority Religion"
                        value={profile?.minority_religion
                            || 'Not applicable'} />
                </InfoCard>
            </div>

            {/* ACTION BUTTONS */}
            <div style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
            }}>
                <button
                    onClick={() => navigate('/profile/edit')}
                    style={{
                        background: '#FF6B35',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        padding: '14px 28px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '15px',
                        flex: 1,
                        minWidth: '160px',
                    }}
                >
                    ✏️ Edit Profile
                </button>

                <button
                    onClick={() => navigate('/dashboard')}
                    style={{
                        background: 'white',
                        color: '#1A1A2E',
                        border: '1.5px solid #EBEBEB',
                        borderRadius: '10px',
                        padding: '14px 28px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '15px',
                        flex: 1,
                        minWidth: '160px',
                    }}
                >
                    🎯 View Scholarships
                </button>

                <button
                    onClick={handleLogout}
                    style={{
                        background: '#FFF0F3',
                        color: '#EF476F',
                        border: '1.5px solid #EF476F',
                        borderRadius: '10px',
                        padding: '14px 28px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '15px',
                        flex: 1,
                        minWidth: '160px',
                    }}
                >
                    🚪 Logout
                </button>
            </div>

            {/* LOGOUT CONFIRMATION MODAL */}
            {showLogoutConfirm && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    animation: 'fadeIn 0.2s ease',
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: '20px',
                        padding: '40px',
                        maxWidth: '400px',
                        width: '90%',
                        textAlign: 'center',
                        animation: 'slideUp 0.3s ease',
                    }}>
                        <div style={{ fontSize: '48px' }}>
                            👋
                        </div>
                        <h2 style={{
                            color: '#1A1A2E',
                            margin: '16px 0 8px',
                        }}>
                            Leaving so soon?
                        </h2>
                        <p style={{
                            color: '#9B9B9B',
                            marginBottom: '28px',
                        }}>
                            You have scholarships waiting!
                            Are you sure you want to logout?
                        </p>
                        <div style={{
                            display: 'flex',
                            gap: '12px',
                        }}>
                            <button
                                onClick={() =>
                                    setShowLogoutConfirm(false)}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    background: 'white',
                                    border: '1.5px solid #EBEBEB',
                                    borderRadius: '10px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                }}
                            >
                                Stay
                            </button>
                            <button
                                onClick={confirmLogout}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    background: '#EF476F',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '10px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                }}
                            >
                                Yes, Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Reusable InfoCard component
function InfoCard({ title, children }) {
    return (
        <div style={{
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #EBEBEB',
            overflow: 'hidden',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}>
            <div style={{
                background: '#FAFAFA',
                padding: '16px 20px',
                borderBottom: '1px solid #EBEBEB',
                fontWeight: '700',
                fontSize: '14px',
                color: '#1A1A2E',
            }}>
                {title}
            </div>
            <div style={{ padding: '16px 20px' }}>
                {children}
            </div>
        </div>
    );
}

// Reusable InfoRow component
function InfoRow({ label, value }) {
    if (!value && value !== 0) return null;
    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 0',
            borderBottom: '1px solid #F5F5F5',
        }}>
            <span style={{
                color: '#9B9B9B',
                fontSize: '13px',
                fontWeight: '500',
            }}>
                {label}
            </span>
            <span style={{
                color: '#1A1A2E',
                fontSize: '13px',
                fontWeight: '600',
                textAlign: 'right',
                maxWidth: '55%',
            }}>
                {value}
            </span>
        </div>
    );
}
