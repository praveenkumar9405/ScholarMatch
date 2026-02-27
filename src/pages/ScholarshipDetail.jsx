import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, Calendar, Clock, Users, GraduationCap, CheckCircle, XCircle, Download, Bookmark } from 'lucide-react';
import Navbar from '../components/Navbar';
import MobileNav from '../components/MobileNav';
import { CategoryBadge, DeadlineBadge } from '../components/Badge';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';
import './ScholarshipDetail.css';

// Hardcoded fallbacks removed

const documents = [
    { name: 'Aadhar Card', hint: 'Download from uidai.gov.in', done: false },
    { name: 'Income Certificate', hint: 'Apply at your district office', done: false },
    { name: 'Caste Certificate', hint: 'Available at district magistrate office', done: false },
    { name: '10th Marksheet', hint: 'From your school or board website', done: false },
    { name: '12th Marksheet', hint: 'From your school or board website', done: false },
    { name: 'College Admission Proof', hint: 'Get from your college office', done: false },
    { name: 'Bank Passbook (first page)', hint: 'Photo of first page with details', done: false },
];

const applySteps = [
    { title: 'Create account on National Scholarship Portal', desc: 'Go to scholarships.gov.in and create a new account using your Aadhar number and mobile.' },
    { title: 'Fill the application form', desc: 'Enter your personal, academic, and family details. Most of this is already in your ScholarMatch profile.' },
    { title: 'Upload required documents', desc: 'Scan and upload all 7 documents listed in the Documents tab. PDF format, under 200KB each.' },
    { title: 'Verify and submit', desc: 'Review all details carefully. Once submitted, you cannot edit. You will receive an application number.' },
    { title: 'Institute verification', desc: 'Your college will verify your application. Contact your scholarship cell if it takes more than 7 days.' },
];

const mistakes = [
    'Uploading blurry document scans',
    'Mismatching Aadhar name with bank account name',
    'Forgetting to get institute verification before deadline',
];

export default function ScholarshipDetail() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [tab, setTab] = useState('overview');
    const [data, setData] = useState(null);
    const [docs, setDocs] = useState([]);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);
    const [applySuccess, setApplySuccess] = useState(false);
    const tabs = ['Overview', 'Eligibility', 'Documents', 'How to Apply'];

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const res = await api.get(`/scholarships/${id}`);
                setData(res.data);
                setSaved(res.data.is_saved);
                if (res.data.documents) {
                    setDocs(res.data.documents.map(d => ({
                        name: d.document_name,
                        hint: d.description,
                        done: false
                    })));
                } else {
                    setDocs(documents);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    const handleAction = async (newStatus) => {
        try {
            await api.post('/applications', { scholarship_id: Number(id), status: newStatus });
            if (newStatus === 'saved') setSaved(true);
            alert(`Application marked as ${newStatus} successfully!`);
        } catch (err) {
            alert(err.message || 'Failed to update application');
        }
    };

    const handleApply = async () => {
        try {
            // Step 1: Save or update application as applied
            if (data.application_id) {
                await api.put(
                    '/applications/' + data.application_id,
                    {
                        status: 'applied',
                        applied_date: new Date()
                            .toISOString().split('T')[0],
                    }
                );
            } else {
                const res = await api.post('/applications', {
                    scholarship_id: data.id,
                    status: 'applied',
                    applied_date: new Date()
                        .toISOString().split('T')[0],
                });
                // Store new application_id for future updates
                if (res.success) {
                    setData(prev => ({
                        ...prev,
                        application_id: res.data.id,
                        application_status: 'applied',
                        is_saved: true,
                    }));
                }
            }

            // Step 2: Removed external link redirect per requirements

            // Step 3: Update UI immediately
            setData(prev => ({
                ...prev,
                application_status: 'applied',
                is_saved: true,
            }));

            // Step 4: Show success message
            setApplySuccess(true);
            setTimeout(() => setApplySuccess(false), 3000);

        } catch (err) {
            console.error('Apply failed:', err);
            alert('Failed to submit application. Please try again.');
        }
    };

    const docsReady = docs.filter(d => d.done).length;

    if (loading) return <div className="detail-page"><Navbar variant="dashboard" /><div className="container" style={{ paddingTop: 40 }}>Loading...</div></div>;
    if (!data) return <div className="detail-page"><Navbar variant="dashboard" /><div className="container" style={{ paddingTop: 40 }}>Scholarship not found.</div></div>;

    const daysLeft = data.deadline ? Math.ceil((new Date(data.deadline) - new Date()) / (1000 * 60 * 60 * 24)) : 0;
    const isUrgent = daysLeft <= 7;

    return (
        <div className="detail-page">
            <Navbar variant="dashboard" />
            <div className="container" style={{ paddingTop: 24, paddingBottom: 100 }}>
                <button className="back-btn" onClick={() => navigate('/dashboard')}>
                    <ArrowLeft size={18} /> Back to Dashboard
                </button>

                {/* Hero Card */}
                <div className="detail-hero" style={{ borderLeftColor: '#4CAF50' }}>
                    <div className="detail-hero__top">
                        <div className="detail-hero__provider-info">
                            <div className="provider-logo">{data.provider ? data.provider.substring(0, 3).toUpperCase() : 'SCH'}</div>
                            <span className="text-small">{data.provider}</span>
                        </div>
                        <CategoryBadge type={data.category?.toLowerCase() || 'govt'} />
                    </div>
                    <h1 className="detail-hero__name">{data.name}</h1>
                    <p className="detail-hero__amount text-number">
                        {typeof data.amount === 'number' || !isNaN(Number(data.amount)) ? `Rs. ${Number(data.amount).toLocaleString()}` : data.amount}
                    </p>
                    <p className="text-small" style={{ marginTop: -8, marginBottom: 16 }}>per year, renewable for entire course duration</p>
                    <div className="detail-chips">
                        <div className="detail-chip"><Calendar size={14} /> Deadline: {data.deadline ? new Date(data.deadline).toLocaleDateString() : 'N/A'}</div>
                        {daysLeft >= 0 && (
                            <div className={`detail-chip ${isUrgent ? 'detail-chip--danger' : ''}`}><Clock size={14} /> {daysLeft} days remaining</div>
                        )}
                        <div className="detail-chip"><Users size={14} /> {data.states && data.states.length && !data.states.includes('All') ? data.states.join(', ') : 'Open to All States'}</div>
                        <div className="detail-chip"><GraduationCap size={14} /> {data.courses && data.courses.length && !data.courses.includes('All') ? data.courses.join(', ') : 'All Fields'}</div>
                    </div>

                    <div className="detail-actions hide-mobile" style={{ marginTop: 24, display: 'flex', gap: 12 }}>
                        <Button variant="ghost" onClick={() => handleAction(saved ? 'unsave' : 'saved')}>
                            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
                        </Button>
                        <Button onClick={handleApply} disabled={applySuccess || data.application_status === 'applied'}>
                            {data.application_status === 'applied' || applySuccess ? 'Applied' : 'Apply Now'}
                        </Button>
                    </div>
                </div>

                {/* Match Score */}
                <div className="match-card">
                    <div className="match-card__header">
                        <span className="text-label">Your Eligibility Match</span>
                        <span className="match-score-badge">{data.eligibility ? 'Custom' : '6/6'}</span>
                    </div>
                    <ProgressBar value={100} color="var(--color-success)" />
                </div>

                {/* Tabs */}
                <div className="detail-tabs">
                    {tabs.map(t => (
                        <button key={t} className={`detail-tab ${tab === t.toLowerCase().replace(/ /g, '') ? 'detail-tab--active' : ''}`}
                            onClick={() => setTab(t.toLowerCase().replace(/ /g, ''))}>
                            {t}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="detail-content">
                    {tab === 'overview' && (
                        <div className="animate-fade-in">
                            <p style={{ marginBottom: 24, lineHeight: 1.7 }}>
                                The Central Sector Scheme of Scholarship for College and University students is implemented by the Ministry of Education.
                                Every year, 82,000 fresh scholarships (41,000 for boys and 41,000 for girls) are awarded to meritorious students from
                                low-income families to enable them to pursue higher education. The scholarship amount is directly transferred to the student's bank account.
                            </p>
                            <h4 style={{ marginBottom: 12 }}>Key Highlights</h4>
                            <div className="highlights-list">
                                <div className="highlight-item"><CheckCircle size={16} color="var(--color-success)" /> Direct bank transfer — no middlemen</div>
                                <div className="highlight-item"><CheckCircle size={16} color="var(--color-success)" /> No interview required</div>
                                <div className="highlight-item"><CheckCircle size={16} color="var(--color-success)" /> Results announced within 3 months</div>
                                <div className="highlight-item"><CheckCircle size={16} color="var(--color-success)" /> Renewable for entire duration of course</div>
                                <div className="highlight-item"><CheckCircle size={16} color="var(--color-success)" /> Rs. 20,000 at UG level, Rs. 25,000 at PG level</div>
                            </div>
                        </div>
                    )}

                    {tab === 'eligibility' && (
                        <div className="animate-fade-in">
                            <div className="elig-table">
                                {data.eligibility ? data.eligibility.map((e, i) => (
                                    <div key={i} className="elig-row">
                                        <span className="elig-label">{e.criterion}</span>
                                        <span className="elig-yours">{e.student_value || 'N/A'}</span>
                                        <span className="elig-required">{e.required || 'N/A'}</span>
                                        <span className="elig-status">
                                            {e.passed ? <CheckCircle size={18} color="var(--color-success)" /> : <XCircle size={18} color="var(--color-danger)" />}
                                        </span>
                                    </div>
                                )) : (
                                    <div style={{ padding: 20, textAlign: 'center' }}>No detailed breakdown available yet. Please complete your profile.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {tab === 'documents' && (
                        <div className="animate-fade-in">
                            <h4>Get these ready before applying</h4>
                            <p className="text-small" style={{ margin: '8px 0 16px' }}>{docsReady} of {docs.length} documents ready</p>
                            <ProgressBar value={(docsReady / docs.length) * 100} />
                            <div className="doc-list">
                                {docs.map((d, i) => (
                                    <label key={i} className="doc-item">
                                        <input type="checkbox" checked={d.done} onChange={() => {
                                            const next = [...docs]; next[i] = { ...d, done: !d.done }; setDocs(next);
                                        }} />
                                        <div className="doc-item__content">
                                            <span className={`doc-item__name ${d.done ? 'doc-item__name--done' : ''}`}>{d.name}</span>
                                            <span className="doc-item__hint">{d.hint}</span>
                                        </div>
                                        {d.done && <CheckCircle size={18} color="var(--color-success)" />}
                                    </label>
                                ))}
                            </div>
                            <Button variant="ghost" style={{ marginTop: 16 }}><Download size={16} /> Download Checklist PDF</Button>
                        </div>
                    )}

                    {tab === 'howtoapply' && (
                        <div className="animate-fade-in">
                            <div className="time-pill">⏱ Estimated time: 25 minutes</div>
                            <div className="apply-steps">
                                {applySteps.map((s, i) => (
                                    <div key={i} className="apply-step">
                                        <div className="apply-step__number">{i + 1}</div>
                                        <div className="apply-step__content">
                                            <h4>{s.title}</h4>
                                            <p className="text-small">{s.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mistakes-section">
                                <h4 style={{ marginBottom: 12 }}>Common Mistakes to Avoid</h4>
                                {mistakes.map((m, i) => (
                                    <div key={i} className="mistake-item">
                                        <XCircle size={16} color="var(--color-danger)" /> {m}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sticky bottom bar mobile */}
            <div className="detail-sticky-bar hide-desktop">
                <span className="detail-sticky-amount text-number">
                    {typeof data.amount === 'number' || !isNaN(Number(data.amount)) ? `Rs. ${Number(data.amount).toLocaleString()}` : data.amount}
                </span>
                <div className="flex gap-sm">
                    <Button variant="ghost" size="small" onClick={() => handleAction(saved ? 'unsave' : 'saved')}>
                        <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
                    </Button>
                    <Button size="small" onClick={handleApply} disabled={applySuccess || data.application_status === 'applied'}>
                        {data.application_status === 'applied' || applySuccess ? 'Applied' : 'Apply Now'}
                    </Button>
                </div>
            </div>

            <MobileNav />
        </div>
    );
}
