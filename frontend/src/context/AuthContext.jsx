
import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [customer, setCustomer] = useState(() => {
        const savedCustomer = localStorage.getItem('customer');
        return savedCustomer ? JSON.parse(savedCustomer) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem('token');
    });

    // LOGIN
    const login = async (email, password) => {

        const response = await api.post('/auth/login', {
            email,
            password
        });

        const { token, customer } = response.data;

        localStorage.setItem('token', token);
        localStorage.setItem('customer', JSON.stringify(customer));

        setToken(token);
        setCustomer(customer);

        return customer;
    };

    // REGISTER
    const register = async (userData) => {

        const response = await api.post('/auth/register', userData);

        return response.data;
    };

    // LOGOUT
    const logout = () => {

        localStorage.removeItem('token');
        localStorage.removeItem('customer');

        setToken(null);
        setCustomer(null);
    };

    return (
        <AuthContext.Provider
            value={{
                customer,
                token,
                isLoggedIn: !!token,
                role: customer?.role,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    return useContext(AuthContext);
};
