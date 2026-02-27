const db = require('../config/db');
const { matchScholarships } = require('../utils/matchingEngine');
const { successResponse, errorResponse } = require('../utils/helpers');

exports.getMatchedScholarships = async (req, res) => {
    try {
        const { category, sort, search, page = 1, limit = 10 } = req.query;

        // Check if profile is complete
        const [profiles] = await db.query('SELECT * FROM student_profiles WHERE user_id = ?', [req.user.id]);

        if (profiles.length === 0) {
            return successResponse(res, {
                scholarships: [],
                total: 0,
                total_amount: 0,
                matched_count: 0,
                page: 1,
                pages: 0
            }, 'Complete your profile to see matched scholarships');
        }

        let matched = await matchScholarships(req.user.id);

        if (category) {
            matched = matched.filter(s => s.category === category);
        }

        if (search) {
            const lowerSearch = search.toLowerCase();
            matched = matched.filter(s =>
                s.name.toLowerCase().includes(lowerSearch) ||
                s.provider.toLowerCase().includes(lowerSearch)
            );
        }

        if (sort) {
            if (sort === 'deadline') {
                matched.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
            } else if (sort === 'amount') {
                matched.sort((a, b) => b.amount - a.amount);
            } else if (sort === 'match_score') {
                matched.sort((a, b) => b.match_percent - a.match_percent);
            }
        }

        const [applications] = await db.query(
            'SELECT scholarship_id, status FROM applications WHERE user_id = ?',
            [req.user.id]
        );

        const appMap = {};
        applications.forEach(a => {
            appMap[a.scholarship_id] = a.status;
        });

        matched = matched.map(s => ({
            ...s,
            is_saved: !!appMap[s.id],
            application_status: appMap[s.id] || null
        }));

        const total = matched.length;
        const pageNum = Number(page);
        const limitNum = Number(limit);
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = pageNum * limitNum;

        const paginated = matched.slice(startIndex, endIndex);
        const total_amount = matched.reduce((sum, s) => sum + Number(s.amount), 0);

        return successResponse(res, {
            scholarships: paginated,
            total,
            total_amount,
            matched_count: total,
            page: pageNum,
            pages: Math.ceil(total / limitNum)
        }, 'Matched scholarships fetched');

    } catch (err) {
        console.error('[getMatchedScholarships]', err);
        return errorResponse(res, 'Server error', 500);
    }
};

exports.getScholarshipById = async (req, res) => {
    try {
        const [scholarships] = await db.query('SELECT * FROM scholarships WHERE id = ?', [req.params.id]);
        if (scholarships.length === 0) {
            return errorResponse(res, 'Scholarship not found', 404);
        }

        const s = scholarships[0];

        const [docs] = await db.query('SELECT * FROM scholarship_documents WHERE scholarship_id = ?', [s.id]);
        const [castes] = await db.query('SELECT caste FROM scholarship_castes WHERE scholarship_id = ?', [s.id]);
        const [states] = await db.query('SELECT state_name FROM scholarship_states WHERE scholarship_id = ?', [s.id]);
        const [courses] = await db.query('SELECT course_name FROM scholarship_courses WHERE scholarship_id = ?', [s.id]);
        const [years] = await db.query('SELECT year_number FROM scholarship_years WHERE scholarship_id = ?', [s.id]);

        const related = {
            documents: docs,
            castes: castes.map(c => c.caste),
            states: states.map(st => st.state_name),
            courses: courses.map(c => c.course_name),
            years: years.map(y => y.year_number)
        };

        const [profiles] = await db.query('SELECT * FROM student_profiles WHERE user_id = ?', [req.user.id]);
        let eligibility_breakdown = [];

        if (profiles.length > 0) {
            const p = profiles[0];
            const cList = related.castes.length ? related.castes : ['All'];
            const passedCaste = cList.includes('All') || cList.includes(p.caste_category);

            eligibility_breakdown.push({
                label: "Caste Category",
                required: cList.join(', '),
                yours: p.caste_category || 'N/A',
                passed: passedCaste
            });

            const incomeMap = {
                'below_1l': 1,
                '1l_2.5l': 2,
                '2.5l_5l': 3,
                '5l_8l': 4,
                'above_8l': 5
            };
            const sInc = incomeMap[s.max_income] || 5;
            const pInc = incomeMap[p.family_income] || 5;
            const passedIncome = s.max_income === 'any' || pInc <= sInc;

            eligibility_breakdown.push({
                label: "Family Income",
                required: s.max_income === 'any' ? 'Any' : s.max_income,
                yours: p.family_income || 'N/A',
                passed: passedIncome
            });

            if (s.min_cgpa > 0) {
                eligibility_breakdown.push({
                    label: "Min CGPA",
                    required: s.min_cgpa.toString(),
                    yours: p.cgpa ? p.cgpa.toString() : '0',
                    passed: Number(p.cgpa || 0) >= Number(s.min_cgpa)
                });
            }

            if (s.gender_eligibility !== 'all') {
                eligibility_breakdown.push({
                    label: "Gender",
                    required: s.gender_eligibility,
                    yours: p.gender || 'N/A',
                    passed: p.gender === s.gender_eligibility
                });
            }
        }

        const [apps] = await db.query('SELECT status FROM applications WHERE user_id = ? AND scholarship_id = ?', [req.user.id, s.id]);

        return successResponse(res, {
            ...s,
            ...related,
            eligibility_breakdown,
            application_status: apps.length > 0 ? apps[0].status : null,
            is_saved: apps.length > 0
        }, 'Scholarship fetched');

    } catch (err) {
        console.error('[getScholarshipById]', err);
        return errorResponse(res, 'Server error', 500);
    }
};

exports.searchScholarships = async (req, res) => {
    try {
        const { q, min_amount, category, deadline_days } = req.query;

        let matched = await matchScholarships(req.user.id);

        if (q) {
            const lower = q.toLowerCase();
            matched = matched.filter(s =>
                s.name.toLowerCase().includes(lower) ||
                s.provider.toLowerCase().includes(lower)
            );
        }

        if (min_amount) {
            matched = matched.filter(s => Number(s.amount) >= Number(min_amount));
        }

        if (category) {
            matched = matched.filter(s => s.category === category);
        }

        if (deadline_days) {
            matched = matched.filter(s => s.days_left <= Number(deadline_days));
        }

        return successResponse(res, { items: matched, total: matched.length }, 'Search completed');
    } catch (err) {
        console.error('[searchScholarships]', err);
        return errorResponse(res, 'Server error', 500);
    }
};

exports.reportFraud = async (req, res) => {
    try {
        const { reason } = req.body;

        await db.query(
            'INSERT INTO fraud_reports (scholarship_id, reported_by, reason) VALUES (?, ?, ?)',
            [req.params.id, req.user.id, reason]
        );

        await db.query('UPDATE scholarships SET fraud_reports = fraud_reports + 1 WHERE id = ?', [req.params.id]);

        const [s] = await db.query('SELECT fraud_reports FROM scholarships WHERE id = ?', [req.params.id]);
        if (s[0].fraud_reports >= 5) {
            await db.query('UPDATE scholarships SET is_active = 0 WHERE id = ?', [req.params.id]);
        }

        return successResponse(res, null, 'Fraud report submitted successfully', 201);
    } catch (err) {
        console.error('[reportFraud]', err);
        return errorResponse(res, 'Server error', 500);
    }
};
