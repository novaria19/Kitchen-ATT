import React, { useState, useEffect } from 'react';
import { Calendar, Clock, TrendingUp, Award } from 'lucide-react';
import { storage } from '../utils/storage';

const MonthlySummary = ({ userEmail }) => {
    const [summary, setSummary] = useState({
        totalDays: 0,
        totalHours: 0,
        averageHours: 0,
    });

    useEffect(() => {
        if (userEmail) {
            calculateMonthlySummary();
        }
    }, [userEmail]);

    const calculateMonthlySummary = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;

        const records = storage.getMonthlyAttendance(userEmail, year, month);

        // Calculate statistics
        const completedDays = records.filter(r => r.clockOut).length;
        const totalHours = records.reduce((sum, r) => sum + (r.totalHours || 0), 0);
        const averageHours = completedDays > 0 ? totalHours / completedDays : 0;

        setSummary({
            totalDays: completedDays,
            totalHours: Math.round(totalHours * 100) / 100,
            averageHours: Math.round(averageHours * 100) / 100,
        });
    };

    const getCurrentMonth = () => {
        return new Date().toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <div className="glass-card p-6 h-full">
            <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-primary-400" />
                <h2 className="text-xl font-semibold">Ringkasan Bulan Ini</h2>
            </div>

            <p className="text-white/60 text-sm mb-6">{getCurrentMonth()}</p>

            <div className="space-y-4">
                {/* Total Days */}
                <div className="bg-gradient-to-br from-primary-500/20 to-primary-600/10 rounded-xl p-4 border border-primary-500/30">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-white/70 text-sm">Total Hari Kerja</span>
                        <TrendingUp className="w-5 h-5 text-primary-400" />
                    </div>
                    <p className="text-3xl font-bold text-primary-400">{summary.totalDays}</p>
                    <p className="text-white/50 text-xs mt-1">hari</p>
                </div>

                {/* Total Hours */}
                <div className="bg-gradient-to-br from-success-500/20 to-success-600/10 rounded-xl p-4 border border-success-500/30">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-white/70 text-sm">Total Jam Kerja</span>
                        <Clock className="w-5 h-5 text-success-400" />
                    </div>
                    <p className="text-3xl font-bold text-success-400">{summary.totalHours}</p>
                    <p className="text-white/50 text-xs mt-1">jam</p>
                </div>

                {/* Average Hours */}
                <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 rounded-xl p-4 border border-yellow-500/30">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-white/70 text-sm">Rata-rata per Hari</span>
                        <Award className="w-5 h-5 text-yellow-400" />
                    </div>
                    <p className="text-3xl font-bold text-yellow-400">{summary.averageHours}</p>
                    <p className="text-white/50 text-xs mt-1">jam/hari</p>
                </div>
            </div>
        </div>
    );
};

export default MonthlySummary;
