const bcrypt = require('bcryptjs');
const db = require('../config/db');

const SEED_USERS = [
  {
    name: 'Admin User',
    email: 'admin@scholarmatch.com',
    password: 'Admin@123',
    role: 'admin',
    is_verified: true,
    profile_complete: true
  },
  {
    name: 'Student One',
    email: 'student1@college.edu',
    password: 'Student@123',
    role: 'student',
    is_verified: true,
    profile_complete: true,
    profile: {
      college: 'Anna University',
      course: 'B.Tech Computer Science',
      current_year: 2,
      cgpa: 7.8,
      home_state: 'Tamil Nadu',
      caste_category: 'OBC',
      family_income: '1l_2.5l',
      gender: 'male',
      first_gen: false,
      has_disability: false
    }
  },
  {
    name: 'Student Two',
    email: 'student2@college.edu',
    password: 'Student@123',
    role: 'student',
    is_verified: true,
    profile_complete: true,
    profile: {
      college: 'KGMC Lucknow',
      course: 'MBBS',
      current_year: 1,
      cgpa: 8.2,
      home_state: 'Uttar Pradesh',
      caste_category: 'SC',
      family_income: 'below_1l',
      gender: 'female',
      first_gen: true,
      has_disability: false
    }
  },
  {
    name: 'Student Three',
    email: 'student3@college.edu',
    password: 'Student@123',
    role: 'student',
    is_verified: true,
    profile_complete: true,
    profile: {
      college: 'Mumbai University',
      course: 'BA History',
      current_year: 3,
      cgpa: 6.5,
      home_state: 'Maharashtra',
      caste_category: 'General',
      family_income: '2.5l_5l',
      gender: 'male',
      first_gen: false,
      has_disability: false
    }
  },
  {
    name: 'Student Four',
    email: 'student4@college.edu',
    password: 'Student@123',
    role: 'student',
    is_verified: true,
    profile_complete: true,
    profile: {
      college: 'NIT Rourkela',
      course: 'B.Sc Physics',
      current_year: 2,
      cgpa: 7.0,
      home_state: 'Odisha',
      caste_category: 'ST',
      family_income: 'below_1l',
      gender: 'female',
      first_gen: true,
      has_disability: true
    }
  },
  {
    name: 'Student Five',
    email: 'student5@college.edu',
    password: 'Student@123',
    role: 'student',
    is_verified: true,
    profile_complete: true,
    profile: {
      college: 'Jadavpur University',
      course: 'B.Com',
      current_year: 1,
      cgpa: 8.8,
      home_state: 'West Bengal',
      caste_category: 'EWS',
      family_income: '1l_2.5l',
      gender: 'male',
      first_gen: true,
      has_disability: false
    }
  }
];

const SCHOLARSHIPS = [
  { name: 'Central Sector Scheme of Scholarships for College and University Students', provider: 'Govt of India', category: 'Govt', amount: 10000, max_income: '5l_8l', deadline_days: 15, castes: ['All'], states: ['All'], courses: ['All'] },
  { name: 'Post Matric Scholarship for OBC Students', provider: 'Ministry of Social Justice', category: 'Govt', amount: 12000, max_income: '1l_2.5l', deadline_days: 20, castes: ['OBC'], states: ['All'], courses: ['All'] },
  { name: 'Post Matric Scholarship for SC Students', provider: 'Ministry of Social Justice', category: 'Govt', amount: 15000, max_income: '2.5l_5l', deadline_days: 25, castes: ['SC'], states: ['All'], courses: ['All'] },
  { name: 'Post Matric Scholarship for ST Students', provider: 'Ministry of Tribal Affairs', category: 'Govt', amount: 18000, max_income: '2.5l_5l', deadline_days: 30, castes: ['ST'], states: ['All'], courses: ['All'] },
  { name: 'Begum Hazrat Mahal National Scholarship', provider: 'Ministry of Minority Affairs', category: 'Govt', amount: 6000, max_income: '1l_2.5l', deadline_days: 45, castes: ['All'], states: ['All'], courses: ['All'], gender_eligibility: 'female', needs_minority: true },
  { name: 'Maulana Azad National Fellowship', provider: 'Ministry of Minority Affairs', category: 'Govt', amount: 25000, max_income: '5l_8l', deadline_days: 60, castes: ['All'], states: ['All'], courses: ['All'], needs_minority: true },
  { name: 'Tata Capital Pankh Scholarship Programme', provider: 'Tata Capital', category: 'Private', amount: 12000, max_income: '2.5l_5l', deadline_days: 10, castes: ['All'], states: ['All'], courses: ['All'] },
  { name: 'Reliance Foundation Undergraduate Scholarships', provider: 'Reliance Foundation', category: 'Private', amount: 200000, max_income: 'below_1l', deadline_days: 40, castes: ['All'], states: ['All'], courses: ['All'] },
  { name: 'HDFC Bank Educational Crisis Scholarship', provider: 'HDFC Bank', category: 'Private', amount: 15000, max_income: '5l_8l', deadline_days: 5, castes: ['All'], states: ['All'], courses: ['All'] },
  { name: 'Kotak Kanya Scholarship', provider: 'Kotak Education Foundation', category: 'Private', amount: 150000, max_income: '2.5l_5l', deadline_days: 12, castes: ['All'], states: ['All'], courses: ['All'], gender_eligibility: 'female' },
  { name: 'Saksham Scholarship Scheme for Specially Abled Student', provider: 'AICTE', category: 'Govt', amount: 50000, max_income: '5l_8l', deadline_days: 35, castes: ['All'], states: ['All'], courses: ['All'], needs_disability: true },
  { name: 'AICTE Swanath Scholarship Scheme', provider: 'AICTE', category: 'Govt', amount: 50000, max_income: '5l_8l', deadline_days: 50, castes: ['All'], states: ['All'], courses: ['All'] },
  { name: 'Pragati Scholarship Scheme for Girl Students', provider: 'AICTE', category: 'Govt', amount: 50000, max_income: '5l_8l', deadline_days: 6, castes: ['All'], states: ['All'], courses: ['All'], gender_eligibility: 'female' },
  { name: 'Merit-Cum-Means Scholarship for Professional and Technical Courses', provider: 'Ministry of Minority Affairs', category: 'Govt', amount: 20000, min_cgpa: 8.5, max_income: '2.5l_5l', deadline_days: 28, castes: ['All'], states: ['All'], courses: ['All'] },
  { name: 'Sports Excellence Scholarship', provider: 'Sports Authority of India', category: 'Govt', amount: 25000, max_income: 'any', deadline_days: 40, castes: ['All'], states: ['All'], courses: ['All'], needs_sports: true },
  { name: 'NCC Cadet Scholarship Awards', provider: 'NCC', category: 'Govt', amount: 10000, max_income: 'any', deadline_days: 30, castes: ['All'], states: ['All'], courses: ['All'], needs_ncc: true },
  { name: 'NSS Volunteer Scholarship Scheme', provider: 'NSS', category: 'Govt', amount: 8000, max_income: 'any', deadline_days: 25, castes: ['All'], states: ['All'], courses: ['All'], needs_nss: true },
  { name: 'First Generation Scholar Fund', provider: 'NGO Foundation', category: 'NGO', amount: 15000, max_income: '2.5l_5l', deadline_days: 15, castes: ['All'], states: ['All'], courses: ['All'], is_first_gen_only: true },
  { name: 'PM Scholarship Scheme For Central Armed Police Forces And Assam Rifles', provider: 'Ministry of Home Affairs', category: 'Govt', amount: 30000, max_income: 'any', deadline_days: 22, castes: ['All'], states: ['All'], courses: ['All'] },
  { name: 'State Government Scholarship Maharashtra', provider: 'Govt of Maharashtra', category: 'Govt', amount: 12000, max_income: '2.5l_5l', deadline_days: 18, castes: ['All'], states: ['Maharashtra'], courses: ['All'] },
  { name: "L'Oréal India For Young Women In Science Scholarship", provider: "L'Oréal India", category: 'Private', amount: 250000, max_income: '5l_8l', deadline_days: 30, castes: ['All'], states: ['All'], courses: ['Science'], gender_eligibility: 'female' },
  { name: 'Keep India Smiling Foundational Scholarship', provider: 'Colgate-Palmolive', category: 'Private', amount: 30000, max_income: '2.5l_5l', deadline_days: 45, castes: ['All'], states: ['All'], courses: ['All'], needs_sports: true },
  { name: 'Vidyadhan Scholarship', provider: 'Sarojini Damodaran Foundation', category: 'NGO', amount: 10000, max_income: 'below_1l', deadline_days: 15, castes: ['All'], states: ['Kerala', 'Karnataka', 'Tamil Nadu', 'Puducherry', 'Andhra Pradesh', 'Gujarat'], courses: ['All'] },
  { name: 'Glow & Lovely Careers Scholarship', provider: 'Hindustan Unilever Limited', category: 'Private', amount: 50000, max_income: '1l_2.5l', deadline_days: 20, castes: ['All'], states: ['All'], courses: ['All'], gender_eligibility: 'female' },
  { name: 'Dr. APJ Abdul Kalam Ignite Awards', provider: 'National Innovation Foundation', category: 'Govt', amount: 50000, max_income: 'any', deadline_days: 60, castes: ['All'], states: ['All'], courses: ['All'] }
];

async function seed() {
  const connection = await db.getConnection();
  try {
    console.log('Starting seed process...');
    await connection.beginTransaction();

    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    await connection.query('TRUNCATE TABLE scholarship_documents');
    await connection.query('TRUNCATE TABLE scholarship_years');
    await connection.query('TRUNCATE TABLE scholarship_courses');
    await connection.query('TRUNCATE TABLE scholarship_states');
    await connection.query('TRUNCATE TABLE scholarship_castes');
    await connection.query('TRUNCATE TABLE scholarships');
    await connection.query('TRUNCATE TABLE student_profiles');
    await connection.query('TRUNCATE TABLE users');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('Tables truncated successfully.');

    const salt = await bcrypt.genSalt(10);
    const adminId = 1;

    for (const u of SEED_USERS) {
      const hashed = await bcrypt.hash(u.password, salt);
      const [userRes] = await connection.query(
        'INSERT INTO users (name, email, password, role, is_verified, profile_complete) VALUES (?, ?, ?, ?, ?, ?)',
        [u.name, u.email, hashed, u.role, u.is_verified, u.profile_complete]
      );

      if (u.profile) {
        const p = u.profile;
        await connection.query(
          `INSERT INTO student_profiles 
           (user_id, college, course, current_year, cgpa, home_state, caste_category, family_income, gender, first_gen, has_disability) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [userRes.insertId, p.college, p.course, p.current_year, p.cgpa, p.home_state, p.caste_category, p.family_income, p.gender, p.first_gen, p.has_disability]
        );
      }
    }

    console.log('Users seeded successfully.');

    for (const s of SCHOLARSHIPS) {
      const d = new Date();
      d.setDate(d.getDate() + s.deadline_days);
      const dateStr = d.toISOString().split('T')[0];

      const [sRes] = await connection.query(
        `INSERT INTO scholarships 
         (name, provider, category, amount, deadline, min_cgpa, max_income, gender_eligibility, needs_disability, needs_sports, needs_ncc, needs_nss, needs_minority, is_first_gen_only, created_by) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [s.name, s.provider, s.category, s.amount, dateStr, s.min_cgpa || 0, s.max_income, s.gender_eligibility || 'all', s.needs_disability || false, s.needs_sports || false, s.needs_ncc || false, s.needs_nss || false, s.needs_minority || false, s.is_first_gen_only || false, adminId]
      );

      const sId = sRes.insertId;

      const castes = s.castes.map(c => [sId, c]);
      await connection.query('INSERT INTO scholarship_castes (scholarship_id, caste) VALUES ?', [castes]);

      const states = s.states.map(st => [sId, st]);
      await connection.query('INSERT INTO scholarship_states (scholarship_id, state_name) VALUES ?', [states]);

      const courses = s.courses.map(c => [sId, c]);
      await connection.query('INSERT INTO scholarship_courses (scholarship_id, course_name) VALUES ?', [courses]);

      const docs = [
        [sId, 'Aadhar Card', 'Proof of Identity', 'UIDAI'],
        [sId, 'Income Certificate', 'Proof of Income', 'Tahsil Office'],
        [sId, 'Mark Sheet', 'Previous Year Marksheet', 'College']
      ];
      await connection.query('INSERT INTO scholarship_documents (scholarship_id, document_name, description, where_to_get) VALUES ?', [docs]);
    }

    console.log('Scholarships seeded successfully.');

    await connection.commit();
    console.log('Seed process completed successfully.');

  } catch (err) {
    await connection.rollback();
    console.error('Seed process failed:', err);
  } finally {
    connection.release();
    process.exit(0);
  }
}

seed();
