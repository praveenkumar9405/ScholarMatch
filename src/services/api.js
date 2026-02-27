const BASE = '/api';

const getToken = () => {
    try {
        return localStorage.getItem('token');
    } catch { return null; }
};

const handleResponse = async (response) => {
    // Handle 401 — token expired or invalid
    if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login';
        }
        return;
    }

    // Handle non-JSON responses
    const contentType = response.headers
        .get('content-type');
    if (!contentType ||
        !contentType.includes('application/json')) {
        throw new Error('Server returned non-JSON response');
    }

    const data = await response.json();

    if (!response.ok) {
        const error = new Error(
            data.message || 'Request failed'
        );
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
};

const buildHeaders = () => {
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };
    const token = getToken();
    if (token) {
        headers['Authorization'] = 'Bearer ' + token;
    }
    return headers;
};

export const api = {
    get: (path) =>
        fetch(BASE + path, {
            method: 'GET',
            headers: buildHeaders(),
        }).then(handleResponse),

    post: (path, body) =>
        fetch(BASE + path, {
            method: 'POST',
            headers: buildHeaders(),
            body: JSON.stringify(body),
        }).then(handleResponse),

    put: (path, body) =>
        fetch(BASE + path, {
            method: 'PUT',
            headers: buildHeaders(),
            body: JSON.stringify(body),
        }).then(handleResponse),

    delete: (path) =>
        fetch(BASE + path, {
            method: 'DELETE',
            headers: buildHeaders(),
        }).then(handleResponse),
};

// Auth helpers
export const auth = {
    login: async (email, password) => {
        const data = await api.post('/auth/login',
            { email, password });
        if (data.success) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user',
                JSON.stringify(data.data.user));
        }
        return data;
    },
    googleLogin: async (credential) => {
        const data = await api.post('/auth/google', { credential });
        if (data.success) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
        }
        return data;
    },
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    },
    getUser: () => {
        try {
            return JSON.parse(
                localStorage.getItem('user') || 'null'
            );
        } catch { return null; }
    },
    isLoggedIn: () => !!getToken(),
    isAdmin: () => {
        const u = auth.getUser();
        return u?.role === 'admin';
    },
};
