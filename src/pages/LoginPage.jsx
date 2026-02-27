import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import Button from '../components/Button';
import InputField from '../components/InputField';
import { useAuth } from '../contexts/AuthContext';
import './AuthPage.css';

export default function LoginPage() {
    const navigate = useNavigate();
    const { login, googleLogin } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await login(email, password);
            if (res.success) {
                const user = res.data.user;
                if (user.role === 'admin') {
                    navigate('/admin');
                } else if (!user.profile_complete) {
                    navigate('/profile');
                } else {
                    navigate('/dashboard');
                }
            }
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setLoading(true);
        setError('');
        try {
            const res = await googleLogin(credentialResponse.credential);
            if (res.success) {
                const user = res.data.user;
                if (user.role === 'admin') {
                    navigate('/admin');
                } else if (!user.profile_complete) {
                    navigate('/profile');
                } else {
                    navigate('/dashboard');
                }
            }
        } catch (err) {
            setError(err.message || 'Google login failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError('Google login was unsuccessful. Please try again.');
    };

    return (
        <div className="auth-page">
            <div className="auth-left hide-mobile">
                <div className="auth-left__content">
                    <Link to="/" className="auth-logo">
                        <span style={{ color: '#FFFFFF' }}>Scholar</span>
                        <span style={{ color: '#FF6B35' }}>Match</span>
                    </Link>
                    <h1 className="auth-left__headline">
                        Welcome back!<br />Your scholarships are waiting.
                    </h1>
                    <p className="auth-left__sub">
                        Login to check your matched scholarships,
                        track applications, and manage deadlines.
                    </p>
                    <div className="auth-benefits">
                        <div className="auth-benefit"><Check size={18} color="#06D6A0" /> 3 deadlines coming up</div>
                        <div className="auth-benefit"><Check size={18} color="#06D6A0" /> 2 new scholarships matched</div>
                        <div className="auth-benefit"><Check size={18} color="#06D6A0" /> 1 application update</div>
                    </div>
                </div>
            </div>

            <div className="auth-right">
                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-form__header">
                        <h2>Login to ScholarMatch</h2>
                        <p className="text-small">Pick up where you left off</p>
                    </div>

                    <div className="auth-form__fields">
                        {error && <div className="form-error" style={{ color: '#FF3B30', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#FF3B3015', borderRadius: '8px', fontSize: '14px' }}>{error}</div>}
                        <InputField label="Email" type="email" placeholder="you@college.edu" name="email" required value={email} onChange={e => setEmail(e.target.value)} disabled={loading} />
                        <InputField label="Password" type="password" placeholder="Enter your password" name="password" required value={password} onChange={e => setPassword(e.target.value)} disabled={loading} />

                        <div className="auth-options">
                            <label className="remember-me">
                                <input type="checkbox" defaultChecked />
                                <span>Remember me</span>
                            </label>
                            <a href="#" className="forgot-link">Forgot Password?</a>
                        </div>
                    </div>

                    <Button variant="primary" fullWidth loading={loading} disabled={loading} type="submit">
                        Login to ScholarMatch
                    </Button>

                    <div className="auth-divider">
                        <span>or</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', margin: '1rem 0' }}>
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                        />
                    </div>

                    <p className="auth-switch">
                        New here? <Link to="/register">Create account</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
