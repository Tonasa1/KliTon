// Local Database utilities for ThermaScan using localStorage
import jsPDF from 'jspdf';
import 'jspdf-autotable';
// Dynamic SheetJS loader to guarantee 100% build compatibility on Vercel without requiring extra npm packages
const getXLSX = () => {
  if (typeof window !== 'undefined' && window.XLSX) return Promise.resolve(window.XLSX);
  if (typeof document !== 'undefined') {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
      script.onload = () => resolve(window.XLSX || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
  }
  return Promise.resolve(null);
};

// Pre-load SheetJS in background
if (typeof document !== 'undefined') {
  getXLSX().catch(() => {});
}

const REPORTS_KEY = 'thermascan_reports';
const LOCATIONS_KEY = 'thermascan_locations';
const SETTINGS_KEY = 'thermascan_settings';
const OFFICERS_KEY = 'thermascan_officers';
const ATTENDANCE_KEY = 'thermascan_attendance';
const SESSION_KEY = 'thermascan_session';
const ACTIVITIES_KEY = 'thermascan_activities';
const INSPEKSI_LOCATIONS_KEY = 'thermascan_inspeksi_locations';
const ANALIS_LOCATIONS_KEY = 'thermascan_analis_locations';
const STATION_COORDS_KEY = 'thermascan_station_coords';
const HANDOVERS_KEY = 'thermascan_handovers';
const DEVICE_LOGS_KEY = 'thermascan_device_logs';
const AUDIT_RESET_KEY = 'thermascan_audit_reset_at';
const ATTENDANCE_RESET_KEY = 'thermascan_attendance_reset_at';
const REPORTS_RESET_KEY = 'thermascan_reports_reset_at';
const ACTIVITIES_RESET_KEY = 'thermascan_activities_reset_at';
const HANDOVERS_RESET_KEY = 'thermascan_handovers_reset_at';
const DELETED_IDS_KEY = 'thermascan_deleted_ids';

const DEFAULT_OFFICERS = [
  'FAHRIL',
  'JUMAHIR',
  'IMAN TAQWA',
  'ANDI MAJJAJARENG'
];

const USERS_KEY = 'thermascan_users';

const DEFAULT_USERS = [
  { username: 'admin', role: 'Administrator', password: 'admin123', jobdesk: 'suhu' },
  { username: 'supervisor', role: 'Supervisor', password: 'spv123', jobdesk: 'suhu' },
  { username: 'supervisor1', role: 'Supervisor', password: 'spv123', jobdesk: 'analis' },
  { username: 'manager1', role: 'Manager', password: 'manager123', jobdesk: 'suhu' },
  { username: 'KOPKAR', role: 'KOPKAR', password: 'kopkar 123', jobdesk: 'all' },
  // === SUHU ===
  { username: 'FAHRIL', role: 'Operator', password: 'operator123', jobdesk: 'suhu' },
  { username: 'JUMAHIR', role: 'Operator', password: 'operator123', jobdesk: 'suhu' },
  { username: 'IMAN TAQWA', role: 'Operator', password: 'operator123', jobdesk: 'suhu' },
  { username: 'ANDI MAJJAJARENG', role: 'Operator', password: 'operator123', jobdesk: 'suhu' },
  // === ANALIS ===
  { username: 'MARINDRA BONE', role: 'Operator', password: 'operator123', jobdesk: 'analis' },
  { username: 'MUHAMMAD RUSTAM', role: 'Operator', password: 'operator123', jobdesk: 'analis' },
  { username: 'M.RIDHO ASSARIY', role: 'Operator', password: 'operator123', jobdesk: 'analis' },
  { username: 'ARI', role: 'Operator', password: 'operator123', jobdesk: 'analis' },
  { username: 'MUTMAINNAH', role: 'Operator', password: 'operator123', jobdesk: 'analis' },
  { username: 'NUR FADILLAH', role: 'Operator', password: 'operator123', jobdesk: 'analis' },
  // === INSPEKSI ===
  { username: 'MUHAMMAD FADHIL', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'RIZAL BAKRI', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'NUR MUHAMMAD SADMAN', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'MUHAMMAD AKSAN RIJAL', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'IRFAN. H', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'DZAKY FAHMI PAHLEVI', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'BAYU PURNAMA', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'ALIF ALAMSYAH', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'SAENAL RIPALDI', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'RIVALDO', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'AMIRULLAH', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'IRWANDI', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'MUHAMMAD FIRMANSYAH SY', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'SULAEMAN', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'STEVIANUS TANDIONG', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
  { username: 'ALFIANUS METOLY', role: 'Operator', password: 'operator123', jobdesk: 'inspeksi' },
];

const DEFAULT_LOCATIONS = [
  'Gudang Buffer',
  'Hopper BKS',
  'Gudang BKS',
  'LBS/Dome T4',
  'Gedung QA',
  'OGS',
  'Pintu keluar masuk T45',
  'pintu keluar masuk T23'
];

// Koordinat GPS resmi 8 stasiun kerja (Universal - semua jobdesk)
const DEFAULT_STATION_COORDS = {
  'Gudang Buffer': { lat: -4.786410, lon: 119.619440, radius: 1000 },
  'Hopper BKS': { lat: -4.817542, lon: 119.483413, radius: 1000 },
  'Gudang BKS': { lat: -4.816485, lon: 119.502000, radius: 1000 },
  'LBS/Dome T4': { lat: -4.788954, lon: 119.615393, radius: 1000 },
  'Gedung QA': { lat: -4.786468, lon: 119.614094, radius: 100 },
  'OGS': { lat: -4.787835, lon: 119.613409, radius: 100 },
  'Pintu keluar masuk T45': { lat: -4.789599, lon: 119.612333, radius: 100 },
  'pintu keluar masuk T23': { lat: -4.783923, lon: 119.614793, radius: 100 }
};

const DEFAULT_SETTINGS = {
  highTempAlert: 60.0,
  feverTempAlert: 80.0,
  enableGeofence: true,
  // 1. Suhu - Day Shift & Piket
  geofenceSuhuDayLat: -4.786256,
  geofenceSuhuDayLon: 119.614108,
  geofenceSuhuDayRadius: 100,
  // 2. Suhu - Shift (1, 2, 3)
  geofenceSuhuShiftLat: -4.786256,
  geofenceSuhuShiftLon: 119.614108,
  geofenceSuhuShiftRadius: 100,
  // 3. Inspeksi - Shift (1, 2, 3)
  geofenceInspeksiShiftLat: -4.786256,
  geofenceInspeksiShiftLon: 119.614108,
  geofenceInspeksiShiftRadius: 100,
  // 4. Analis - Day Shift & Piket
  geofenceAnalisDayLat: -4.786256,
  geofenceAnalisDayLon: 119.614108,
  geofenceAnalisDayRadius: 100
};

// Initialize default data if not present
if (!localStorage.getItem(OFFICERS_KEY)) {
  localStorage.setItem(OFFICERS_KEY, JSON.stringify(DEFAULT_OFFICERS));
}
// Always merge DEFAULT_USERS: add new users AND update jobdesk/role/password of existing ones
const _existingUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
const _mergedUsers = [..._existingUsers];
DEFAULT_USERS.forEach(defUser => {
  const idx = _mergedUsers.findIndex(u => u.username.toLowerCase() === defUser.username.toLowerCase());
  if (idx === -1) {
    _mergedUsers.push(defUser); // tambah user baru
  } else {
    // perbarui jobdesk, role, password jika ada perubahan dari kode
    _mergedUsers[idx] = { ..._mergedUsers[idx], ...defUser };
  }
});
localStorage.setItem(USERS_KEY, JSON.stringify(_mergedUsers));
if (!localStorage.getItem(LOCATIONS_KEY)) {
  localStorage.setItem(LOCATIONS_KEY, JSON.stringify(DEFAULT_LOCATIONS));
}
if (!localStorage.getItem(SETTINGS_KEY)) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
}
if (!localStorage.getItem(REPORTS_KEY)) {
  localStorage.setItem(REPORTS_KEY, JSON.stringify([]));
}
if (!localStorage.getItem(ATTENDANCE_KEY)) {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify([]));
}
if (!localStorage.getItem(ACTIVITIES_KEY)) {
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify([]));
}
if (!localStorage.getItem(INSPEKSI_LOCATIONS_KEY)) {
  localStorage.setItem(INSPEKSI_LOCATIONS_KEY, JSON.stringify(DEFAULT_LOCATIONS));
}
if (!localStorage.getItem(ANALIS_LOCATIONS_KEY)) {
  localStorage.setItem(ANALIS_LOCATIONS_KEY, JSON.stringify(DEFAULT_LOCATIONS));
}
// Merge station coords: keep user custom edits, but update stations with minimum 100m radius and accurate coordinates
const _existingCoords = JSON.parse(localStorage.getItem(STATION_COORDS_KEY) || '{}');
const _mergedCoords = { ...DEFAULT_STATION_COORDS, ..._existingCoords };
Object.keys(_mergedCoords).forEach(st => {
  if (_mergedCoords[st]) {
    // If radius is less than 100, ensure it is at least 100m (user request)
    if (!_mergedCoords[st].radius || _mergedCoords[st].radius < 100) {
      _mergedCoords[st].radius = 100;
    }
  }
});
localStorage.setItem(STATION_COORDS_KEY, JSON.stringify(_mergedCoords));

if (!localStorage.getItem(HANDOVERS_KEY)) {
  localStorage.setItem(HANDOVERS_KEY, JSON.stringify([]));
}
if (!localStorage.getItem(DEVICE_LOGS_KEY)) {
  localStorage.setItem(DEVICE_LOGS_KEY, JSON.stringify([]));
}

export const db = {
  _safeSetItem(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {
      console.warn("Quota exceeded! Stripping oldest images to free space...");
      let success = false;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].image && list[i].image.length > 100) {
          list[i].image = ''; // Strip image
          try {
            localStorage.setItem(key, JSON.stringify(list));
            success = true;
            break;
          } catch (err) {}
        }
      }
      if (!success) {
        try {
          localStorage.setItem(key, JSON.stringify(list.slice(0, 50)));
        } catch (err) {
          console.error("Still exceeding quota after slicing.");
        }
      }
    }
  },

  // --- DEVICE & MULTI-ACCOUNT AUDIT ---
  getDeviceId() {
    let id = localStorage.getItem('thermascan_device_id');
    if (!id) {
      id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 5);
      localStorage.setItem('thermascan_device_id', id);
    }
    return id;
  },

  getDeviceLogs() {
    try {
      const data = localStorage.getItem(DEVICE_LOGS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  recordDeviceLog(username, role, action = 'Login') {
    if (!username) return;
    try {
      const logs = this.getDeviceLogs();
      const newLog = {
        id: 'dlog_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        deviceId: this.getDeviceId(),
        username,
        role: role || 'Operator',
        action,
        timestamp: new Date().toISOString()
      };
      logs.unshift(newLog);
      const trimmed = logs.slice(0, 200);
      this._safeSetItem(DEVICE_LOGS_KEY, trimmed);
      this.uploadSettingsToCloud();
    } catch (e) {
      console.error('Failed to record device log:', e);
    }
  },

  getAuditResetAt() {
    return localStorage.getItem(AUDIT_RESET_KEY) || null;
  },

  clearDeviceAuditHistory() {
    try {
      const now = new Date().toISOString();
      localStorage.setItem(DEVICE_LOGS_KEY, JSON.stringify([]));
      localStorage.setItem(AUDIT_RESET_KEY, now);

      // Clean deviceId from local records so old local records don't re-trigger
      const cleanDevIds = (key) => {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const arr = JSON.parse(raw);
            let changed = false;
            arr.forEach(item => {
              if (item.deviceId) {
                delete item.deviceId;
                changed = true;
              }
              if (item.senderDeviceId) {
                delete item.senderDeviceId;
                changed = true;
              }
              if (item.receiverDeviceId) {
                delete item.receiverDeviceId;
                changed = true;
              }
            });
            if (changed) localStorage.setItem(key, JSON.stringify(arr));
          }
        } catch (e) {}
      };
      cleanDevIds(ATTENDANCE_KEY);
      cleanDevIds(REPORTS_KEY);
      cleanDevIds(ACTIVITIES_KEY);
      cleanDevIds(HANDOVERS_KEY);

      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      console.error('Failed to clear device audit history:', e);
      return false;
    }
  },

  getMultiAccountAudit() {
    const logs = this.getDeviceLogs();
    const attendance = this.getAttendance();
    const reports = this.getReports();
    const activities = this.getActivities();
    const handovers = this.getHandovers();

    const resetAtStr = this.getAuditResetAt();
    const resetTime = resetAtStr ? new Date(resetAtStr).getTime() : 0;

    const deviceMap = new Map();

    const processEntry = (deviceId, username, role, action, timestamp) => {
      if (!deviceId || !username) return;
      if (resetTime && timestamp && new Date(timestamp).getTime() <= resetTime) return; // Skip records prior to reset
      if (role && role !== 'Operator') return; // Focus audit on Operator accounts

      if (!deviceMap.has(deviceId)) {
        deviceMap.set(deviceId, {
          deviceId,
          users: new Map(),
          firstSeen: timestamp,
          lastActive: timestamp
        });
      }
      const dev = deviceMap.get(deviceId);
      if (new Date(timestamp) > new Date(dev.lastActive)) dev.lastActive = timestamp;
      if (new Date(timestamp) < new Date(dev.firstSeen)) dev.firstSeen = timestamp;

      if (!dev.users.has(username)) {
        dev.users.set(username, { name: username, count: 1, lastActive: timestamp, lastAction: action });
      } else {
        const u = dev.users.get(username);
        u.count++;
        if (new Date(timestamp) > new Date(u.lastActive)) {
          u.lastActive = timestamp;
          u.lastAction = action;
        }
      }
    };

    logs.forEach(l => processEntry(l.deviceId, l.username, l.role, l.action || 'Login', l.timestamp));
    attendance.forEach(a => processEntry(a.deviceId, a.officer, 'Operator', `Absen ${a.type || ''}`, a.timestamp));
    reports.forEach(r => processEntry(r.deviceId, r.officer, 'Operator', `Input Suhu (${r.location || ''})`, r.timestamp));
    activities.forEach(act => processEntry(act.deviceId, act.officer, 'Operator', 'Input Kegiatan', act.timestamp));
    handovers.forEach(h => {
      if (h.senderName) processEntry(h.senderDeviceId || h.deviceId, h.senderName, 'Operator', 'Kirim Serah Terima', h.sentAt || h.timestamp);
      if (h.receiverName) processEntry(h.receiverDeviceId || h.deviceId, h.receiverName, 'Operator', 'Terima Serah Terima', h.receivedAt || h.timestamp);
    });

    const result = [];
    deviceMap.forEach((dev, key) => {
      const userList = Array.from(dev.users.values());
      const isMulti = userList.length > 1;
      result.push({
        deviceId: key,
        userCount: userList.length,
        isMultiAccount: isMulti,
        users: userList,
        lastActive: dev.lastActive,
        firstSeen: dev.firstSeen
      });
    });

    return result.sort((a, b) => {
      if (a.isMultiAccount !== b.isMultiAccount) return b.isMultiAccount ? -1 : 1;
      return new Date(b.lastActive) - new Date(a.lastActive);
    });
  },

  // --- SESSION LOGIN SYSTEM ---
  login(role, username, password, jobdesk = 'suhu') {
    const users = this.getUsers();
    const clean = (s) => (s || '').toString().trim().toLowerCase().replace(/\s+/g, '');
    const user = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase() && u.role === role);
    if (!user) return null;
    
    // Support exact match, trimmed match, or space-insensitive match (e.g. 'kopkar 123' vs 'kopkar123')
    const passMatch = user.password === password || user.password === password.trim() || clean(user.password) === clean(password);
    if (!passMatch) {
      return null;
    }
    
    // Additional validation
    if (role === 'Supervisor') {
      if (username.toLowerCase() === 'supervisor1' && jobdesk !== 'analis') {
        return null;
      }
    } else if (role === 'Operator') {
      if (user.jobdesk !== jobdesk) {
        return null;
      }
    }

    const session = { 
      role, 
      name: user.username, 
      jobdesk: role === 'KOPKAR' ? 'all' : (role === 'Supervisor' && username.toLowerCase() === 'supervisor1' ? 'analis' : jobdesk) 
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this.recordDeviceLog(user.username, user.role, 'Login Aplikasi');
    return session;
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentSession() {
    try {
      const session = localStorage.getItem(SESSION_KEY);
      return session ? JSON.parse(session) : null;
    } catch (e) {
      return null;
    }
  },

  // --- REPORTS (Suhu Alat) ---
  getReports() {
    try {
      const data = localStorage.getItem(REPORTS_KEY);
      return data ? JSON.parse(data).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) : [];
    } catch (e) {
      console.error('Failed to parse reports:', e);
      return [];
    }
  },

  saveReport(report) {
    try {
      const reports = this.getReports();
      const newReport = {
        id: `rep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        deviceId: this.getDeviceId(),
        ...report
      };
      reports.push(newReport);
      this._safeSetItem(REPORTS_KEY, reports);
      this.recordDeviceLog(newReport.officer, 'Operator', `Input Suhu (${newReport.location || ''})`);
      this.uploadReportToCloud(newReport); // Upload to Supabase in background
      return newReport;
    } catch (e) {
      console.error('Failed to save report:', e);
      return null;
    }
  },

  getDeletedIds() {
    try {
      return JSON.parse(localStorage.getItem(DELETED_IDS_KEY) || '[]');
    } catch (e) {
      return [];
    }
  },

  addDeletedId(id) {
    if (!id) return;
    try {
      const ids = this.getDeletedIds();
      if (!ids.includes(id)) {
        ids.push(id);
        if (ids.length > 500) ids.shift();
        localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(ids));
      }
    } catch (e) {}
  },

  deleteReport(id) {
    try {
      this.addDeletedId(id);
      const reports = this.getReports();
      const filtered = reports.filter(r => r.id !== id);
      this._safeSetItem(REPORTS_KEY, filtered);
      this.deleteRecordFromCloud('reports', id);
      return true;
    } catch (e) {
      console.error('Failed to delete report:', e);
      return false;
    }
  },

  async clearAllReports() {
    try {
      const nowIso = new Date().toISOString();
      localStorage.setItem(REPORTS_KEY, JSON.stringify([]));
      localStorage.setItem(REPORTS_RESET_KEY, nowIso);
      await this.clearTableFromCloud('reports');
      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      console.error('Failed to clear reports:', e);
      return false;
    }
  },

  // --- ATTENDANCE (Absensi Petugas) ---
  getAttendance() {
    try {
      const data = localStorage.getItem(ATTENDANCE_KEY);
      const resetStr = localStorage.getItem(ATTENDANCE_RESET_KEY);
      const resetTime = resetStr ? new Date(resetStr).getTime() : 0;
      const deletedIds = new Set(this.getDeletedIds());
      const parsed = data ? JSON.parse(data) : [];
      return parsed
        .filter(a => (!resetTime || new Date(a.timestamp).getTime() > resetTime) && !deletedIds.has(a.id))
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    } catch (e) {
      console.error('Failed to parse attendance:', e);
      return [];
    }
  },

  saveAttendance(attendance) {
    try {
      const list = this.getAttendance();
      const newEntry = {
        id: `att_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        deviceId: this.getDeviceId(),
        ...attendance
      };
      list.push(newEntry);
      this._safeSetItem(ATTENDANCE_KEY, list);
      this.recordDeviceLog(newEntry.officer, 'Operator', `Absen ${newEntry.type || ''}`);
      this.uploadAttendanceToCloud(newEntry); // Upload to Supabase in background
      return newEntry;
    } catch (e) {
      console.error('Failed to save attendance:', e);
      return null;
    }
  },

  deleteAttendance(id) {
    try {
      this.addDeletedId(id);
      const list = this.getAttendance();
      const filtered = list.filter(a => a.id !== id);
      this._safeSetItem(ATTENDANCE_KEY, filtered);
      this.deleteRecordFromCloud('attendance', id);
      return true;
    } catch (e) {
      return false;
    }
  },

  updateAttendance(updatedRecord) {
    try {
      const list = this.getAttendance();
      const idx = list.findIndex(a => a.id === updatedRecord.id);
      if (idx === -1) return false;
      list[idx] = updatedRecord;
      this._safeSetItem(ATTENDANCE_KEY, list);
      // Upload perubahan ke Supabase
      this.uploadAttendanceToCloud(updatedRecord);
      return true;
    } catch (e) {
      console.error('Failed to update attendance:', e);
      return false;
    }
  },

  async clearAllAttendance() {
    try {
      const nowIso = new Date().toISOString();
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify([]));
      localStorage.setItem(ATTENDANCE_RESET_KEY, nowIso);
      await this.clearTableFromCloud('attendance');
      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      console.error('Failed to clear attendance:', e);
      return false;
    }
  },

  // --- ACTIVITIES (Kegiatan Inspeksi & Analis) ---
  getActivities() {
    try {
      const data = localStorage.getItem(ACTIVITIES_KEY);
      return data ? JSON.parse(data).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) : [];
    } catch (e) {
      console.error('Failed to parse activities:', e);
      return [];
    }
  },

  saveActivity(activity) {
    try {
      const list = this.getActivities();
      const newEntry = {
        id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        deviceId: this.getDeviceId(),
        ...activity
      };
      list.push(newEntry);
      this._safeSetItem(ACTIVITIES_KEY, list);
      this.recordDeviceLog(newEntry.officer, 'Operator', 'Input Kegiatan');
      this.uploadActivityToCloud(newEntry);
      return newEntry;
    } catch (e) {
      console.error('Failed to save activity:', e);
      return null;
    }
  },

  async deleteRecordFromCloud(table, id) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = { 'apikey': key, 'Authorization': `Bearer ${key}` };
      await fetch(`${url}/rest/v1/${table}?id=eq.${id}`, { method: 'DELETE', headers });
    } catch (e) {
      console.error(`Failed to delete record from cloud table ${table}:`, e);
    }
  },

  async clearTableFromCloud(table) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = { 'apikey': key, 'Authorization': `Bearer ${key}` };
      await fetch(`${url}/rest/v1/${table}?id=not.is.null`, { method: 'DELETE', headers });
    } catch (e) {
      console.error(`Failed to clear cloud table ${table}:`, e);
    }
  },

  deleteActivity(id) {
    try {
      this.addDeletedId(id);
      const list = this.getActivities();
      const filtered = list.filter(a => a.id !== id);
      this._safeSetItem(ACTIVITIES_KEY, filtered);
      this.deleteRecordFromCloud('activities', id);
      return true;
    } catch (e) {
      return false;
    }
  },

  async clearAllActivities() {
    try {
      const nowIso = new Date().toISOString();
      localStorage.setItem(ACTIVITIES_KEY, JSON.stringify([]));
      localStorage.setItem(ACTIVITIES_RESET_KEY, nowIso);
      await this.clearTableFromCloud('activities');
      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      return false;
    }
  },

  async clearAllHandovers() {
    try {
      const nowIso = new Date().toISOString();
      localStorage.setItem(HANDOVERS_KEY, JSON.stringify([]));
      localStorage.setItem(HANDOVERS_RESET_KEY, nowIso);
      await this.clearTableFromCloud('handovers');
      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      return false;
    }
  },

  // --- HANDOVERS (Serah Terima Pekerjaan) ---
  getHandovers() {
    try {
      const data = localStorage.getItem(HANDOVERS_KEY);
      return data ? JSON.parse(data).sort((a, b) => new Date(b.sentAt || b.timestamp || Date.now()) - new Date(a.sentAt || a.timestamp || Date.now())) : [];
    } catch (e) {
      console.error('Failed to parse handovers:', e);
      return [];
    }
  },

  saveHandover(handover) {
    try {
      const list = this.getHandovers();
      const newEntry = {
        id: `ho_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        sentAt: new Date().toISOString(),
        status: 'pending',
        senderDeviceId: this.getDeviceId(),
        ...handover
      };
      list.push(newEntry);
      this._safeSetItem(HANDOVERS_KEY, list);
      this.recordDeviceLog(newEntry.senderName, 'Operator', 'Kirim Serah Terima');
      this.uploadHandoverToCloud(newEntry);
      return newEntry;
    } catch (e) {
      console.error('Failed to save handover:', e);
      return null;
    }
  },

  updateHandover(updatedRecord) {
    try {
      const list = this.getHandovers();
      const idx = list.findIndex(h => h.id === updatedRecord.id);
      if (idx === -1) return false;
      list[idx] = updatedRecord;
      this._safeSetItem(HANDOVERS_KEY, list);
      this.updateHandoverOnCloud(updatedRecord);
      return true;
    } catch (e) {
      console.error('Failed to update handover:', e);
      return false;
    }
  },

  deleteHandover(id) {
    try {
      const list = this.getHandovers();
      const filtered = list.filter(h => h.id !== id);
      this._safeSetItem(HANDOVERS_KEY, filtered);
      return true;
    } catch (e) {
      return false;
    }
  },

  // --- OFFICERS (Petugas) & USERS ---
  getUsers() {
    try {
      const data = localStorage.getItem(USERS_KEY);
      return data ? JSON.parse(data) : DEFAULT_USERS;
    } catch (e) {
      return DEFAULT_USERS;
    }
  },

  saveUser(user) {
    try {
      const users = this.getUsers();
      const existingIdx = users.findIndex(u => u.username.toLowerCase() === user.username.toLowerCase());
      const updatedUser = {
        password: 'operator123', // default
        jobdesk: 'suhu',         // default
        ...user
      };
      if (existingIdx >= 0) {
        users[existingIdx] = { ...users[existingIdx], ...updatedUser };
      } else {
        users.push(updatedUser);
      }
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      this.uploadUserToCloud(updatedUser);
      return true;
    } catch (e) {
      return false;
    }
  },

  deleteUser(username) {
    try {
      const users = this.getUsers();
      const filtered = users.filter(u => u.username.toLowerCase() !== username.toLowerCase());
      localStorage.setItem(USERS_KEY, JSON.stringify(filtered));
      this.deleteUserFromCloud(username);
      return true;
    } catch (e) {
      return false;
    }
  },

  changePassword(username, oldPassword, newPassword) {
    try {
      const users = this.getUsers();
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (user && user.password === oldPassword) {
        user.password = newPassword;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        this.uploadUserToCloud(user);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  resetPassword(username, newPassword) {
    try {
      const users = this.getUsers();
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (user) {
        user.password = newPassword;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        this.uploadUserToCloud(user);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  getOfficers() {
    const users = this.getUsers();
    return users.filter(u => u.role === 'Operator').map(u => u.username);
  },

  saveOfficer(name, jobdesk = 'suhu') {
    return this.saveUser({ username: name, role: 'Operator', password: 'operator123', jobdesk });
  },

  deleteOfficer(name) {
    return this.deleteUser(name);
  },

  // --- LOCATIONS ---
  getLocations() {
    try {
      const data = localStorage.getItem(LOCATIONS_KEY);
      if (!data) {
        localStorage.setItem(LOCATIONS_KEY, JSON.stringify(DEFAULT_LOCATIONS));
        return DEFAULT_LOCATIONS;
      }
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return DEFAULT_LOCATIONS;
      // Filter out any obsolete locations not in DEFAULT_LOCATIONS
      const valid = parsed.filter(l => DEFAULT_LOCATIONS.includes(l));
      DEFAULT_LOCATIONS.forEach(dl => {
        if (!valid.includes(dl)) valid.push(dl);
      });
      const sorted = DEFAULT_LOCATIONS.filter(l => valid.includes(l));
      if (valid.length !== parsed.length) {
        localStorage.setItem(LOCATIONS_KEY, JSON.stringify(sorted));
      }
      return sorted;
    } catch (e) {
      return DEFAULT_LOCATIONS;
    }
  },

  saveLocation(location) {
    try {
      const locations = this.getLocations();
      const trimmed = location.trim();
      if (trimmed && !locations.includes(trimmed)) {
        locations.push(trimmed);
        localStorage.setItem(LOCATIONS_KEY, JSON.stringify(locations));
        this.uploadSettingsToCloud();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  deleteLocation(location) {
    try {
      const locations = this.getLocations();
      const filtered = locations.filter(l => l !== location);
      localStorage.setItem(LOCATIONS_KEY, JSON.stringify(filtered));
      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      return false;
    }
  },

  // --- LOCATIONS PER JOBDESK ---
  getLocationsByJobdesk(jobdesk) {
    // 8 Stasiun kerja universal untuk semua jobdesk
    return this.getLocations();
  },

  saveLocationByJobdesk(jobdesk, location) {
    return this.saveLocation(location);
  },

  deleteLocationByJobdesk(jobdesk, location) {
    return this.deleteLocation(location);
  },

  // --- STATION COORDINATES (Per-station geofence - Opsi B) ---
  getStationCoords() {
    try {
      const data = localStorage.getItem(STATION_COORDS_KEY);
      const parsed = data ? JSON.parse(data) : {};
      const officialKeys = Object.keys(DEFAULT_STATION_COORDS);
      const result = {};
      officialKeys.forEach(st => {
        const p = parsed[st] || {};
        result[st] = {
          lat: (p.lat !== undefined && !isNaN(p.lat)) ? parseFloat(p.lat) : DEFAULT_STATION_COORDS[st].lat,
          lon: (p.lon !== undefined && !isNaN(p.lon)) ? parseFloat(p.lon) : DEFAULT_STATION_COORDS[st].lon,
          radius: (p.radius !== undefined && !isNaN(p.radius)) ? Math.max(100, parseInt(p.radius, 10)) : DEFAULT_STATION_COORDS[st].radius
        };
      });
      return result;
    } catch (e) {
      return DEFAULT_STATION_COORDS;
    }
  },

  getStationCoord(stationName) {
    if (!stationName) return null;
    const coords = this.getStationCoords();
    return coords[stationName] || DEFAULT_STATION_COORDS[stationName] || null;
  },

  saveStationCoord(stationName, lat, lon, radius) {
    try {
      const coords = this.getStationCoords();
      coords[stationName] = { lat: parseFloat(lat), lon: parseFloat(lon), radius: parseInt(radius, 10) };
      localStorage.setItem(STATION_COORDS_KEY, JSON.stringify(coords));
      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      return false;
    }
  },

  saveAllStationCoords(coordsObj) {
    try {
      localStorage.setItem(STATION_COORDS_KEY, JSON.stringify(coordsObj));
      this.uploadSettingsToCloud();
      return true;
    } catch (e) {
      return false;
    }
  },

  // --- SETTINGS ---
  getSettings() {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings) {
    try {
      const current = this.getSettings();
      const updated = { ...current, ...settings };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      this.uploadSettingsToCloud();
      return updated;
    } catch (e) {
      return null;
    }
  },

  // --- UTILS ---
  getTemperatureStatus(temp, settings = null) {
    const s = settings || this.getSettings();
    const t = parseFloat(temp);
    if (isNaN(t)) return { label: 'Invalid', class: 'status-invalid', color: '#6b7280' };
    
    if (t >= s.feverTempAlert) {
      return { label: 'PANAS (ALERT)', class: 'status-fever', color: '#ef4444' };
    } else if (t >= s.highTempAlert) {
      return { label: 'HANGAT (WARNING)', class: 'status-subfever', color: '#f59e0b' };
    } else {
      return { label: 'NORMAL', class: 'status-normal', color: '#10b981' };
    }
  },

  exportToCSV(reports) {
    if (!reports || reports.length === 0) return false;
    
    // Header
    const headers = ['ID Laporan', 'Waktu Pengukuran', 'Suhu (C)', 'Status', 'Lokasi', 'Nama Petugas', 'Catatan'];
    
    // Rows
    const rows = reports.map(r => {
      const statusObj = this.getTemperatureStatus(r.temperature);
      const formattedDate = new Date(r.timestamp).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      });
      return [
        r.id,
        formattedDate,
        r.temperature,
        statusObj.label,
        r.location,
        r.officer || '-',
        r.notes ? r.notes.replace(/\n/g, ' ') : '-'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    this.downloadFile(csvContent, 'Laporan_Suhu_ThermaScan');
    return true;
  },

  exportToExcel(reports) {
    if (!reports || reports.length === 0) return false;
    const headers = ['ID Laporan', 'Waktu Pengukuran', 'Suhu (°C)', 'Status', 'Lokasi', 'Nama Petugas', 'Catatan'];
    const rows = reports.map(r => {
      const statusObj = this.getTemperatureStatus(r.temperature);
      const formattedDate = new Date(r.timestamp).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      });
      return [
        r.id,
        formattedDate,
        Number(r.temperature),
        statusObj.label,
        r.location || '-',
        r.officer || '-',
        r.notes ? r.notes.replace(/\n/g, ' ') : '-'
      ];
    });
    return this.downloadExcel(headers, rows, 'Laporan Suhu', 'Laporan_Suhu_ThermaScan');
  },

  exportAttendanceToCSV(attendanceList) {
    if (!attendanceList || attendanceList.length === 0) return false;

    // Header
    const headers = ['ID Absen', 'Waktu Absen', 'Nama Petugas', 'Tipe Absensi', 'Latitude', 'Longitude', 'Akurasi GPS (m)', 'Link Google Maps', 'Terindikasi Fake GPS', 'Keterangan/Alasan'];

    // Rows
    const rows = attendanceList.map(a => {
      const formattedDate = new Date(a.timestamp).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      });
      const mapsLink = a.latitude && a.longitude ? `https://www.google.com/maps?q=${a.latitude},${a.longitude}` : '-';
      return [
        a.id,
        formattedDate,
        a.officer,
        a.type,
        a.latitude || '-',
        a.longitude || '-',
        a.gpsAccuracy || '-',
        mapsLink,
        a.isFakeGps ? 'YA' : 'TIDAK',
        a.notes ? a.notes.replace(/\n/g, ' ') : '-'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    this.downloadFile(csvContent, 'Laporan_Absensi_ThermaScan');
    return true;
  },

  exportAttendanceToExcel(attendanceList) {
    if (!attendanceList || attendanceList.length === 0) return false;
    const headers = ['ID Absen', 'Waktu Absen', 'Nama Petugas', 'Tipe Absensi', 'Latitude', 'Longitude', 'Akurasi GPS (m)', 'Link Google Maps', 'Terindikasi Fake GPS', 'Keterangan/Alasan'];
    const rows = attendanceList.map(a => {
      const formattedDate = new Date(a.timestamp).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      });
      const mapsLink = a.latitude && a.longitude ? `https://www.google.com/maps?q=${a.latitude},${a.longitude}` : '-';
      return [
        a.id,
        formattedDate,
        a.officer || '-',
        a.type || '-',
        a.latitude || '-',
        a.longitude || '-',
        a.gpsAccuracy || '-',
        mapsLink,
        a.isFakeGps ? 'YA' : 'TIDAK',
        a.notes ? a.notes.replace(/\n/g, ' ') : '-'
      ];
    });
    return this.downloadExcel(headers, rows, 'Data Absensi', 'Laporan_Absensi_ThermaScan');
  },

  exportActivitiesToCSV(activities) {
    if (!activities || activities.length === 0) return false;

    const headers = ['ID Kegiatan', 'Waktu', 'Jobdesk', 'Nama Petugas', 'Lokasi', 'Keterangan Kegiatan', 'Catatan Tambahan'];

    const rows = activities.map(a => {
      const formattedDate = new Date(a.timestamp).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      });
      return [
        a.id,
        formattedDate,
        a.jobdesk || '-',
        a.officer || '-',
        a.location || '-',
        a.description ? a.description.replace(/\n/g, ' ') : '-',
        a.notes ? a.notes.replace(/\n/g, ' ') : '-'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    this.downloadFile(csvContent, 'Laporan_Kegiatan_ThermaScan');
    return true;
  },

  exportActivitiesToExcel(activities) {
    if (!activities || activities.length === 0) return false;
    const headers = ['ID Kegiatan', 'Waktu', 'Jobdesk', 'Nama Petugas', 'Lokasi', 'Keterangan Kegiatan', 'Catatan Tambahan'];
    const rows = activities.map(a => {
      const formattedDate = new Date(a.timestamp).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      });
      return [
        a.id,
        formattedDate,
        a.jobdesk || '-',
        a.officer || '-',
        a.location || '-',
        a.description ? a.description.replace(/\n/g, ' ') : '-',
        a.notes ? a.notes.replace(/\n/g, ' ') : '-'
      ];
    });
    return this.downloadExcel(headers, rows, 'Data Kegiatan', 'Laporan_Kegiatan_ThermaScan');
  },

  exportHandoversToCSV(handovers) {
    if (!handovers || handovers.length === 0) return false;

    const headers = ['ID Handover', 'Waktu Kirim', 'Jobdesk', 'Shift Asal', 'Shift Tujuan', 'Nama Pengirim', 'Stasiun Pengirim', 'Nama Penerima', 'Stasiun Penerima', 'Waktu Diterima', 'Ringkasan', 'Masalah/Kendala', 'Catatan', 'Status'];

    const rows = handovers.map(h => {
      const formattedSentAt = h.sentAt ? new Date(h.sentAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
      const formattedReceivedAt = h.receivedAt ? new Date(h.receivedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
      return [
        h.id,
        formattedSentAt,
        h.jobdesk || '-',
        h.shiftFrom || '-',
        h.shiftTo || '-',
        h.senderName || '-',
        h.senderStation || '-',
        h.receiverName || '-',
        h.receiverStation || '-',
        formattedReceivedAt,
        h.summary ? h.summary.replace(/\n/g, ' ') : '-',
        h.issues ? h.issues.replace(/\n/g, ' ') : '-',
        h.notes ? h.notes.replace(/\n/g, ' ') : '-',
        h.status || '-'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    this.downloadFile(csvContent, 'Laporan_Handover_ThermaScan');
    return true;
  },

  exportHandoversToExcel(handovers) {
    if (!handovers || handovers.length === 0) return false;
    const headers = ['ID Handover', 'Waktu Kirim', 'Jobdesk', 'Shift Asal', 'Shift Tujuan', 'Nama Pengirim', 'Stasiun Pengirim', 'Nama Penerima', 'Stasiun Penerima', 'Waktu Diterima', 'Ringkasan', 'Masalah/Kendala', 'Catatan', 'Status'];
    const rows = handovers.map(h => {
      const formattedSentAt = h.sentAt ? new Date(h.sentAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
      const formattedReceivedAt = h.receivedAt ? new Date(h.receivedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
      return [
        h.id,
        formattedSentAt,
        h.jobdesk || '-',
        h.shiftFrom || '-',
        h.shiftTo || '-',
        h.senderName || '-',
        h.senderStation || '-',
        h.receiverName || '-',
        h.receiverStation || '-',
        formattedReceivedAt,
        h.summary ? h.summary.replace(/\n/g, ' ') : '-',
        h.issues ? h.issues.replace(/\n/g, ' ') : '-',
        h.notes ? h.notes.replace(/\n/g, ' ') : '-',
        h.status || '-'
      ];
    });
    return this.downloadExcel(headers, rows, 'Data Handover', 'Laporan_Handover_ThermaScan');
  },

  exportToPDF(reports) {
    if (!reports || reports.length === 0) return false;
    const doc = new jsPDF('landscape');
    
    doc.setFontSize(16);
    doc.text('Laporan Suhu ThermaScan', 14, 15);
    doc.setFontSize(10);
    doc.text(`Waktu Cetak: ${new Date().toLocaleString('id-ID')}`, 14, 22);

    const tableData = reports.map(r => {
      const statusObj = this.getTemperatureStatus(r.temperature);
      return [
        new Date(r.timestamp).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
        r.temperature,
        statusObj.label,
        r.location,
        r.officer || '-',
        r.notes || '-'
      ];
    });

    doc.autoTable({
      startY: 28,
      head: [['Waktu', 'Suhu (C)', 'Status', 'Lokasi', 'Petugas', 'Catatan']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }
    });

    doc.save('Laporan_Suhu_ThermaScan.pdf');
    return true;
  },

  exportActivitiesToPDF(activities) {
    if (!activities || activities.length === 0) return false;
    const doc = new jsPDF('landscape');
    
    doc.setFontSize(16);
    doc.text('Laporan Kegiatan ThermaScan', 14, 15);
    doc.setFontSize(10);
    doc.text(`Waktu Cetak: ${new Date().toLocaleString('id-ID')}`, 14, 22);

    const tableData = activities.map(a => [
      new Date(a.timestamp).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
      a.jobdesk || '-',
      a.officer || '-',
      a.location || '-',
      a.description || '-',
      a.notes || '-'
    ]);

    doc.autoTable({
      startY: 28,
      head: [['Waktu', 'Jobdesk', 'Petugas', 'Lokasi', 'Kegiatan', 'Catatan']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }
    });

    doc.save('Laporan_Kegiatan_ThermaScan.pdf');
    return true;
  },

  exportAttendanceToPDF(attendanceList) {
    if (!attendanceList || attendanceList.length === 0) return false;
    const doc = new jsPDF('landscape');
    
    doc.setFontSize(16);
    doc.text('Laporan Absensi Petugas', 14, 15);
    doc.setFontSize(10);
    doc.text(`Waktu Cetak: ${new Date().toLocaleString('id-ID')}`, 14, 22);

    // Hitung ringkasan kesimpulan
    let hadir = 0, cuti = 0, sakit = 0, izin = 0;
    attendanceList.forEach(a => {
      if (a.type === 'Check In' || a.type === 'Check Out') hadir++;
      else if (a.type === 'Cuti') cuti++;
      else if (a.type === 'Sakit') sakit++;
      else if (a.type === 'Izin') izin++;
    });

    // Tampilkan ringkasan
    doc.setFontSize(11);
    doc.text('Ringkasan Kehadiran:', 14, 30);
    doc.setFontSize(10);
    doc.text(`Hadir (Check In/Out): ${hadir}`, 14, 36);
    doc.text(`Sakit: ${sakit}`, 14, 42);
    doc.text(`Izin: ${izin}`, 14, 48);
    doc.text(`Cuti: ${cuti}`, 14, 54);

    const tableData = attendanceList.map(a => [
      new Date(a.timestamp).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
      a.officer,
      a.type,
      a.status || '-',
      (a.latitude && a.longitude) ? 'Ya' : 'Tidak',
      a.isFakeGps ? 'YA' : 'TIDAK',
      a.notes || '-'
    ]);

    doc.autoTable({
      startY: 60,
      head: [['Waktu', 'Petugas', 'Tipe', 'Status Approval', 'Ada GPS', 'Fake GPS', 'Catatan']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }
    });

    doc.save('Laporan_Absensi_ThermaScan.pdf');
    return true;
  },

  exportHandoversToPDF(handovers) {
    if (!handovers || handovers.length === 0) return false;
    const doc = new jsPDF('landscape');
    
    doc.setFontSize(16);
    doc.text('Laporan Serah Terima Pekerjaan (Handover) ThermaScan', 14, 15);
    doc.setFontSize(10);
    doc.text(`Waktu Cetak: ${new Date().toLocaleString('id-ID')}`, 14, 22);

    const tableData = handovers.map(h => [
      h.sentAt ? new Date(h.sentAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-',
      h.jobdesk || '-',
      `${h.shiftFrom || '-'} -> ${h.shiftTo || '-'}`,
      h.senderName || '-',
      h.receiverName || 'Menunggu',
      h.summary || '-',
      h.status || 'pending'
    ]);

    doc.autoTable({
      startY: 28,
      head: [['Waktu Kirim', 'Jobdesk', 'Shift', 'Pengirim', 'Penerima', 'Ringkasan', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] }
    });

    doc.save('Laporan_Handover_ThermaScan.pdf');
    return true;
  },

  exportAuditToCSV(auditList) {
    if (!auditList || auditList.length === 0) return false;

    const headers = [
      'ID Perangkat',
      'Status Audit',
      'Jumlah Operator Terdeteksi',
      'Daftar Operator (Aktivitas Terakhir)',
      'Pertama Terlihat',
      'Aktivitas Terakhir',
      'Catatan Kesimpulan'
    ];

    const rows = auditList.map(dev => {
      const userDetail = dev.users.map(u => `${u.name} (${u.count}x ${u.lastAction || 'Aktivitas'})`).join('; ');
      const formattedFirst = dev.firstSeen ? new Date(dev.firstSeen).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
      const formattedLast = dev.lastActive ? new Date(dev.lastActive).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
      const statusLabel = dev.isMultiAccount ? 'TERINDIKASI TITIP ABSEN (MULTI-AKUN)' : 'STERIL (1 AKUN)';
      const notes = dev.isMultiAccount 
        ? `PERINGATAN: Perangkat digunakan oleh ${dev.userCount} akun operator berbeda. Perlu konfirmasi fisik.`
        : 'Perangkat normal, hanya digunakan oleh 1 operator.';

      return [
        dev.deviceId,
        statusLabel,
        dev.userCount,
        userDetail,
        formattedFirst,
        formattedLast,
        notes
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\r\n');

    this.downloadFile(csvContent, 'Laporan_Audit_Perangkat_Titip_Absen');
    return true;
  },

  exportAuditToExcel(auditList) {
    if (!auditList || auditList.length === 0) return false;
    const headers = [
      'ID Perangkat (Device ID / Hardware)',
      'Status Indikasi Titip Absen',
      'Jumlah Akun Terdeteksi',
      'Rincian Operator Pengguna',
      'Pertama Kali Terdeteksi',
      'Aktivitas Terakhir',
      'Catatan Kesimpulan'
    ];

    const rows = auditList.map(dev => {
      const userDetail = dev.users.map(u => `${u.name} (${u.count}x ${u.lastAction || 'Aktivitas'})`).join('; ');
      const formattedFirst = dev.firstSeen ? new Date(dev.firstSeen).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
      const formattedLast = dev.lastActive ? new Date(dev.lastActive).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';
      const statusLabel = dev.isMultiAccount ? 'TERINDIKASI TITIP ABSEN (MULTI-AKUN)' : 'STERIL (1 AKUN)';
      const notes = dev.isMultiAccount 
        ? `PERINGATAN: Perangkat digunakan oleh ${dev.userCount} akun operator berbeda. Perlu konfirmasi fisik.`
        : 'Perangkat normal, hanya digunakan oleh 1 operator.';

      return [
        dev.deviceId,
        statusLabel,
        dev.userCount,
        userDetail,
        formattedFirst,
        formattedLast,
        notes
      ];
    });

    return this.downloadExcel(headers, rows, 'Audit Perangkat', 'Laporan_Audit_Perangkat_Titip_Absen');
  },

  exportAuditToPDF(auditList) {
    if (!auditList || auditList.length === 0) return false;
    const doc = new jsPDF('landscape');
    
    doc.setFontSize(16);
    doc.text('Laporan Audit Perangkat & Deteksi Titip Absen ThermaScan', 14, 15);
    doc.setFontSize(10);
    doc.text(`Waktu Cetak: ${new Date().toLocaleString('id-ID')}`, 14, 22);

    const multiCount = auditList.filter(d => d.isMultiAccount).length;
    doc.setFontSize(10);
    doc.setTextColor(multiCount > 0 ? 239 : 16, multiCount > 0 ? 68 : 185, multiCount > 0 ? 68 : 129);
    doc.text(`Ringkasan: ${auditList.length} Perangkat diaudit | ${multiCount} Terindikasi Multi-Akun (Titip Absen)`, 14, 28);
    doc.setTextColor(0, 0, 0);

    const tableData = auditList.map(dev => [
      dev.deviceId,
      dev.isMultiAccount ? 'TERINDIKASI' : 'STERIL',
      `${dev.userCount} Operator`,
      dev.users.map(u => `${u.name} (${u.count}x)`).join(', '),
      dev.lastActive ? new Date(dev.lastActive).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '-'
    ]);

    doc.autoTable({
      startY: 34,
      head: [['ID Perangkat', 'Status', 'Jumlah Akun', 'Daftar Operator Terdeteksi', 'Aktivitas Terakhir']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [220, 38, 38] }
    });

    doc.save('Laporan_Audit_Perangkat_Titip_Absen.pdf');
    return true;
  },

  // --- CLOUD SYNC CONFIG (SUPABASE) ---
  getSupabaseConfig() {
    const DEFAULT_URL = 'https://nenkqvmeyuwaqsnlrorl.supabase.co';
    const DEFAULT_KEY = 'sb_publishable_Vs6arpR7zPtsxa2DxWWMbg_MAOHwW46';

    let storedUrl = localStorage.getItem('thermascan_supabase_url');
    let storedKey = localStorage.getItem('thermascan_supabase_key');

    // Automatically migrate users from old database or invalid state
    if (!storedUrl || !storedUrl.startsWith('http') || storedUrl.includes('xevvfgbzmybyehlaiisx')) {
      storedUrl = DEFAULT_URL;
      localStorage.setItem('thermascan_supabase_url', DEFAULT_URL);
      localStorage.setItem('thermascan_supabase_key', DEFAULT_KEY);
      storedKey = DEFAULT_KEY;
    }
    if (!storedKey || storedKey.length < 20 || storedKey.includes('nhgq0NRhvniCXK5ETG22-w_OspHUO2q')) {
      storedKey = DEFAULT_KEY;
      localStorage.setItem('thermascan_supabase_key', DEFAULT_KEY);
    }

    return {
      url: storedUrl,
      key: storedKey
    };
  },

  saveSupabaseConfig(url, key) {
    const cleanedUrl = url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
    localStorage.setItem('thermascan_supabase_url', cleanedUrl);
    localStorage.setItem('thermascan_supabase_key', key.trim());
    return true;
  },

  async testSupabaseConnection(url, key) {
    try {
      const cleanedUrl = url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      };
      const res = await fetch(`${cleanedUrl}/rest/v1/reports?select=id&limit=1`, { headers });
      return res.ok;
    } catch (e) {
      console.error('Connection test failed:', e);
      return false;
    }
  },

  async _fetchAllSupabase(endpoint, headers, batchSize = 1000) {
    let allRows = [];
    let offset = 0;
    while (true) {
      const sep = endpoint.includes('?') ? '&' : '?';
      const pageUrl = `${endpoint}${sep}limit=${batchSize}&offset=${offset}`;
      try {
        const res = await fetch(pageUrl, { headers });
        if (!res.ok) break;
        const chunk = await res.json();
        if (!Array.isArray(chunk) || chunk.length === 0) break;
        allRows.push(...chunk);
        if (chunk.length < batchSize) break;
        offset += batchSize;
      } catch (err) {
        console.warn('Pagination fetch interrupted:', err);
        break;
      }
    }
    return allRows;
  },

  async syncWithCloud(days = 2) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return null;

    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      };

      // Super Egress & Memory Saver: default to last 2 days of cloud data for daily operations
      let dateFilter = '';
      let filterDate = null;
      if (days && days !== 'all') {
        const d = new Date();
        d.setDate(d.getDate() - (parseInt(days, 10) || 2));
        filterDate = d;
        dateFilter = `&timestamp=gte.${d.toISOString()}`;
      }

      // 1. Fetch from Supabase (Omit heavy base64 image column to save bandwidth and avoid localStorage quota limit)
      let cloudReports = await this._fetchAllSupabase(`${url}/rest/v1/reports?select=id,timestamp,officer,location,equipment_name,temperature,notes,status,jobdesk${dateFilter}&order=timestamp.desc`, headers);
      cloudReports = cloudReports.map(r => ({
        id: r.id,
        timestamp: r.timestamp,
        officer: r.officer,
        location: r.location,
        equipmentName: r.equipment_name || r.equipmentName || '',
        temperature: r.temperature,
        notes: r.notes || '',
        image: '',
        status: r.status || 'Normal',
        jobdesk: r.jobdesk || 'suhu'
      }));

      let cloudAtt = await this._fetchAllSupabase(`${url}/rest/v1/attendance?select=id,timestamp,officer,jobdesk,type,image,latitude,longitude,gps_accuracy,is_fake_gps,notes,status,spv_approval,manager_approval${dateFilter}&order=timestamp.desc`, headers);
      
      // Convert cloud snake_case keys to camelCase for local React state
      cloudAtt = cloudAtt.map(a => ({
        id: a.id,
        timestamp: a.timestamp,
        officer: a.officer,
        jobdesk: a.jobdesk || 'suhu',
        type: a.type,
        image: a.image || '',
        latitude: a.latitude,
        longitude: a.longitude,
        gpsAccuracy: a.gps_accuracy !== undefined ? a.gps_accuracy : a.gpsAccuracy,
        isFakeGps: a.is_fake_gps !== undefined ? a.is_fake_gps : a.isFakeGps,
        notes: a.notes,
        status: a.status || 'Disetujui',
        spvApproval: a.spv_approval !== undefined ? a.spv_approval : a.spvApproval,
        managerApproval: a.manager_approval !== undefined ? a.manager_approval : a.managerApproval
      }));

      // Active Reset Markers & Tombstones
      const attResetStr = localStorage.getItem(ATTENDANCE_RESET_KEY);
      const attResetTime = attResetStr ? new Date(attResetStr).getTime() : 0;
      const repResetStr = localStorage.getItem(REPORTS_RESET_KEY);
      const repResetTime = repResetStr ? new Date(repResetStr).getTime() : 0;
      const deletedIds = new Set(this.getDeletedIds());

      // 2. Merge Reports (Respect reset timestamp and deleted IDs)
      cloudReports = cloudReports.filter(r => (!repResetTime || new Date(r.timestamp).getTime() > repResetTime) && !deletedIds.has(r.id));
      const localReports = this.getReports().filter(r => (!repResetTime || new Date(r.timestamp).getTime() > repResetTime) && !deletedIds.has(r.id));
      const mergedReportsMap = new Map();
      
      // Load cloud first
      cloudReports.forEach(r => mergedReportsMap.set(r.id, r));
      // Overwrite/Add local
      localReports.forEach(r => mergedReportsMap.set(r.id, r));
      
      const mergedReports = Array.from(mergedReportsMap.values())
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
      this._safeSetItem(REPORTS_KEY, mergedReports);

      // 3. Merge Attendance (Respect reset timestamp and deleted IDs)
      cloudAtt = cloudAtt.filter(a => (!attResetTime || new Date(a.timestamp).getTime() > attResetTime) && !deletedIds.has(a.id));
      const localAtt = this.getAttendance().filter(a => (!attResetTime || new Date(a.timestamp).getTime() > attResetTime) && !deletedIds.has(a.id));
      const mergedAttMap = new Map();
      
      cloudAtt.forEach(a => mergedAttMap.set(a.id, a));
      localAtt.forEach(a => mergedAttMap.set(a.id, a));
      
      const mergedAtt = Array.from(mergedAttMap.values())
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
      this._safeSetItem(ATTENDANCE_KEY, mergedAtt);

      // 4. Upload missing local reports to cloud (skip deleted/reset records)
      const cloudReportIds = new Set(cloudReports.map(r => r.id));
      const reportsToUpload = localReports.filter(r => 
        !cloudReportIds.has(r.id) && 
        (!filterDate || new Date(r.timestamp) >= filterDate) &&
        (!repResetTime || new Date(r.timestamp).getTime() > repResetTime) &&
        !deletedIds.has(r.id)
      );
      
      for (const r of reportsToUpload) {
        const mapped = {
          id: r.id,
          timestamp: r.timestamp,
          officer: r.officer,
          location: r.location,
          equipment_name: r.equipmentName || r.equipment_name || '',
          temperature: r.temperature,
          notes: r.notes || null,
          image: null,
          status: r.status || 'Normal',
          jobdesk: r.jobdesk || 'suhu'
        };
        await fetch(`${url}/rest/v1/reports`, {
          method: 'POST',
          headers: { ...headers, 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify(mapped)
        });
      }

      // 5. Upload missing local attendance to cloud (skip deleted/reset records)
      const cloudAttIds = new Set(cloudAtt.map(a => a.id));
      const attToUpload = localAtt.filter(a => 
        !cloudAttIds.has(a.id) && 
        (!filterDate || new Date(a.timestamp) >= filterDate) &&
        (!attResetTime || new Date(a.timestamp).getTime() > attResetTime) &&
        !deletedIds.has(a.id)
      );
      
      for (const a of attToUpload) {
        const mapped = {
          id: a.id,
          timestamp: a.timestamp,
          officer: a.officer,
          jobdesk: a.jobdesk || 'suhu',
          type: a.type,
          image: a.type === 'Sakit' ? (a.image || null) : null,
          latitude: a.latitude,
          longitude: a.longitude,
          gps_accuracy: a.gpsAccuracy,
          is_fake_gps: a.isFakeGps,
          notes: a.notes || null,
          status: a.status || 'Disetujui',
          spv_approval: a.spvApproval || null,
          manager_approval: a.managerApproval || null
        };
        await fetch(`${url}/rest/v1/attendance`, {
          method: 'POST',
          headers,
          body: JSON.stringify(mapped)
        });
      }

      // 6. Fetch activities from cloud
      let cloudActivities = [];
      try {
        cloudActivities = await this._fetchAllSupabase(`${url}/rest/v1/activities?select=*${dateFilter}&order=timestamp.desc`, headers);
      } catch (e) {
        // Table might not exist yet, that's ok
      }

      // 7. Merge Activities
      const localActivities = this.getActivities();
      const mergedActMap = new Map();
      cloudActivities.forEach(a => mergedActMap.set(a.id, a));
      localActivities.forEach(a => mergedActMap.set(a.id, a));
      const mergedActivities = Array.from(mergedActMap.values())
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      this._safeSetItem(ACTIVITIES_KEY, mergedActivities);

      // 8. Upload missing local activities to cloud
      const cloudActIds = new Set(cloudActivities.map(a => a.id));
      const actToUpload = localActivities.filter(a => !cloudActIds.has(a.id) && (!filterDate || new Date(a.timestamp) >= filterDate));
      for (const a of actToUpload) {
        try {
          const actMapped = { ...a, image: null };
          await fetch(`${url}/rest/v1/activities`, {
            method: 'POST',
            headers,
            body: JSON.stringify(actMapped)
          });
        } catch (e) {
          // Ignore if table doesn't exist
        }
      }

      // 8.5. Fetch & Merge Handovers from cloud
      try {
        const cloudHandovers = await this.fetchHandoversFromCloud();
        const localHandovers = this.getHandovers();
        const mergedHoMap = new Map();
        cloudHandovers.forEach(h => mergedHoMap.set(h.id, h));
        localHandovers.forEach(h => mergedHoMap.set(h.id, h));
        const mergedHandovers = Array.from(mergedHoMap.values())
          .sort((a, b) => new Date(b.sentAt || b.timestamp || Date.now()) - new Date(a.sentAt || a.timestamp || Date.now()));
        this._safeSetItem(HANDOVERS_KEY, mergedHandovers);

        // Upload missing local handovers to cloud
        const cloudHoIds = new Set(cloudHandovers.map(h => h.id));
        const hoToUpload = localHandovers.filter(h => !cloudHoIds.has(h.id));
        for (const h of hoToUpload) {
          await this.uploadHandoverToCloud(h);
        }
      } catch (e) {
        // Ignore if table doesn't exist
      }

      // 9. Fetch users from cloud
      let cloudUsers = [];
      try {
        const userRes = await fetch(`${url}/rest/v1/users?select=*`, { headers });
        cloudUsers = userRes.ok ? await userRes.json() : [];
      } catch (e) {
        // Table might not exist yet
      }

      // 10. Merge Users — cloud diambil dulu, lalu LOCAL menimpa (agar koreksi jobdesk dari kode tetap berlaku)
      const localUsers = this.getUsers();
      let mergedUsers = localUsers;
      
      if (cloudUsers.length > 0) {
        const mergedUserMap = new Map();
        // Cloud dimasukkan dulu
        cloudUsers.forEach(u => mergedUserMap.set(u.username.toLowerCase(), {
          username: u.username,
          role: u.role,
          password: u.password,
          jobdesk: u.jobdesk || 'suhu'
        }));
        // LOCAL menimpa cloud — agar DEFAULT_USERS yang sudah dikoreksi selalu menang
        localUsers.forEach(u => mergedUserMap.set(u.username.toLowerCase(), u));
        mergedUsers = Array.from(mergedUserMap.values());
        localStorage.setItem(USERS_KEY, JSON.stringify(mergedUsers));

      }

      // 11. Upload missing local users to cloud
      const cloudUsernames = new Set(cloudUsers.map(u => u.username.toLowerCase()));
      const usersToUpload = localUsers.filter(u => !cloudUsernames.has(u.username.toLowerCase()));
      for (const u of usersToUpload) {
        try {
          await fetch(`${url}/rest/v1/users`, {
            method: 'POST',
            headers: { ...headers, 'Prefer': 'resolution=merge-duplicates' },
            body: JSON.stringify({
              username: u.username,
              role: u.role,
              password: u.password,
              jobdesk: u.jobdesk || 'suhu'
            })
          });
        } catch (e) {
          // Ignore
        }
      }

      // 12. Fetch & Merge settings (locations, stationCoords, geofence) from cloud
      try {
        await this.fetchSettingsFromCloud();
      } catch (e) {
        // Ignore if table doesn't exist
      }

      const mergedHandovers = this.getHandovers();
      return { reports: mergedReports, attendance: mergedAtt, activities: mergedActivities, handovers: mergedHandovers };
    } catch (e) {
      console.error("Sync failed:", e);
      throw e;
    }
  },

  async uploadReportToCloud(report) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      };
      const mapped = {
        id: report.id,
        timestamp: report.timestamp,
        officer: report.officer,
        location: report.location,
        equipment_name: report.equipmentName || report.equipment_name || '',
        temperature: report.temperature,
        notes: report.notes || null,
        image: report.image || null,
        status: report.status || 'Normal',
        jobdesk: report.jobdesk || 'suhu'
      };
      await fetch(`${url}/rest/v1/reports`, {
        method: 'POST',
        headers,
        body: JSON.stringify(mapped)
      });
    } catch (e) {
      console.error("Failed to upload report to cloud:", e);
    }
  },

  async uploadAttendanceToCloud(attendance) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      };
      
      const mapped = {
        id: attendance.id,
        timestamp: attendance.timestamp,
        officer: attendance.officer,
        jobdesk: attendance.jobdesk || 'suhu',
        type: attendance.type,
        image: attendance.image,
        latitude: attendance.latitude,
        longitude: attendance.longitude,
        gps_accuracy: attendance.gpsAccuracy,
        is_fake_gps: attendance.isFakeGps,
        notes: attendance.notes || null,
        status: attendance.status || 'Disetujui',
        spv_approval: attendance.spvApproval ? (typeof attendance.spvApproval === 'object' ? JSON.stringify(attendance.spvApproval) : attendance.spvApproval) : null,
        manager_approval: attendance.managerApproval ? (typeof attendance.managerApproval === 'object' ? JSON.stringify(attendance.managerApproval) : attendance.managerApproval) : null
      };

      await fetch(`${url}/rest/v1/attendance`, {
        method: 'POST',
        headers,
        body: JSON.stringify(mapped)
      });
    } catch (e) {
      console.error("Failed to upload attendance to cloud:", e);
    }
  },

  updateAttendanceStatus(id, status, approverName, role) {
    try {
      const list = this.getAttendance();
      const entry = list.find(a => a.id === id);
      if (entry) {
        entry.status = status;
        if (role === 'Supervisor') {
          entry.spvApproval = approverName;
        } else if (role === 'Manager') {
          entry.managerApproval = approverName;
        }
        localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(list));
        this.updateAttendanceOnCloud(entry);
        return entry;
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  async updateAttendanceOnCloud(attendance) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      };
      
      const mapped = {
        id: attendance.id,
        timestamp: attendance.timestamp,
        officer: attendance.officer,
        jobdesk: attendance.jobdesk || 'suhu',
        type: attendance.type,
        image: attendance.image,
        latitude: attendance.latitude,
        longitude: attendance.longitude,
        gps_accuracy: attendance.gpsAccuracy,
        is_fake_gps: attendance.isFakeGps,
        notes: attendance.notes || null,
        status: attendance.status || 'Disetujui',
        spv_approval: attendance.spvApproval ? (typeof attendance.spvApproval === 'object' ? JSON.stringify(attendance.spvApproval) : attendance.spvApproval) : null,
        manager_approval: attendance.managerApproval ? (typeof attendance.managerApproval === 'object' ? JSON.stringify(attendance.managerApproval) : attendance.managerApproval) : null
      };

      await fetch(`${url}/rest/v1/attendance?id=eq.${attendance.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(mapped)
      });
    } catch (e) {
      console.error("Failed to update attendance on cloud:", e);
    }
  },

  async uploadActivityToCloud(activity) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      };
      await fetch(`${url}/rest/v1/activities`, {
        method: 'POST',
        headers,
        body: JSON.stringify(activity)
      });
    } catch (e) {
      console.error("Failed to upload activity to cloud:", e);
    }
  },

  async uploadHandoverToCloud(handover) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      };
      const mapped = {
        id: handover.id,
        type: handover.type,
        jobdesk: handover.jobdesk,
        shift_from: handover.shiftFrom || null,
        shift_to: handover.shiftTo || null,
        sender_name: handover.senderName,
        sender_station: handover.senderStation || null,
        sender_lat: handover.senderLat || null,
        sender_lon: handover.senderLon || null,
        sent_at: handover.sentAt || new Date().toISOString(),
        summary: handover.summary || '',
        issues: handover.issues || '',
        notes: handover.notes || '',
        receiver_name: handover.receiverName || null,
        receiver_station: handover.receiverStation || null,
        receiver_lat: handover.receiverLat || null,
        receiver_lon: handover.receiverLon || null,
        received_at: handover.receivedAt || null,
        piket_date: handover.piketDate || null,
        piket_checklist: handover.piketChecklist ? (typeof handover.piketChecklist === 'string' ? handover.piketChecklist : JSON.stringify(handover.piketChecklist)) : null,
        sender_from: handover.senderFrom || 'personnel',
        status: handover.status || 'pending',
        notified_spv: handover.notifiedSpv || false,
        notified_manager: handover.notifiedManager || false
      };
      await fetch(`${url}/rest/v1/handovers`, {
        method: 'POST',
        headers,
        body: JSON.stringify(mapped)
      });
    } catch (e) {
      console.error("Failed to upload handover to cloud:", e);
    }
  },

  async updateHandoverOnCloud(handover) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      };
      const mapped = {
        id: handover.id,
        type: handover.type,
        jobdesk: handover.jobdesk,
        shift_from: handover.shiftFrom || null,
        shift_to: handover.shiftTo || null,
        sender_name: handover.senderName,
        sender_station: handover.senderStation || null,
        sender_lat: handover.senderLat || null,
        sender_lon: handover.senderLon || null,
        sent_at: handover.sentAt || new Date().toISOString(),
        summary: handover.summary || '',
        issues: handover.issues || '',
        notes: handover.notes || '',
        receiver_name: handover.receiverName || null,
        receiver_station: handover.receiverStation || null,
        receiver_lat: handover.receiverLat || null,
        receiver_lon: handover.receiverLon || null,
        received_at: handover.receivedAt || null,
        piket_date: handover.piketDate || null,
        piket_checklist: handover.piketChecklist ? (typeof handover.piketChecklist === 'string' ? handover.piketChecklist : JSON.stringify(handover.piketChecklist)) : null,
        sender_from: handover.senderFrom || 'personnel',
        status: handover.status || 'pending',
        notified_spv: handover.notifiedSpv || false,
        notified_manager: handover.notifiedManager || false
      };
      await fetch(`${url}/rest/v1/handovers?id=eq.${handover.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(mapped)
      });
    } catch (e) {
      console.error("Failed to update handover on cloud:", e);
    }
  },

  async fetchHandoversFromCloud() {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return [];
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      };
      const res = await fetch(`${url}/rest/v1/handovers?select=*`, { headers });
      if (!res.ok) return [];
      const cloudData = await res.json();
      return cloudData.map(h => ({
        id: h.id,
        type: h.type,
        jobdesk: h.jobdesk,
        shiftFrom: h.shift_from,
        shiftTo: h.shift_to,
        senderName: h.sender_name,
        senderStation: h.sender_station,
        senderLat: h.sender_lat,
        senderLon: h.sender_lon,
        sentAt: h.sent_at,
        summary: h.summary,
        issues: h.issues,
        notes: h.notes,
        receiverName: h.receiver_name,
        receiverStation: h.receiver_station,
        receiverLat: h.receiver_lat,
        receiverLon: h.receiver_lon,
        receivedAt: h.received_at,
        piketDate: h.piket_date,
        piketChecklist: h.piket_checklist ? (typeof h.piket_checklist === 'string' ? JSON.parse(h.piket_checklist) : h.piket_checklist) : null,
        senderFrom: h.sender_from,
        status: h.status,
        notifiedSpv: h.notified_spv,
        notifiedManager: h.notified_manager
      }));
    } catch (e) {
      console.error("Failed to fetch handovers from cloud:", e);
      return [];
    }
  },

  async fetchDatasetForPeriod(type, startDate, endDate) {
    if (type === 'audit') {
      const auditList = typeof this.getMultiAccountAudit === 'function' ? this.getMultiAccountAudit() : [];
      return auditList.filter(item => {
        const ts = item.lastActive || item.timestamp;
        if (!ts) return true;
        const itemDate = new Date(ts);
        const afterStart = startDate ? itemDate >= new Date(startDate.includes('T') ? startDate : `${startDate}T00:00:00`) : true;
        const beforeEnd = endDate ? itemDate <= new Date(endDate.includes('T') ? endDate : `${endDate}T23:59:59.999`) : true;
        return afterStart && beforeEnd;
      });
    }

    const { url, key } = this.getSupabaseConfig();
    let cloudRows = [];
    const deletedIds = new Set(this.getDeletedIds());

    if (url && key) {
      try {
        const headers = {
          'apikey': key,
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json'
        };

        let table = 'reports';
        let selectCols = 'id,timestamp,officer,location,equipment_name,temperature,notes,status,jobdesk';
        let dateCol = 'timestamp';

        if (type === 'absensi' || type === 'attendance') {
          table = 'attendance';
          selectCols = 'id,timestamp,officer,jobdesk,type,latitude,longitude,gps_accuracy,is_fake_gps,notes,status,spv_approval,manager_approval';
          dateCol = 'timestamp';
        } else if (type === 'kegiatan' || type === 'activities') {
          table = 'activities';
          selectCols = '*';
          dateCol = 'timestamp';
        } else if (type === 'handover' || type === 'handovers') {
          table = 'handovers';
          selectCols = '*';
          dateCol = 'sent_at';
        }

        let dateFilter = '';
        if (startDate) {
          const s = new Date(startDate.includes('T') ? startDate : `${startDate}T00:00:00`);
          dateFilter += `&${dateCol}=gte.${s.toISOString()}`;
        }
        if (endDate) {
          const e = new Date(endDate.includes('T') ? endDate : `${endDate}T23:59:59.999`);
          dateFilter += `&${dateCol}=lte.${e.toISOString()}`;
        }

        const rawCloud = await this._fetchAllSupabase(`${url}/rest/v1/${table}?select=${selectCols}${dateFilter}&order=${dateCol}.desc`, headers);

        // Map column names based on dataset type
        if (type === 'suhu' || type === 'reports') {
          cloudRows = rawCloud.map(r => ({
            id: r.id,
            timestamp: r.timestamp,
            officer: r.officer,
            location: r.location,
            equipmentName: r.equipment_name || r.equipmentName || '',
            temperature: r.temperature,
            notes: r.notes || '',
            image: '',
            status: r.status || 'Normal',
            jobdesk: r.jobdesk || 'suhu'
          }));
        } else if (type === 'absensi' || type === 'attendance') {
          cloudRows = rawCloud.map(a => ({
            id: a.id,
            timestamp: a.timestamp,
            officer: a.officer,
            jobdesk: a.jobdesk || 'suhu',
            type: a.type,
            image: a.image || '',
            latitude: a.latitude,
            longitude: a.longitude,
            gpsAccuracy: a.gps_accuracy !== undefined ? a.gps_accuracy : a.gpsAccuracy,
            isFakeGps: a.is_fake_gps !== undefined ? a.is_fake_gps : a.isFakeGps,
            notes: a.notes,
            status: a.status || 'Disetujui',
            spvApproval: a.spv_approval !== undefined ? a.spv_approval : a.spvApproval,
            managerApproval: a.manager_approval !== undefined ? a.manager_approval : a.managerApproval
          }));
        } else if (type === 'handover' || type === 'handovers') {
          cloudRows = rawCloud.map(h => ({
            id: h.id,
            type: h.type,
            jobdesk: h.jobdesk,
            shiftFrom: h.shift_from || h.shiftFrom,
            shiftTo: h.shift_to || h.shiftTo,
            senderName: h.sender_name || h.senderName,
            senderStation: h.sender_station || h.senderStation,
            senderLat: h.sender_lat || h.senderLat,
            senderLon: h.sender_lon || h.senderLon,
            sentAt: h.sent_at || h.sentAt,
            summary: h.summary,
            issues: h.issues,
            notes: h.notes,
            receiverName: h.receiver_name || h.receiverName,
            receiverStation: h.receiver_station || h.receiverStation,
            receiverLat: h.receiver_lat || h.receiverLat,
            receiverLon: h.receiver_lon || h.receiverLon,
            receivedAt: h.received_at || h.receivedAt,
            piketDate: h.piket_date || h.piketDate,
            piketChecklist: h.piket_checklist ? (typeof h.piket_checklist === 'string' ? JSON.parse(h.piket_checklist) : h.piket_checklist) : (h.piketChecklist || null),
            senderFrom: h.sender_from || h.senderFrom,
            status: h.status,
            notifiedSpv: h.notified_spv !== undefined ? h.notified_spv : h.notifiedSpv,
            notifiedManager: h.notified_manager !== undefined ? h.notified_manager : h.notifiedManager
          }));
        } else {
          cloudRows = rawCloud;
        }
      } catch (err) {
        console.warn("fetchDatasetForPeriod cloud fetch error, falling back to local:", err);
      }
    }

    // Filter cloud items by deletedIds and reset markers
    cloudRows = cloudRows.filter(r => !deletedIds.has(r.id));
    if (type === 'absensi' || type === 'attendance') {
      const attResetStr = localStorage.getItem(ATTENDANCE_RESET_KEY);
      const attResetTime = attResetStr ? new Date(attResetStr).getTime() : 0;
      if (attResetTime) cloudRows = cloudRows.filter(r => new Date(r.timestamp).getTime() > attResetTime);
    } else if (type === 'suhu' || type === 'reports') {
      const repResetStr = localStorage.getItem(REPORTS_RESET_KEY);
      const repResetTime = repResetStr ? new Date(repResetStr).getTime() : 0;
      if (repResetTime) cloudRows = cloudRows.filter(r => new Date(r.timestamp).getTime() > repResetTime);
    }

    // Merge with local items (to capture any offline or newly added local data)
    let localItems = [];
    if (type === 'suhu' || type === 'reports') localItems = this.getReports();
    else if (type === 'absensi' || type === 'attendance') localItems = this.getAttendance();
    else if (type === 'kegiatan' || type === 'activities') localItems = this.getActivities();
    else if (type === 'handover' || type === 'handovers') localItems = this.getHandovers();

    const mergedMap = new Map();
    cloudRows.forEach(r => mergedMap.set(r.id, r));
    localItems.forEach(item => {
      if (!deletedIds.has(item.id)) {
        const ts = item.timestamp || item.sentAt || item.sent_at;
        if (ts) {
          const itemDate = new Date(ts);
          const afterStart = startDate ? itemDate >= new Date(startDate.includes('T') ? startDate : `${startDate}T00:00:00`) : true;
          const beforeEnd = endDate ? itemDate <= new Date(endDate.includes('T') ? endDate : `${endDate}T23:59:59.999`) : true;
          if (afterStart && beforeEnd) {
            mergedMap.set(item.id, item);
          }
        } else {
          mergedMap.set(item.id, item);
        }
      }
    });

    return Array.from(mergedMap.values()).sort((a, b) => {
      const ta = new Date(a.timestamp || a.sentAt || a.sent_at || 0).getTime();
      const tb = new Date(b.timestamp || b.sentAt || b.sent_at || 0).getTime();
      return tb - ta;
    });
  },

  async countDatasetForPeriod(type, startDate, endDate) {
    if (type === 'audit') {
      const auditList = typeof this.getMultiAccountAudit === 'function' ? this.getMultiAccountAudit() : [];
      return auditList.filter(item => {
        const ts = item.lastActive || item.timestamp;
        if (!ts) return true;
        const itemDate = new Date(ts);
        const afterStart = startDate ? itemDate >= new Date(startDate) : true;
        const beforeEnd = endDate ? itemDate <= new Date(endDate + 'T23:59:59.999') : true;
        return afterStart && beforeEnd;
      }).length;
    }

    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return null;

    let table = 'reports';
    let dateCol = 'timestamp';
    if (type === 'absensi' || type === 'attendance') {
      table = 'attendance';
      dateCol = 'timestamp';
    } else if (type === 'kegiatan' || type === 'activities') {
      table = 'activities';
      dateCol = 'timestamp';
    } else if (type === 'handover' || type === 'handovers') {
      table = 'handovers';
      dateCol = 'sent_at';
    }

    let dateFilter = '';
    if (startDate) {
      const s = new Date(startDate.includes('T') ? startDate : `${startDate}T00:00:00`);
      dateFilter += `&${dateCol}=gte.${s.toISOString()}`;
    }
    if (endDate) {
      const e = new Date(endDate.includes('T') ? endDate : `${endDate}T23:59:59.999`);
      dateFilter += `&${dateCol}=lte.${e.toISOString()}`;
    }

    try {
      const res = await fetch(`${url}/rest/v1/${table}?select=id${dateFilter}&limit=1`, {
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${key}`,
          'Prefer': 'count=exact'
        }
      });
      if (!res.ok) return null;
      const cr = res.headers.get('content-range');
      if (cr && cr.includes('/')) {
        const total = parseInt(cr.split('/')[1], 10);
        return isNaN(total) ? 0 : total;
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  downloadExcel(headers, rows, sheetName = 'Data', fileNamePrefix = 'Export') {
    try {
      const XLSX = (typeof window !== 'undefined' && window.XLSX) ? window.XLSX : null;
      if (!XLSX) {
        const csvContent = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(','))].join('\r\n');
        return this.downloadFile(csvContent, fileNamePrefix);
      }
      const data = [headers, ...rows];
      const ws = XLSX.utils.aoa_to_sheet(data);

      // Auto-fit column widths
      const colWidths = headers.map((h, colIndex) => {
        let maxLen = String(h || '').length;
        rows.forEach(r => {
          const val = r[colIndex];
          if (val !== undefined && val !== null) {
            const lines = String(val).split('\n');
            lines.forEach(l => {
              if (l.length > maxLen) maxLen = l.length;
            });
          }
        });
        return { wch: Math.min(Math.max(maxLen + 3, 10), 60) };
      });
      ws['!cols'] = colWidths;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, sheetName.substring(0, 31));

      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const fileName = `${fileNamePrefix}_${dateStr}.xlsx`;

      // Universal browser download using Blob (safe across all browsers & PWAs)
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 300);
      return true;
    } catch (e) {
      console.error('Failed to export Excel:', e);
      return false;
    }
  },

  downloadFile(content, fileNamePrefix) {
    const formattedContent = content.startsWith('sep=') ? content : `sep=,\r\n${content}`;
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), formattedContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileNamePrefix}_${dateStr}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  async uploadUserToCloud(user) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = { 'apikey': key, 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' };
      // Attempt to upsert/merge the user based on unique constraint
      await fetch(`${url}/rest/v1/users`, {
        method: 'POST',
        headers: { ...headers, 'Prefer': 'resolution=merge-duplicates' },
        body: JSON.stringify({
          username: user.username,
          role: user.role,
          password: user.password,
          jobdesk: user.jobdesk || 'suhu'
        })
      });
    } catch (e) {
      console.error("Failed to upload user to cloud:", e);
    }
  },

  async deleteUserFromCloud(username) {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = { 'apikey': key, 'Authorization': `Bearer ${key}` };
      await fetch(`${url}/rest/v1/users?username=eq.${username}`, {
        method: 'DELETE',
        headers
      });
    } catch (e) {
      console.error("Failed to delete user from cloud:", e);
    }
  },

  // --- STRIP ALL IMAGES FROM CLOUD TO FREE STORAGE ---
  async stripAllCloudImages() {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return { success: false, message: 'Cloud belum dikonfigurasi.' };
    
    const headers = { 
      'apikey': key, 
      'Authorization': `Bearer ${key}`, 
      'Content-Type': 'application/json' 
    };
    
    let totalStripped = 0;
    const tables = ['reports', 'attendance', 'activities'];
    
    for (const table of tables) {
      try {
        // Get all records with images
        const res = await fetch(`${url}/rest/v1/${table}?select=id,image&image=not.is.null&limit=1000`, { headers });
        if (!res.ok) continue;
        const data = await res.json();
        const withImages = data.filter(d => d.image && d.image.length > 10);
        
        for (const record of withImages) {
          try {
            await fetch(`${url}/rest/v1/${table}?id=eq.${record.id}`, {
              method: 'PATCH',
              headers,
              body: JSON.stringify({ image: null })
            });
            totalStripped++;
          } catch (e) {
            // skip individual errors
          }
        }
      } catch (e) {
        console.error(`Error stripping images from ${table}:`, e);
      }
    }
    
    // Also strip images from localStorage
    for (const storageKey of [REPORTS_KEY, ATTENDANCE_KEY, ACTIVITIES_KEY]) {
      try {
        const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
        data.forEach(item => { if (item.image) item.image = null; });
        localStorage.setItem(storageKey, JSON.stringify(data));
      } catch (e) {}
    }
    
    return { success: true, total: totalStripped };
  },

  async uploadSettingsToCloud() {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      };
      const payload = {
        id: 'global',
        data: {
          locations: this.getLocations(),
          stationCoords: this.getStationCoords(),
          settings: this.getSettings(),
          deviceLogs: this.getDeviceLogs(),
          auditResetAt: this.getAuditResetAt(),
          attendanceResetAt: localStorage.getItem(ATTENDANCE_RESET_KEY) || null,
          reportsResetAt: localStorage.getItem(REPORTS_RESET_KEY) || null,
          activitiesResetAt: localStorage.getItem(ACTIVITIES_RESET_KEY) || null,
          handoversResetAt: localStorage.getItem(HANDOVERS_RESET_KEY) || null,
          deletedIds: this.getDeletedIds()
        },
        updated_at: new Date().toISOString()
      };
      await fetch(`${url}/rest/v1/settings`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
    } catch (e) {
      console.error("Failed to upload settings to cloud:", e);
    }
  },

  async fetchSettingsFromCloud() {
    const { url, key } = this.getSupabaseConfig();
    if (!url || !key) return null;
    try {
      const headers = {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      };
      const res = await fetch(`${url}/rest/v1/settings?id=eq.global&select=*`, { headers });
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.length > 0 && data[0].data) {
        const cloudData = data[0].data;
        if (cloudData.locations && Array.isArray(cloudData.locations)) {
          const validLocs = cloudData.locations.filter(l => DEFAULT_LOCATIONS.includes(l));
          DEFAULT_LOCATIONS.forEach(dl => { if (!validLocs.includes(dl)) validLocs.push(dl); });
          const sortedLocs = DEFAULT_LOCATIONS.filter(l => validLocs.includes(l));
          localStorage.setItem(LOCATIONS_KEY, JSON.stringify(sortedLocs));
        }
        if (cloudData.stationCoords && typeof cloudData.stationCoords === 'object') {
          const officialKeys = Object.keys(DEFAULT_STATION_COORDS);
          const sanitizedCoords = {};
          officialKeys.forEach(st => {
            const c = cloudData.stationCoords[st] || DEFAULT_STATION_COORDS[st];
            sanitizedCoords[st] = {
              lat: (c && c.lat !== undefined && !isNaN(c.lat)) ? parseFloat(c.lat) : DEFAULT_STATION_COORDS[st].lat,
              lon: (c && c.lon !== undefined && !isNaN(c.lon)) ? parseFloat(c.lon) : DEFAULT_STATION_COORDS[st].lon,
              radius: (c && c.radius !== undefined && !isNaN(c.radius)) ? Math.max(100, parseInt(c.radius, 10)) : DEFAULT_STATION_COORDS[st].radius
            };
          });
          localStorage.setItem(STATION_COORDS_KEY, JSON.stringify(sanitizedCoords));
        }
        if (cloudData.settings && typeof cloudData.settings === 'object') {
          const _mergedSettings = { ...DEFAULT_SETTINGS, ...cloudData.settings };
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(_mergedSettings));
        }
        if (cloudData.auditResetAt) {
          const localReset = localStorage.getItem(AUDIT_RESET_KEY);
          if (!localReset || new Date(cloudData.auditResetAt) > new Date(localReset)) {
            localStorage.setItem(AUDIT_RESET_KEY, cloudData.auditResetAt);
          }
        }
        if (cloudData.attendanceResetAt) {
          const localReset = localStorage.getItem(ATTENDANCE_RESET_KEY);
          if (!localReset || new Date(cloudData.attendanceResetAt) > new Date(localReset)) {
            localStorage.setItem(ATTENDANCE_RESET_KEY, cloudData.attendanceResetAt);
            const rTime = new Date(cloudData.attendanceResetAt).getTime();
            const filteredAtt = this.getAttendance().filter(a => new Date(a.timestamp).getTime() > rTime);
            this._safeSetItem(ATTENDANCE_KEY, filteredAtt);
          }
        }
        if (cloudData.reportsResetAt) {
          const localReset = localStorage.getItem(REPORTS_RESET_KEY);
          if (!localReset || new Date(cloudData.reportsResetAt) > new Date(localReset)) {
            localStorage.setItem(REPORTS_RESET_KEY, cloudData.reportsResetAt);
            const rTime = new Date(cloudData.reportsResetAt).getTime();
            const filteredRep = this.getReports().filter(r => new Date(r.timestamp).getTime() > rTime);
            this._safeSetItem(REPORTS_KEY, filteredRep);
          }
        }
        if (cloudData.deletedIds && Array.isArray(cloudData.deletedIds)) {
          const localIds = new Set(this.getDeletedIds());
          cloudData.deletedIds.forEach(id => localIds.add(id));
          const arr = Array.from(localIds).slice(-500);
          localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(arr));
        }
        const effectiveReset = localStorage.getItem(AUDIT_RESET_KEY);
        const resetTime = effectiveReset ? new Date(effectiveReset).getTime() : 0;

        if (cloudData.deviceLogs && Array.isArray(cloudData.deviceLogs)) {
          const localLogs = JSON.parse(localStorage.getItem(DEVICE_LOGS_KEY) || '[]');
          const mergedLogsMap = new Map();
          cloudData.deviceLogs
            .filter(l => !resetTime || new Date(l.timestamp).getTime() > resetTime)
            .forEach(l => mergedLogsMap.set(l.id, l));
          localLogs
            .filter(l => !resetTime || new Date(l.timestamp).getTime() > resetTime)
            .forEach(l => mergedLogsMap.set(l.id, l));
          const mergedLogs = Array.from(mergedLogsMap.values())
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 200);
          localStorage.setItem(DEVICE_LOGS_KEY, JSON.stringify(mergedLogs));
        }
        return cloudData;
      }
      return null;
    } catch (e) {
      console.error("Failed to fetch settings from cloud:", e);
      return null;
    }
  }
};
