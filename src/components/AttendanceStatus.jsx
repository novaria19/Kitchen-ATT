import React from 'react';
import { CheckCircle, Clock, XCircle } from 'lucide-react';
import { formatTime } from '../utils/storage';

const AttendanceStatus = ({ attendance }) => {
    const getStatus = () => {
        if (!attendance) {
            return {
                text: 'Belum Absen',
                icon: XCircle,
                color: 'bg-red-500/20 text-red-400 border-red-500/30',
            };
        }

        if (attendance.clockIn && !attendance.clockOut) {
            return {
                text: 'Sudah Clock In',
                icon: Clock,
                color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            };
        }

        if (attendance.clockIn && attendance.clockOut) {
            return {
                text: 'Sudah Clock Out',
                icon: CheckCircle,
                color: 'bg-success-500/20 text-success-400 border-success-500/30',
            };
        }

        return {
            text: 'Status Tidak Diketahui',
            icon: XCircle,
            color: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
        };
    };

    const status = getStatus();
    const StatusIcon = status.icon;

    return (
        <div className="space-y-4">
            {/* Status Badge */}
            <div className={`status-badge ${status.color} border justify-center md:justify-start`}>
                <StatusIcon className="w-5 h-5" />
                <span>{status.text}</span>
            </div>

            {/* Attendance Details */}
            {attendance && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    {/* Clock In Time */}
                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                        <p className="text-white/60 text-sm mb-1">Clock In</p>
                        <p className="text-xl font-semibold text-success-400">
                            {formatTime(attendance.clockIn)}
                        </p>
                    </div>

                    {/* Clock Out Time */}
                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                        <p className="text-white/60 text-sm mb-1">Clock Out</p>
                        <p className="text-xl font-semibold text-primary-400">
                            {attendance.clockOut ? formatTime(attendance.clockOut) : '-'}
                        </p>
                    </div>

                    {/* Total Hours */}
                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                        <p className="text-white/60 text-sm mb-1">Total Jam</p>
                        <p className="text-xl font-semibold text-white">
                            {attendance.totalHours ? `${attendance.totalHours} jam` : '-'}
                        </p>
                    </div>
                </div>
            )}

            {/* Location Info (if available) */}
            {attendance?.location && (
                <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-sm">
                    <p className="text-white/60">
                        📍 Lokasi: {attendance.location.lat.toFixed(6)}, {attendance.location.lng.toFixed(6)}
                    </p>
                </div>
            )}
        </div>
    );
};

export default AttendanceStatus;
