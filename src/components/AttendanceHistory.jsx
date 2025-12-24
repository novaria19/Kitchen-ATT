import React, { useState, useEffect } from 'react';
import { History, Download, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { storage, formatTime } from '../utils/storage';

const AttendanceHistory = ({ userEmail, refreshTrigger }) => {
    const [records, setRecords] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(new Date());
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 10;

    useEffect(() => {
        if (userEmail) {
            loadAttendanceRecords();
        }
    }, [userEmail, selectedMonth, refreshTrigger]);

    const loadAttendanceRecords = () => {
        const year = selectedMonth.getFullYear();
        const month = selectedMonth.getMonth() + 1;
        const monthlyRecords = storage.getMonthlyAttendance(userEmail, year, month);
        setRecords(monthlyRecords);
        setCurrentPage(1); // Reset to first page when month changes
    };

    const handlePreviousMonth = () => {
        const newDate = new Date(selectedMonth);
        newDate.setMonth(newDate.getMonth() - 1);
        setSelectedMonth(newDate);
    };

    const handleNextMonth = () => {
        const newDate = new Date(selectedMonth);
        newDate.setMonth(newDate.getMonth() + 1);
        setSelectedMonth(newDate);
    };

    const formatMonthYear = () => {
        return selectedMonth.toLocaleDateString('id-ID', {
            month: 'long',
            year: 'numeric',
        });
    };

    const formatDateDisplay = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const exportToCSV = () => {
        if (records.length === 0) {
            alert('Tidak ada data untuk diekspor');
            return;
        }

        // Create CSV header
        const headers = ['Tanggal', 'Clock In', 'Clock Out', 'Total Jam', 'Lokasi'];

        // Create CSV rows
        const rows = records.map(record => [
            record.date,
            formatTime(record.clockIn),
            formatTime(record.clockOut),
            record.totalHours || 0,
            record.location ? `${record.location.lat},${record.location.lng}` : '-',
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `attendance_${formatMonthYear().replace(' ', '_')}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Pagination
    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
    const currentRecords = records.slice(indexOfFirstRecord, indexOfLastRecord);
    const totalPages = Math.ceil(records.length / recordsPerPage);

    return (
        <div className="glass-card p-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-primary-400" />
                    <h2 className="text-xl font-semibold">Riwayat Absensi</h2>
                </div>

                <button
                    onClick={exportToCSV}
                    className="btn-outline flex items-center gap-2 justify-center"
                    disabled={records.length === 0}
                >
                    <Download className="w-5 h-5" />
                    Export CSV
                </button>
            </div>

            {/* Month Selector */}
            <div className="flex items-center justify-between mb-6 bg-white/5 rounded-xl p-4">
                <button
                    onClick={handlePreviousMonth}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2 font-semibold">
                    <Calendar className="w-5 h-5 text-primary-400" />
                    <span>{formatMonthYear()}</span>
                </div>

                <button
                    onClick={handleNextMonth}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {/* Table */}
            {records.length === 0 ? (
                <div className="text-center py-12 text-white/60">
                    <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Tidak ada data absensi untuk bulan ini</p>
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr>
                                    <th className="table-header">Tanggal</th>
                                    <th className="table-header">Clock In</th>
                                    <th className="table-header">Clock Out</th>
                                    <th className="table-header">Total Jam</th>
                                    <th className="table-header hidden md:table-cell">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentRecords.map((record, index) => (
                                    <tr
                                        key={index}
                                        className="hover:bg-white/5 transition-colors"
                                    >
                                        <td className="table-cell font-medium">
                                            {formatDateDisplay(record.date)}
                                        </td>
                                        <td className="table-cell">
                                            <span className="text-success-400">
                                                {formatTime(record.clockIn)}
                                            </span>
                                        </td>
                                        <td className="table-cell">
                                            <span className="text-primary-400">
                                                {formatTime(record.clockOut)}
                                            </span>
                                        </td>
                                        <td className="table-cell font-semibold">
                                            {record.totalHours ? `${record.totalHours} jam` : '-'}
                                        </td>
                                        <td className="table-cell hidden md:table-cell">
                                            {record.clockOut ? (
                                                <span className="status-badge bg-success-500/20 text-success-400 border-success-500/30 text-xs">
                                                    Selesai
                                                </span>
                                            ) : (
                                                <span className="status-badge bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                                                    Belum Selesai
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
                            <p className="text-sm text-white/60">
                                Menampilkan {indexOfFirstRecord + 1}-{Math.min(indexOfLastRecord, records.length)} dari {records.length} data
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>

                                <span className="text-sm text-white/80">
                                    Halaman {currentPage} dari {totalPages}
                                </span>

                                <button
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AttendanceHistory;
