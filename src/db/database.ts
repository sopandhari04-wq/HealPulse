import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import fs from 'fs';
import path from 'path';

export interface AppDatabase {
  get<T = any>(sql: string, params?: any[]): Promise<T | undefined>;
  all<T = any>(sql: string, params?: any[]): Promise<T[]>;
  run(sql: string, params?: any[]): Promise<{ lastID?: number; changes?: number }>;
  exec(sql: string): Promise<void>;
}

let dbInstance: AppDatabase | null = null;

export async function getDb(): Promise<AppDatabase> {
  if (!dbInstance) {
    const SQL = await initSqlJs();
    const dbPath = path.join(process.cwd(), 'healpulse.db');

    let sqlDb: SqlJsDatabase;
    if (fs.existsSync(dbPath)) {
      try {
        const fileBuffer = fs.readFileSync(dbPath);
        sqlDb = new SQL.Database(fileBuffer);
        sqlDb.exec('PRAGMA quick_check;');
      } catch (err) {
        console.warn('Existing healpulse.db is malformed or unreadable, recreating database:', err);
        try {
          fs.unlinkSync(dbPath);
        } catch {
          // ignore unlink failure
        }
        sqlDb = new SQL.Database();
      }
    } else {
      sqlDb = new SQL.Database();
    }

    const persist = () => {
      try {
        const data = sqlDb.export();
        const buffer = Buffer.from(data);
        const tmpPath = `${dbPath}.tmp`;
        fs.writeFileSync(tmpPath, buffer);
        fs.renameSync(tmpPath, dbPath);
      } catch (err) {
        console.error('Failed to persist database:', err);
      }
    };

    const wrapper: AppDatabase = {
      get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
        try {
          const stmt = sqlDb.prepare(sql);
          if (params && params.length > 0) {
            stmt.bind(params);
          }
          let result: T | undefined = undefined;
          if (stmt.step()) {
            result = stmt.getAsObject() as T;
          }
          stmt.free();
          return Promise.resolve(result);
        } catch (err) {
          return Promise.reject(err);
        }
      },

      all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
        try {
          const stmt = sqlDb.prepare(sql);
          if (params && params.length > 0) {
            stmt.bind(params);
          }
          const results: T[] = [];
          while (stmt.step()) {
            results.push(stmt.getAsObject() as T);
          }
          stmt.free();
          return Promise.resolve(results);
        } catch (err) {
          return Promise.reject(err);
        }
      },

      run(sql: string, params: any[] = []): Promise<{ lastID?: number; changes?: number }> {
        try {
          sqlDb.run(sql, params);
          persist();
          return Promise.resolve({});
        } catch (err) {
          return Promise.reject(err);
        }
      },

      exec(sql: string): Promise<void> {
        try {
          sqlDb.exec(sql);
          persist();
          return Promise.resolve();
        } catch (err) {
          return Promise.reject(err);
        }
      }
    };

    dbInstance = wrapper;

    await dbInstance.exec(`PRAGMA foreign_keys = ON;`);

    // Create tables
    await dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('patient','doctor','hospital','pharmacy')),
        age INTEGER,
        gender TEXT,
        blood_group TEXT,
        allergies TEXT,
        emergency_contact_name TEXT,
        emergency_contact_phone TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS triage_reports (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        symptoms TEXT NOT NULL,
        duration TEXT,
        pain_level INTEGER,
        severity TEXT,
        urgency_title TEXT,
        recommended_action TEXT,
        possible_conditions TEXT,
        recommended_specialist TEXT,
        vital_alerts TEXT,
        clinical_notes TEXT,
        source TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        role TEXT NOT NULL CHECK(role IN ('user','assistant')),
        content TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS pill_reminders (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        medicine TEXT NOT NULL,
        dosage TEXT NOT NULL,
        scheduled_time TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'upcoming' CHECK(status IN ('upcoming','pending','taken','missed')),
        taken_at TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS medical_records (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        record_type TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT,
        file_path TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS mock_hospitals (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        address TEXT,
        lat REAL,
        lng REAL,
        available_beds INTEGER,
        total_beds INTEGER,
        specialties TEXT
      );

      CREATE TABLE IF NOT EXISTS mock_sos_events (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        status TEXT NOT NULL CHECK(status IN ('dispatched','en_route','arrived','completed')),
        hospital_id TEXT REFERENCES mock_hospitals(id),
        ambulance_eta_mins INTEGER,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);

    // Seed mock_hospitals if empty
    const hospitalCount = await dbInstance.get('SELECT COUNT(*) as count FROM mock_hospitals');
    if (!hospitalCount || hospitalCount.count === 0) {
      const defaultHospitals = [
        { id: 'hosp_1', name: 'Metro Health Super Specialty Hospital', address: '72 Cyber City Ave, Sector 24', lat: 28.4595, lng: 77.0266, available_beds: 12, total_beds: 120, specialties: JSON.stringify(['Cardiology', 'ICU', 'Trauma']) },
        { id: 'hosp_2', name: 'Apollo Care Medical Center', address: '104 Ring Road, Medical Hub', lat: 28.5355, lng: 77.2631, available_beds: 5, total_beds: 80, specialties: JSON.stringify(['Neurology', 'Pediatric ICU', 'Emergency']) },
        { id: 'hosp_3', name: 'Fortis Emergency & Trauma Center', address: '12 Health Boulevard, Sector 62', lat: 28.6280, lng: 77.3649, available_beds: 18, total_beds: 150, specialties: JSON.stringify(['Cardiovascular', 'General Surgery', 'ICU']) },
        { id: 'hosp_4', name: 'St. Jude Community Hospital', address: '45 Green Park Main Road', lat: 28.5588, lng: 77.2028, available_beds: 3, total_beds: 65, specialties: JSON.stringify(['Internal Medicine', 'Maternity', 'ER']) }
      ];
      for (const h of defaultHospitals) {
        await dbInstance.run(
          `INSERT INTO mock_hospitals (id, name, address, lat, lng, available_beds, total_beds, specialties) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [h.id, h.name, h.address, h.lat, h.lng, h.available_beds, h.total_beds, h.specialties]
        );
      }
    }
  }
  return dbInstance;
}
