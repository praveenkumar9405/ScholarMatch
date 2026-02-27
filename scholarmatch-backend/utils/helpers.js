const jwt = require('jsonwebtoken');

exports.formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
};

exports.formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

exports.daysUntil = (date) => {
    const today = new Date();
    const target = new Date(date);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
};

exports.getUrgency = (days) => {
    if (days <= 7) return 'urgent';
    if (days <= 30) return 'soon';
    return 'comfortable';
};

exports.generateToken = (userId, role) => {
    return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

exports.successResponse = (res, data, message = 'Success', code = 200) => {
    return res.status(code).json({
        success: true,
        message,
        data
    });
};

exports.errorResponse = (res, message = 'Error', code = 400) => {
    return res.status(code).json({
        success: false,
        message
    });
};
