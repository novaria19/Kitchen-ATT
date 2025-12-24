import React, { useState } from 'react';
import { LogIn, LogOut, Loader2, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { storage, formatDate, calculateHours, getCurrentLocation } from '../utils/storage';

const ClockButton = ({ attendance, onUpdate }) => {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const handleClockIn = async () => {
        setIsLoading(true);

        try {
            const today = formatDate(new Date());
            const now = new Date().toISOString();

            // Get current location (optional)
            const location = await getCurrentLocation();

            // Save attendance record
            const success = storage.saveAttendance(user.email, today, {
                clockIn: now,
                clockOut: null,
                totalHours: 0,
                location: location,
            });

            if (success) {
                onUpdate();
            } else {
                alert('Gagal menyimpan data absensi');
            }
        } catch (error) {
            console.error('Error during clock in:', error);
            alert('Terjadi kesalahan saat clock in');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClockOut = async () => {
        setIsLoading(true);

        try {
            const today = formatDate(new Date());
            const now = new Date().toISOString();

            if (!attendance || !attendance.clockIn) {
                alert('Anda belum clock in hari ini');
                setIsLoading(false);
                return;
            }

            // Calculate total hours
            const totalHours = calculateHours(attendance.clockIn, now);

            // Update attendance record
            const success = storage.updateAttendance(user.email, today, {
                clockOut: now,
                totalHours: totalHours,
            });

            if (success) {
                onUpdate();
            } else {
                alert('Gagal menyimpan data clock out');
            }
        } catch (error) {
            console.error('Error during clock out:', error);
            alert('Terjadi kesalahan saat clock out');
        } finally {
            setIsLoading(false);
        }
    };

    // Determine button state
    const hasClockIn = attendance && attendance.clockIn;
    const hasClockOut = attendance && attendance.clockOut;

    if (hasClockOut) {
        return (
            <div className="text-center p-6 bg-success-500/10 rounded-xl border border-success-500/30">
                <p className="text-success-400 font-semibold">
                    ✓ Anda sudah menyelesaikan absensi hari ini
                </p>
                <p className="text-white/60 text-sm mt-2">
                    Total jam kerja: {attendance.totalHours} jam
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {!hasClockIn ? (
                // Clock In Button
                <button
                    onClick={handleClockIn}
                    disabled={isLoading}
                    className="btn-success w-full text-lg py-4 flex items-center justify-center gap-3"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <span>Memproses...</span>
                        </>
                    ) : (
                        <>
                            <LogIn className="w-6 h-6" />
                            <span>Clock In</span>
                        </>
                    )}
                </button>
            ) : (
                // Clock Out Button
                <button
                    onClick={handleClockOut}
                    disabled={isLoading}
                    className="btn-danger w-full text-lg py-4 flex items-center justify-center gap-3"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <span>Memproses...</span>
                        </>
                    ) : (
                        <>
                            <LogOut className="w-6 h-6" />
                            <span>Clock Out</span>
                        </>
                    )}
                </button>
            )}

            {/* Location Permission Info */}
            <div className="flex items-start gap-2 text-sm text-white/60 bg-white/5 p-3 rounded-lg">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>
                    Aplikasi akan meminta izin akses lokasi untuk mencatat posisi Anda saat absensi.
                </p>
            </div>
        </div>
    );
};

export default ClockButton;
