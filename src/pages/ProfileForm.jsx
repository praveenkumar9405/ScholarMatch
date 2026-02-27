import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { User, GraduationCap, Users, Award, Check } from 'lucide-react';
import Button from '../components/Button';
import InputField from '../components/InputField';
import ProgressBar from '../components/ProgressBar';
import Navbar from '../components/Navbar';
import MobileNav from '../components/MobileNav';
import './ProfileForm.css';

const stepsMeta = [
    { icon: <User size={22} />, label: 'Personal', title: 'Personal Information', sub: 'This helps us find scholarships in your region' },
    { icon: <GraduationCap size={22} />, label: 'Academic', title: 'Academic Information', sub: 'This helps us find more scholarships for you' },
    { icon: <Users size={22} />, label: 'Family', title: 'Family Details', sub: 'Many scholarships are income-based' },
    { icon: <Award size={22} />, label: 'Special', title: 'Special Categories', sub: 'Tell us anything that makes you unique' },
];

const states = ['Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal'];
const categories = ['General', 'OBC', 'SC', 'ST', 'EWS'];
const religions = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'];

export default function ProfileForm() {
    const navigate = useNavigate();
    const { user, updateProfile } = useAuth();
    const formRef = useRef();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const isEdit = user?.profile_complete;
    const progress = isEdit ? 100 : ((step + 1) / stepsMeta.length) * 100;

    const handleNext = async () => {
        setError(null);
        const fd = new FormData(formRef.current);

        if (!isEdit) {
            if (step === 0 && (!fd.get('name') || !fd.get('dob') || !fd.get('gender') || !fd.get('state') || !fd.get('district'))) {
                setError('Please fill in all mandatory fields to continue.');
                return;
            } else if (step === 1 && (!fd.get('education') || !fd.get('field') || !fd.get('college') || !fd.get('year') || !fd.get('marks10') || !fd.get('marks12'))) {
                setError('Please fill in all mandatory fields to continue.');
                return;
            } else if (step === 2 && (!fd.get('income') || !fd.get('category') || !fd.get('religion') || !fd.get('occupation'))) {
                setError('Please fill in all mandatory fields to continue.');
                return;
            }

            if (step < stepsMeta.length - 1) {
                setStep(step + 1);
                return;
            }
        }

        setLoading(true);

        try {
            const yearMap = { '1st Year': 1, '2nd Year': 2, '3rd Year': 3, '4th Year': 4, '5th Year': 5 };
            const incMap = {
                'Below Rs. 1,00,000': 'below_1l',
                'Rs. 1,00,000 - 2,50,000': '1l_2.5l',
                'Rs. 2,50,000 - 5,00,000': '2.5l_5l',
                'Rs. 5,00,000 - 8,00,000': '5l_8l',
                'Above Rs. 8,00,000': 'above_8l'
            };

            const payload = {
                college: fd.get('college') || 'Unknown',
                course: fd.get('field') || 'Unknown',
                current_year: yearMap[fd.get('year')] || 1,
                cgpa: Number(fd.get('marks12')) / 9.5 || 0,
                tenth_percent: Number(fd.get('marks10')) || 0,
                twelfth_percent: Number(fd.get('marks12')) || 0,
                home_state: fd.get('state'),
                home_district: fd.get('district'),
                caste_category: fd.get('category'),
                family_income: incMap[fd.get('income')] || 'below_1l',
                father_occupation: fd.get('occupation') || 'Unknown',
                dob: fd.get('dob'),
                gender: fd.get('gender') ? fd.get('gender').toLowerCase() : 'other',
                first_gen: fd.get('firstgen') === 'yes' ? 1 : 0,
                has_disability: fd.get('disability') === 'yes' ? 1 : 0,
                minority_religion: fd.get('minority') === 'yes' ? 1 : 0,
                sports_level: fd.get('achievements') || 'none',
            };

            const res = await updateProfile(payload);
            if (res.success) {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.message || 'Failed to complete profile.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="profile-page">
            <Navbar variant="landing" />
            <div className="container-form" style={{ paddingTop: 40, paddingBottom: 80 }}>
                {/* Step dots */}
                {!isEdit && (
                    <div className="profile-steps">
                        {stepsMeta.map((s, i) => (
                            <div key={i} className="profile-step-dot-group">
                                <div className={`profile-step-dot ${i < step ? 'profile-step-dot--done' : i === step ? 'profile-step-dot--active' : ''}`}>
                                    {i < step ? <Check size={16} /> : i + 1}
                                </div>
                                <span className={`profile-step-label ${i === step ? 'profile-step-label--active' : ''}`}>{s.label}</span>
                                {i < stepsMeta.length - 1 && <div className={`profile-step-line ${i < step ? 'profile-step-line--done' : ''}`} />}
                            </div>
                        ))}
                    </div>
                )}

                <div className="profile-progress-info">
                    <span>{isEdit ? 'Edit Profile' : `Step ${step + 1} of ${stepsMeta.length} — ${stepsMeta[step].title}`}</span>
                    <span className="text-orange">{Math.round(progress)}% complete</span>
                </div>
                <ProgressBar value={progress} />

                <div className="profile-form-header">
                    <div className="profile-form-icon">{isEdit ? <User size={22} /> : stepsMeta[step].icon}</div>
                    <h2 style={{ fontSize: 'var(--fs-h2)' }}>{isEdit ? 'Your Profile' : stepsMeta[step].title}</h2>
                    <p className="text-small">{isEdit ? 'Update your information below to find better matched scholarships.' : stepsMeta[step].sub}</p>
                </div>

                {isEdit && (
                    <div className="autosave-indicator">
                        <Check size={14} /> Profile is complete
                    </div>
                )}

                {error && <div className="form-error" style={{ color: '#FF3B30', marginTop: '1rem', padding: '0.75rem', backgroundColor: '#FF3B3015', borderRadius: '8px', fontSize: '14px' }}>{error}</div>}

                <form className="profile-fields" ref={formRef} onSubmit={(e) => { e.preventDefault(); if (isEdit) handleNext(); }}>
                    <div style={{ display: (isEdit || step === 0) ? 'block' : 'none', marginBottom: isEdit ? 24 : 0 }}>
                        {isEdit && <h3>Personal</h3>}
                        <InputField label="Full Name" placeholder="Ravi Kumar" name="name" defaultValue={user?.name || ''} required />
                        <InputField label="Date of Birth" type="date" name="dob" defaultValue={user?.dob ? new Date(user.dob).toISOString().split('T')[0] : ''} required />
                        <InputField label="Gender" type="select" options={['Male', 'Female', 'Other']} name="gender" placeholder="Select gender" defaultValue={user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : ''} required />
                        <InputField label="State" type="select" options={states} name="state" placeholder="Select state" defaultValue={user?.home_state} required />
                        <InputField label="District" placeholder="Enter your district" name="district" defaultValue={user?.home_district} required />
                    </div>
                    <div style={{ display: (isEdit || step === 1) ? 'block' : 'none', marginBottom: isEdit ? 24 : 0 }}>
                        {isEdit && <h3>Academic</h3>}
                        <InputField label="Current Education Level" type="select" options={['10th Pass', '12th Pass', 'Undergraduate', 'Postgraduate', 'PhD']} name="education" placeholder="Select level" defaultValue="Undergraduate" required />
                        <InputField label="Field of Study" type="select" options={['Engineering', 'Medical', 'Arts', 'Commerce', 'Science', 'Law', 'Other']} name="field" placeholder="Select field" defaultValue={user?.course} required />
                        <InputField label="College/Institute Name" placeholder="IIT Bombay" name="college" defaultValue={user?.college} required />
                        <InputField label="Year of Study" type="select" options={['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year']} name="year" placeholder="Select year" defaultValue={user?.current_year ? `${user.current_year}${['st', 'nd', 'rd', 'th', 'th'][user.current_year - 1]} Year` : ''} required />
                        <InputField label="10th Marks (%)" placeholder="85" name="marks10" defaultValue={user?.tenth_percent} required />
                        <InputField label="12th Marks (%)" placeholder="78" name="marks12" defaultValue={user?.twelfth_percent} required />
                    </div>
                    <div style={{ display: (isEdit || step === 2) ? 'block' : 'none', marginBottom: isEdit ? 24 : 0 }}>
                        {isEdit && <h3>Family</h3>}
                        <InputField label="Annual Family Income" type="select" options={['Below Rs. 1,00,000', 'Rs. 1,00,000 - 2,50,000', 'Rs. 2,50,000 - 5,00,000', 'Rs. 5,00,000 - 8,00,000', 'Above Rs. 8,00,000']} name="income" placeholder="Select range" defaultValue={user?.family_income ? (user.family_income === 'below_1l' ? 'Below Rs. 1,00,000' : 'Rs. 1,00,000 - 2,50,000') : ''} required />
                        <InputField label="Category" type="select" options={categories} name="category" placeholder="Select category" defaultValue={user?.caste_category} required />
                        <InputField label="Religion" type="select" options={religions} name="religion" placeholder="Select religion" defaultValue="Hindu" required />
                        <InputField label="Parent/Guardian Occupation" placeholder="Farmer, Teacher, etc." name="occupation" defaultValue={user?.father_occupation} required />
                        <div className="radio-group">
                            <span className="input-label">Are you first generation graduate?</span>
                            <div className="radio-pills">
                                <label className={`radio-pill ${user?.first_gen ? 'radio-pill--active' : ''}`}><input type="radio" name="firstgen" value="yes" defaultChecked={user?.first_gen} />Yes</label>
                                <label className={`radio-pill ${!user?.first_gen ? 'radio-pill--active' : ''}`}><input type="radio" name="firstgen" value="no" defaultChecked={!user?.first_gen} />No</label>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: (isEdit || step === 3) ? 'block' : 'none' }}>
                        {isEdit && <h3>Special Categories</h3>}
                        <div className="radio-group">
                            <span className="input-label">Do you have a disability?</span>
                            <div className="radio-pills">
                                <label className={`radio-pill ${user?.has_disability ? 'radio-pill--active' : ''}`}><input type="radio" name="disability" value="yes" defaultChecked={user?.has_disability} />Yes</label>
                                <label className={`radio-pill ${!user?.has_disability ? 'radio-pill--active' : ''}`}><input type="radio" name="disability" value="no" defaultChecked={!user?.has_disability} />No</label>
                            </div>
                        </div>
                        <div className="radio-group">
                            <span className="input-label">Are you from a minority community?</span>
                            <div className="radio-pills">
                                <label className={`radio-pill ${user?.minority_religion ? 'radio-pill--active' : ''}`}><input type="radio" name="minority" value="yes" defaultChecked={user?.minority_religion} />Yes</label>
                                <label className={`radio-pill ${!user?.minority_religion ? 'radio-pill--active' : ''}`}><input type="radio" name="minority" value="no" defaultChecked={!user?.minority_religion} />No</label>
                            </div>
                        </div>
                        <InputField label="Any sports/cultural achievements?" placeholder="State-level athlete, etc." name="achievements" defaultValue={user?.sports_level} />
                        <InputField label="Any other relevant information" placeholder="Anything else we should know..." name="other" />
                    </div>
                </form>

                {/* Nav buttons */}
                <div className="profile-nav-buttons">
                    {(!isEdit && step > 0) ? (
                        <Button variant="ghost" onClick={() => setStep(step - 1)}>← Previous</Button>
                    ) : <div />}
                    {(!isEdit && step < stepsMeta.length - 1) ? (
                        <Button onClick={handleNext}>Next Step →</Button>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <Button onClick={handleNext} loading={loading} fullWidth style={{ height: 56 }}>
                                {loading ? 'Saving updates...' : (isEdit ? 'Save Changes' : 'Find My Scholarships')}
                            </Button>
                            {!isEdit && <span className="text-small" style={{ marginTop: 8 }}>We'll match you in seconds</span>}
                        </div>
                    )}
                </div>
            </div>
            <MobileNav />
        </div>
    );
}
