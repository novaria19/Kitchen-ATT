import React, { createContext, useContext, useState, useEffect } from 'react';
import { GOOGLE_CLIENT_ID } from '../config/google';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Initialize Google Identity Services
        if (window.google) {
            initializeGoogleSignIn();
        } else {
            // Wait for Google script to load
            const checkGoogle = setInterval(() => {
                if (window.google) {
                    clearInterval(checkGoogle);
                    initializeGoogleSignIn();
                }
            }, 100);

            // Cleanup after 10 seconds
            setTimeout(() => clearInterval(checkGoogle), 10000);
        }
    }, []);

    const initializeGoogleSignIn = () => {
        try {
            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: handleCredentialResponse,
                auto_select: false,
            });
            setIsLoading(false);
        } catch (error) {
            console.error('Error initializing Google Sign-In:', error);
            setIsLoading(false);
        }
    };

    const handleCredentialResponse = (response) => {
        try {
            // Decode JWT token to get user info
            const payload = parseJwt(response.credential);

            const userData = {
                id: payload.sub,
                email: payload.email,
                name: payload.name,
                picture: payload.picture,
                givenName: payload.given_name,
                familyName: payload.family_name,
            };

            setUser(userData);
            setIsAuthenticated(true);
        } catch (error) {
            console.error('Error handling credential response:', error);
        }
    };

    const parseJwt = (token) => {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                atob(base64)
                    .split('')
                    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error('Error parsing JWT:', error);
            return null;
        }
    };

    const login = () => {
        if (window.google) {
            window.google.accounts.id.prompt();
        } else {
            console.error('Google Sign-In not loaded');
        }
    };

    const logout = () => {
        if (window.google) {
            window.google.accounts.id.disableAutoSelect();
        }
        setUser(null);
        setIsAuthenticated(false);
    };

    const renderGoogleButton = (elementId) => {
        if (window.google && elementId) {
            window.google.accounts.id.renderButton(
                document.getElementById(elementId),
                {
                    theme: 'filled_blue',
                    size: 'large',
                    text: 'signin_with',
                    shape: 'rectangular',
                    logo_alignment: 'left',
                    width: 300,
                }
            );
        }
    };

    const value = {
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        renderGoogleButton,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
