import React, { useState, useEffect } from 'react';
import { LogOut, User, Mail, Calendar, Clock as ClockIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ClockButton from './ClockButton';
import AttendanceStatus from './AttendanceStatus';
import MonthlySummary from './MonthlySummary';
import AttendanceHistory from './AttendanceHistory';
import { storage, formatDate } from '../utils/storage';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [todayAttendance, setTodayAttendance] = useState(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Update current time every second
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Load today's attendance
    useEffect(() => {
        if (user) {
            const today = formatDate(new Date());
            const attendance = storage.getAttendance(user.email, today);
            setTodayAttendance(attendance);
        }
    }, [user, refreshTrigger]);

    const handleAttendanceUpdate = () => {
        setRefreshTrigger(prev => prev + 1);
    };

    const formatCurrentTime = () => {
        return currentTime.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    const formatCurrentDate = () => {
        return currentTime.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="glass-card p-6 mb-6 animate-slide-up">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        {/* User Info */}
                        <div className="flex items-center gap-4">
                            <img
                                src={user.picture}
                                alt={user.name}
                                className="w-16 h-16 rounded-full border-2 border-white/30 shadow-lg"
                            />
                            <div>
                                <h1 className="text-2xl font-bold flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary-400" />
                                    {user.name}
                                </h1>
                                <p className="text-white/70 flex items-center gap-2 mt-1">
                                    <Mail className="w-4 h-4" />
                                    {user.email}
                                </p>
                            </div>
                        </div>

                        {/* Logout Button */}
                        <button
                            onClick={logout}
                            className="btn-outline flex items-center gap-2 justify-center"
                        >
                            <LogOut className="w-5 h-5" />
                            Logout
                        </button>
                    </div>
                </div>

                {/* Current Time Display */}
                <div className="glass-card p-8 mb-6 text-center animate-fade-in">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <ClockIcon className="w-8 h-8 text-primary-400" />
                        <h2 className="text-5xl font-bold text-gradient">
                            {formatCurrentTime()}
                        </h2>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-white/70">
                        <Calendar className="w-4 h-4" />
                        <p className="text-lg">{formatCurrentDate()}</p>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Clock In/Out Section */}
                    <div className="lg:col-span-2">
                        <div className="glass-card p-6 h-full">
                            <h2 className="text-xl font-semibold mb-4">Absensi Hari Ini</h2>
                            <AttendanceStatus attendance={todayAttendance} />
                            <div className="mt-6">
                                <ClockButton
                                    attendance={todayAttendance}
                                    onUpdate={handleAttendanceUpdate}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Monthly Summary */}
                    <div>
                        <MonthlySummary userEmail={user.email} />
                    </div>
                </div>

                {/* Attendance History */}
                <AttendanceHistory userEmail={user.email} refreshTrigger={refreshTrigger} />
            </div>
        </div>
    );
};

export default Dashboard;
