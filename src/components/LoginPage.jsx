import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ChefHat, Clock, Users, TrendingUp } from 'lucide-react';

const LoginPage = () => {
    const { renderGoogleButton, isLoading } = useAuth();

    useEffect(() => {
        // Render Google Sign-In button after component mounts
        const timer = setTimeout(() => {
            renderGoogleButton('googleSignInButton');
        }, 100);

        return () => clearTimeout(timer);
    }, [renderGoogleButton]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo and Title */}
                <div className="text-center mb-8 animate-slide-up">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-500 to-success-500 rounded-2xl mb-4 animate-float shadow-2xl">
                        <ChefHat className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold mb-2 text-gradient">
                        Kitchen Attendance
                    </h1>
                    <p className="text-white/70 text-lg">
                        Sistem Absensi Pekerja Dapur
                    </p>
                </div>

                {/* Login Card */}
                <div className="glass-card p-8 animate-fade-in">
                    <h2 className="text-2xl font-semibold mb-6 text-center">
                        Selamat Datang
                    </h2>

                    <p className="text-white/70 text-center mb-8">
                        Masuk dengan akun Google Anda untuk melanjutkan
                    </p>

                    {/* Google Sign-In Button Container */}
                    <div className="flex justify-center mb-6">
                        {isLoading ? (
                            <div className="flex items-center gap-2 text-white/70">
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                <span>Loading...</span>
                            </div>
                        ) : (
                            <div id="googleSignInButton"></div>
                        )}
                    </div>

                    {/* Features */}
                    <div className="mt-8 pt-6 border-t border-white/10">
                        <p className="text-sm text-white/50 text-center mb-4">Fitur Aplikasi:</p>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2 text-sm text-white/70">
                                <Clock className="w-4 h-4 text-primary-400" />
                                <span>Clock In/Out</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-white/70">
                                <Users className="w-4 h-4 text-success-400" />
                                <span>Riwayat Absensi</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-white/70">
                                <TrendingUp className="w-4 h-4 text-primary-400" />
                                <span>Statistik Bulanan</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-white/70">
                                <ChefHat className="w-4 h-4 text-success-400" />
                                <span>Laporan Kerja</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-white/50 text-sm mt-6">
                    Powered by Google Identity Services
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
