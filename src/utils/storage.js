// Storage utility for attendance records
// Implements window.storage API pattern with localStorage

const STORAGE_PREFIX = 'attendance';

/**
 * Storage API wrapper for attendance data
 * Format: attendance:{email}:{date}
 */
export const storage = {
    /**
     * Save attendance record
     * @param {string} email - User email
     * @param {string} date - Date in YYYY-MM-DD format
     * @param {object} data - Attendance data
     */
    saveAttendance(email, date, data) {
        const key = `${STORAGE_PREFIX}:${email}:${date}`;
        const record = {
            ...data,
            email,
            date,
            shared: false, // Personal data
            updatedAt: new Date().toISOString()
        };

        try {
            localStorage.setItem(key, JSON.stringify(record));
            return true;
        } catch (error) {
            console.error('Error saving attendance:', error);
            return false;
        }
    },

    /**
     * Get attendance record for a specific date
     * @param {string} email - User email
     * @param {string} date - Date in YYYY-MM-DD format
     * @returns {object|null} Attendance record or null
     */
    getAttendance(email, date) {
        const key = `${STORAGE_PREFIX}:${email}:${date}`;

        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error getting attendance:', error);
            return null;
        }
    },

    /**
     * Get all attendance records for a user
     * @param {string} email - User email
     * @returns {array} Array of attendance records
     */
    getAllAttendance(email) {
        const prefix = `${STORAGE_PREFIX}:${email}:`;
        const records = [];

        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(prefix)) {
                    const data = localStorage.getItem(key);
                    if (data) {
                        records.push(JSON.parse(data));
                    }
                }
            }

            // Sort by date descending (newest first)
            return records.sort((a, b) => new Date(b.date) - new Date(a.date));
        } catch (error) {
            console.error('Error getting all attendance:', error);
            return [];
        }
    },

    /**
     * Get attendance records for a specific month
     * @param {string} email - User email
     * @param {number} year - Year (e.g., 2025)
     * @param {number} month - Month (1-12)
     * @returns {array} Array of attendance records
     */
    getMonthlyAttendance(email, year, month) {
        const allRecords = this.getAllAttendance(email);

        return allRecords.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate.getFullYear() === year && recordDate.getMonth() + 1 === month;
        });
    },

    /**
     * Update attendance record (for clock out)
     * @param {string} email - User email
     * @param {string} date - Date in YYYY-MM-DD format
     * @param {object} updates - Data to update
     */
    updateAttendance(email, date, updates) {
        const existing = this.getAttendance(email, date);
        if (!existing) {
            return false;
        }

        const updated = {
            ...existing,
            ...updates,
            updatedAt: new Date().toISOString()
        };

        return this.saveAttendance(email, date, updated);
    },

    /**
     * Delete attendance record
     * @param {string} email - User email
     * @param {string} date - Date in YYYY-MM-DD format
     */
    deleteAttendance(email, date) {
        const key = `${STORAGE_PREFIX}:${email}:${date}`;

        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error deleting attendance:', error);
            return false;
        }
    },

    /**
     * Clear all attendance records for a user
     * @param {string} email - User email
     */
    clearAllAttendance(email) {
        const prefix = `${STORAGE_PREFIX}:${email}:`;
        const keysToDelete = [];

        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(prefix)) {
                    keysToDelete.push(key);
                }
            }

            keysToDelete.forEach(key => localStorage.removeItem(key));
            return true;
        } catch (error) {
            console.error('Error clearing attendance:', error);
            return false;
        }
    }
};

/**
 * Calculate total hours worked
 * @param {string} clockIn - Clock in timestamp
 * @param {string} clockOut - Clock out timestamp
 * @returns {number} Total hours worked (rounded to 2 decimals)
 */
export const calculateHours = (clockIn, clockOut) => {
    if (!clockIn || !clockOut) return 0;

    const start = new Date(clockIn);
    const end = new Date(clockOut);
    const diffMs = end - start;
    const diffHours = diffMs / (1000 * 60 * 60);

    return Math.round(diffHours * 100) / 100;
};

/**
 * Format date to YYYY-MM-DD
 * @param {Date} date - Date object
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Format time to HH:MM
 * @param {string} timestamp - ISO timestamp
 * @returns {string} Formatted time string
 */
export const formatTime = (timestamp) => {
    if (!timestamp) return '-';

    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
};

/**
 * Get current location using Geolocation API
 * @returns {Promise<object>} Location object with lat and lng
 */
export const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation not supported'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: position.coords.accuracy
                });
            },
            (error) => {
                console.warn('Location access denied:', error);
                resolve(null); // Return null instead of rejecting
            }
        );
    });
};
