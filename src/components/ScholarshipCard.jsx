import './Badge.css';
import { CategoryBadge, DeadlineBadge } from './Badge';
import { Bookmark, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import './ScholarshipCard.css';

const accentColors = {
    govt: '#4CAF50',
    private: '#9B59B6',
    ngo: '#2EC4B6',
    college: '#3498DB'
};

export default function ScholarshipCard({ scholarship, compact }) {
    const [saved, setSaved] = useState(scholarship.saved || false);
    const [applied, setApplied] = useState(scholarship.application_status === 'applied');
    const navigate = useNavigate();

    const handleApply = async (e) => {
        e.stopPropagation();
        if (applied) return;
        try {
            await api.post('/applications', {
                scholarship_id: scholarship.id,
                status: 'applied',
                applied_date: new Date().toISOString().split('T')[0]
            });
            setApplied(true);
        } catch (err) {
            console.error('Failed to apply directly from card:', err);
            alert('Could not apply to scholarship at this time.');
        }
    };

    const handleSave = async (e) => {
        e.stopPropagation();
        try {
            const newStatus = saved ? 'unsave' : 'saved';
            if (newStatus === 'saved') {
                await api.post('/applications', {
                    scholarship_id: scholarship.id,
                    status: 'saved'
                });
            } else {
                // To safely unsave, we ideally need the exact application ID or a specific endpoint. 
                // Assumed scholarshipDetail uses POST for 'unsave', let's stick to that matching logic.
                await api.post('/applications', {
                    scholarship_id: scholarship.id,
                    status: 'unsave' // We will modify backend or assume it handles it
                });
            }
            setSaved(!saved);
        } catch (err) {
            console.error('Failed to toggle save:', err);
        }
    };

    const amountFormatted = typeof scholarship.amount === 'number' || !isNaN(Number(scholarship.amount))
        ? `Rs. ${Number(scholarship.amount).toLocaleString()}`
        : scholarship.amount;

    let daysLeft = scholarship.daysLeft;
    if (scholarship.deadline) {
        daysLeft = Math.ceil((new Date(scholarship.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    }

    return (
        <div
            className={`scholarship-card ${compact ? 'scholarship-card--compact' : ''}`}
            style={{ borderLeftColor: accentColors[scholarship.category?.toLowerCase()] || accentColors.govt }}
        >
            <div className="scholarship-card__top">
                <CategoryBadge type={scholarship.category?.toLowerCase()} />
                <div className="flex items-center gap-sm">
                    <DeadlineBadge daysLeft={daysLeft} />
                    <button
                        className={`bookmark-btn ${saved ? 'bookmark-btn--active' : ''}`}
                        onClick={handleSave}
                        aria-label={saved ? 'Remove bookmark' : 'Save scholarship'}
                    >
                        <Bookmark size={18} fill={saved ? 'var(--color-primary)' : 'none'} stroke={saved ? 'var(--color-primary)' : 'currentColor'} />
                    </button>
                </div>
            </div>

            <h4 className="scholarship-card__name">{scholarship.name}</h4>
            <p className="scholarship-card__provider">{scholarship.provider}</p>
            <p className="scholarship-card__amount text-number">
                {amountFormatted}
            </p>

            <div className="scholarship-card__divider" />

            <div className="scholarship-card__bottom">
                <span className="scholarship-card__match">
                    <span className="match-dot" />
                    {scholarship.match_percentage ? `${Math.round(scholarship.match_percentage)}%` : (scholarship.match || '6/6')} match
                </span>
                <div className="flex gap-sm">
                    <button className="btn btn-teal-ghost btn-sm" onClick={() => navigate(`/scholarship/${scholarship.id}`)}>
                        Details
                    </button>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={handleApply}
                        disabled={applied}
                    >
                        {applied ? 'Applied' : 'Apply'}
                    </button>
                </div>
            </div>
        </div>
    );
}
