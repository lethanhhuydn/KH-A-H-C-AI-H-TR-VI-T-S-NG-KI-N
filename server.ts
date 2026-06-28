import express from "express";
import path from "path";
import cors from "cors";
import Database from "better-sqlite3";
import { createServer as createViteServer } from "vite";
import fs from "fs";

const PORT = 3000;
const DB_FILE = "registrations.db";

const db = new Database(DB_FILE);

db.exec(`
  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT NOT NULL,
    zaloPhone TEXT NOT NULL,
    email TEXT,
    synced INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Auto-add email column if it doesn't exist from earlier run
try {
  db.exec("ALTER TABLE registrations ADD COLUMN email TEXT");
} catch (e) {
  // Column might already exist
}

try {
  db.exec("ALTER TABLE registrations ADD COLUMN synced INTEGER DEFAULT 0");
} catch (e) {
  // Column might already exist
}

async function appendToSheet(spreadsheetId: string, token: string, data: any[]) {
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:append?valueInputOption=USER_ENTERED`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      values: [data],
    }),
  });
  
  if (!res.ok) {
    const errorText = await res.text();
    console.error("Sheets API Error:", errorText);
    let errorMsg = "Failed to append to sheet";
    try {
      const parsed = JSON.parse(errorText);
      if (parsed.error && parsed.error.message) {
        errorMsg = parsed.error.message;
      }
    } catch (e) {}
    throw new Error(errorMsg);
  }
  return res.json();
}

async function startServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Get current settings (without exposing token)
  app.get("/api/settings", (req, res) => {
    try {
      const stmt = db.prepare("SELECT key, value FROM settings WHERE key IN ('spreadsheetId', 'folderId')");
      const rows = stmt.all() as {key: string, value: string}[];
      const settings = rows.reduce((acc, row) => ({ ...acc, [row.key]: row.value }), {});
      
      settings.spreadsheetId = "130OZOplInA6SMl8Pn--0D9tMqbyrLe61ZdYKahq4YYY"; // Hardcoded Google Sheet
      
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  // Update settings & Token
  app.post("/api/settings", (req, res) => {
    const { spreadsheetId, accessToken } = req.body;
    try {
      if (spreadsheetId) {
        db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('spreadsheetId', ?)").run(spreadsheetId);
      }
      if (accessToken) {
        // In a real app, encrypt this or use proper OAuth flow with refresh tokens
        db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('accessToken', ?)").run(accessToken);
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save settings" });
    }
  });

  app.post("/api/register", async (req, res) => {
    const { fullName, zaloPhone, email } = req.body;
    if (!fullName || !zaloPhone) {
      return res.status(400).json({ error: "Missing fullName or zaloPhone" });
    }

    try {
      const stmt = db.prepare("INSERT INTO registrations (fullName, zaloPhone, email, synced) VALUES (?, ?, ?, 0)");
      const info = stmt.run(fullName, zaloPhone, email || null);
      const insertId = info.lastInsertRowid;
      const createdAt = new Date().toISOString();
      
      let synced = false;
      
      // Try to sync to Google Sheets if configured
      try {
        const sheetId = "130OZOplInA6SMl8Pn--0D9tMqbyrLe61ZdYKahq4YYY";
        const tokenRow = db.prepare("SELECT value FROM settings WHERE key = 'accessToken'").get() as any;
        
        if (tokenRow?.value) {
          await appendToSheet(sheetId, tokenRow.value, [insertId, fullName, zaloPhone, email || "", createdAt]);
          db.prepare("UPDATE registrations SET synced = 1 WHERE id = ?").run(insertId);
          synced = true;
        }
      } catch (sheetError) {
        console.error("Auto-sync to Google Sheets failed:", sheetError);
      }

      res.status(201).json({ id: insertId, fullName, zaloPhone, synced });
    } catch (error) {
      console.error("Failed to register:", error);
      res.status(500).json({ error: "Failed to save registration" });
    }
  });

  app.get("/api/registrations", (req, res) => {
    try {
      const stmt = db.prepare("SELECT * FROM registrations ORDER BY createdAt DESC");
      const rows = stmt.all();
      res.json(rows);
    } catch (error) {
      console.error("Failed to fetch registrations:", error);
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  });
  
  app.post("/api/sync-all", async (req, res) => {
    try {
      const sheetId = "130OZOplInA6SMl8Pn--0D9tMqbyrLe61ZdYKahq4YYY";
      let token = req.body.accessToken;
      
      if (!token) {
        const tokenRow = db.prepare("SELECT value FROM settings WHERE key = 'accessToken'").get() as any;
        token = tokenRow?.value;
      }
      
      if (!token) {
        return res.status(400).json({ error: "Missing Google Token" });
      }

      const stmt = db.prepare("SELECT * FROM registrations WHERE synced = 0");
      const unsynced = stmt.all() as any[];
      
      if (unsynced.length === 0) {
        return res.json({ synced: 0 });
      }

      let syncedCount = 0;
      for (const row of unsynced) {
        await appendToSheet(sheetId, token, [row.id, row.fullName, row.zaloPhone, row.email || "", row.createdAt]);
        db.prepare("UPDATE registrations SET synced = 1 WHERE id = ?").run(row.id);
        syncedCount++;
      }

      res.json({ synced: syncedCount });
    } catch (error: any) {
      console.error("Sync all failed:", error);
      res.status(500).json({ error: error.message || "Failed to sync all records" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
