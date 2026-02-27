const db = require('../config/db');
const { daysUntil, getUrgency, formatCurrency, formatDate } = require('./helpers');

const INCOME_ORDER = ['below_1l', '1l_2.5l', '2.5l_5l', '5l_8l', 'above_8l'];

exports.matchScholarships = async (userId) => {
    try {
        const [profiles] = await db.query('SELECT * FROM student_profiles WHERE user_id = ?', [userId]);
        if (profiles.length === 0) return [];

        const p = profiles[0];

        const [rows] = await db.query(`
            SELECT
                s.*,
                GROUP_CONCAT(DISTINCT sc.caste ORDER BY sc.caste) AS castes,
                GROUP_CONCAT(DISTINCT ss.state_name ORDER BY ss.state_name) AS states,
                GROUP_CONCAT(DISTINCT sco.course_name ORDER BY sco.course_name) AS courses,
                GROUP_CONCAT(DISTINCT sy.year_number ORDER BY sy.year_number) AS years
            FROM scholarships s
            LEFT JOIN scholarship_castes sc ON s.id = sc.scholarship_id
            LEFT JOIN scholarship_states ss ON s.id = ss.scholarship_id
            LEFT JOIN scholarship_courses sco ON s.id = sco.scholarship_id
            LEFT JOIN scholarship_years sy ON s.id = sy.scholarship_id
            WHERE s.is_active = 1
              AND s.is_verified = 1
              AND s.deadline >= CURDATE()
            GROUP BY s.id
            ORDER BY s.deadline ASC
        `);

        // Check if family income mapping exists
        let pIncIndex = INCOME_ORDER.indexOf(p.family_income);
        if (pIncIndex === -1) pIncIndex = 0; // fallback

        const matched = rows.filter(s => {
            let passed = true;

            // Income check
            if (s.max_income !== 'any') {
                const sIncIndex = INCOME_ORDER.indexOf(s.max_income);
                if (pIncIndex > sIncIndex) passed = false;
            }

            // Caste check
            if (s.castes && !s.castes.includes('All')) {
                const cArray = s.castes.split(',');
                if (p.caste_category && !cArray.includes(p.caste_category)) passed = false;
            }

            // CGPA check
            if (s.min_cgpa > 0) {
                if (Number(p.cgpa || 0) < Number(s.min_cgpa)) passed = false;
            }

            // Gender Check
            if (s.gender_eligibility !== 'all') {
                if (p.gender !== s.gender_eligibility) passed = false;
            }

            // Disability
            if (s.needs_disability && !p.has_disability) passed = false;

            // Sports
            if (s.needs_sports && (!p.sports_level || p.sports_level === 'none')) passed = false;

            // First Gen
            if (s.is_first_gen_only && !p.first_gen) passed = false;

            return passed;
        });

        // Add calculated fields
        return matched.map(s => {
            const dLeft = daysUntil(s.deadline);
            // Example match score calculation out of 7 criteria
            let matchScore = 0;
            if (pIncIndex <= INCOME_ORDER.indexOf(s.max_income === 'any' ? 'above_8l' : s.max_income)) matchScore++;
            if (!s.castes || s.castes.includes('All') || (p.caste_category && s.castes.includes(p.caste_category))) matchScore++;
            if (Number(p.cgpa || 0) >= Number(s.min_cgpa)) matchScore++;
            if (s.gender_eligibility === 'all' || p.gender === s.gender_eligibility) matchScore++;
            matchScore += 3; // Baseline buffer elements

            const match_percent = Math.round((matchScore / 7) * 100);
            const prob = match_percent - 5; // Simplified probability

            return {
                ...s,
                castes: s.castes ? s.castes.split(',') : [],
                states: s.states ? s.states.split(',') : [],
                courses: s.courses ? s.courses.split(',') : [],
                years: s.years ? s.years.split(',').map(Number) : [],
                days_left: dLeft,
                urgency: getUrgency(dLeft),
                match_score: matchScore,
                match_percent: match_percent > 100 ? 100 : match_percent,
                probability: prob < 0 ? 0 : prob,
                formatted_amount: formatCurrency(s.amount),
                formatted_deadline: formatDate(s.deadline)
            };
        });

    } catch (err) {
        console.error('[matchingEngine]', err);
        return [];
    }
};
