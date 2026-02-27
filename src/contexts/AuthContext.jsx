import { createContext, useContext, useState, useEffect } from 'react';
import { api, auth } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            checkAuth();
        } else {
            setLoading(false);
        }
    }, []);

    const checkAuth = async () => {
        try {
            const response = await api.get('/auth/me');
            if (response.success) {
                setUser(response.data);
                localStorage.setItem('user', JSON.stringify(response.data));
            } else {
                auth.logout();
                setUser(null);
            }
        } catch (err) {
            auth.logout();
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const data = await auth.login(email, password);
        if (data.success) {
            setUser(data.data.user);
        }
        return data;
    };

    const googleLogin = async (credential) => {
        const data = await auth.googleLogin(credential);
        if (data.success) {
            setUser(data.data.user);
        }
        return data;
    };

    const register = async (formData) => {
        const data = await api.post('/auth/register', formData);
        if (data.success) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
            setUser(data.data.user);
        }
        return data;
    };

    const logout = () => {
        setUser(null);
        auth.logout();
    };

    const updateProfile = async (profileData) => {
        const data = await api.put('/auth/profile', profileData);
        if (data.success) {
            const updated = { ...user, profile_complete: true };
            setUser(updated);
            localStorage.setItem('user', JSON.stringify(updated));
        }
        return data;
    };

    const isAdmin = () => {
        return user?.role === 'admin';
    };

    const value = {
        user,
        setUser,
        loading,
        login,
        googleLogin,
        register,
        logout,
        updateProfile,
        isAdmin
    };

    if (loading) {
        return <div className="loading-screen" aria-label="Loading identity...">Loading ScholarMatch...</div>;
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
