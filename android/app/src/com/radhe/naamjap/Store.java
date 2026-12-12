package com.radhe.naamjap;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.Calendar;
import java.util.regex.Pattern;

/** All counting persistence. Every mutation is one SQLite transaction. */
public class Store {
    public static final int MALA = 108;
    static final Pattern DATE = Pattern.compile("^\\d{4}-\\d{2}-\\d{2}$");

    public static void create(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE IF NOT EXISTS days(date TEXT PRIMARY KEY, count INTEGER NOT NULL, malas INTEGER NOT NULL)");
        db.execSQL("CREATE TABLE IF NOT EXISTS day_mantra(date TEXT NOT NULL, mantra TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(date, mantra))");
        db.execSQL("CREATE TABLE IF NOT EXISTS taps(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, date TEXT, mantra TEXT, pos_before INTEGER, mala_done INTEGER, session_before INTEGER)");
        db.execSQL("CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)");
    }

    public static String dateKey(long ms) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(ms);
        return String.format("%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH));
    }

    static long one(SQLiteDatabase db, String sql, String... a) {
        Cursor c = db.rawQuery(sql, a);
        try { return c.moveToFirst() ? c.getLong(0) : 0; } finally { c.close(); }
    }

    public static String getKv(SQLiteDatabase db, String k, String def) {
        Cursor c = db.rawQuery("SELECT v FROM kv WHERE k=?", new String[]{k});
        try { return c.moveToFirst() ? c.getString(0) : def; } finally { c.close(); }
    }

    public static void setKv(SQLiteDatabase db, String k, String v) {
        db.execSQL("INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)", new Object[]{k, v});
    }

    static long numKv(SQLiteDatabase db, String k) {
        try { return Long.parseLong(getKv(db, k, "0")); } catch (Exception e) { return 0; }
    }

    public static JSONObject state(SQLiteDatabase db, String date) throws JSONException {
        JSONObject o = new JSONObject();
        o.put("today", one(db, "SELECT count FROM days WHERE date=?", date));
        o.put("lifetime", one(db, "SELECT COALESCE(SUM(count),0) FROM days"));
        o.put("malas", one(db, "SELECT COALESCE(SUM(malas),0) FROM days"));
        o.put("malasToday", one(db, "SELECT malas FROM days WHERE date=?", date));
        o.put("pos", numKv(db, "pos"));
        o.put("session", numKv(db, "session"));
        o.put("date", date);
        return o;
    }

    public static JSONObject tap(SQLiteDatabase db, String date, String mantra, long ts) throws JSONException {
        boolean done;
        db.beginTransaction();
        try {
            long pos = numKv(db, "pos");
            long session = numKv(db, "session");
            long np = pos + 1;
            int d = 0;
            if (np >= MALA) { np = 0; d = 1; }
            done = d == 1;
            db.execSQL("INSERT OR IGNORE INTO days(date,count,malas) VALUES(?,0,0)", new Object[]{date});
            db.execSQL("UPDATE days SET count=count+1, malas=malas+? WHERE date=?", new Object[]{d, date});
            db.execSQL("INSERT OR IGNORE INTO day_mantra(date,mantra,count) VALUES(?,?,0)", new Object[]{date, mantra});
            db.execSQL("UPDATE day_mantra SET count=count+1 WHERE date=? AND mantra=?", new Object[]{date, mantra});
            db.execSQL("INSERT INTO taps(ts,date,mantra,pos_before,mala_done,session_before) VALUES(?,?,?,?,?,?)",
                    new Object[]{ts, date, mantra, pos, d, session});
            db.execSQL("DELETE FROM taps WHERE id < (SELECT MAX(id) FROM taps) - 500");
            setKv(db, "pos", String.valueOf(np));
            setKv(db, "session", String.valueOf(session + 1));
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        JSONObject o = state(db, date);
        o.put("done", done);
        return o;
    }

    public static JSONObject undo(SQLiteDatabase db, String today) throws JSONException {
        Cursor c = db.rawQuery("SELECT id,date,mantra,pos_before,mala_done,session_before FROM taps ORDER BY id DESC LIMIT 1", new String[0]);
        long id, posBefore, malaDone, sessBefore; String date, mantra;
        try {
            if (!c.moveToFirst()) { JSONObject o = state(db, today); o.put("ok", false); return o; }
            id = c.getLong(0); date = c.getString(1); mantra = c.getString(2);
            posBefore = c.getLong(3); malaDone = c.getLong(4); sessBefore = c.getLong(5);
        } finally { c.close(); }
        db.beginTransaction();
        try {
            db.execSQL("UPDATE days SET count=count-1, malas=malas-? WHERE date=?", new Object[]{malaDone, date});
            db.execSQL("UPDATE day_mantra SET count=count-1 WHERE date=? AND mantra=?", new Object[]{date, mantra});
            db.execSQL("DELETE FROM day_mantra WHERE count<=0");
            db.execSQL("DELETE FROM days WHERE count<=0 AND malas<=0");
            setKv(db, "pos", String.valueOf(posBefore));
            setKv(db, "session", String.valueOf(sessBefore));
            db.execSQL("DELETE FROM taps WHERE id=?", new Object[]{id});
            db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
        JSONObject o = state(db, today);
        o.put("ok", true);
        return o;
    }

    /** Resets only the current session counter and mala position. Lifetime, history and stats are untouched. */
    public static JSONObject resetSession(SQLiteDatabase db, String today) throws JSONException {
        db.beginTransaction();
        try {
            setKv(db, "pos", "0");
            setKv(db, "session", "0");
            db.execSQL("DELETE FROM taps");
            db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
        return state(db, today);
    }

    public static JSONObject getAll(SQLiteDatabase db, String today) throws JSONException {
        JSONObject o = new JSONObject();
        JSONObject kv = new JSONObject();
        Cursor c = db.rawQuery("SELECT k,v FROM kv", new String[0]);
        try { while (c.moveToNext()) kv.put(c.getString(0), c.getString(1)); } finally { c.close(); }
        JSONArray days = new JSONArray();
        c = db.rawQuery("SELECT date,count,malas FROM days ORDER BY date", new String[0]);
        try { while (c.moveToNext()) days.put(new JSONObject().put("d", c.getString(0)).put("c", c.getLong(1)).put("m", c.getLong(2))); } finally { c.close(); }
        JSONArray dm = new JSONArray();
        c = db.rawQuery("SELECT date,mantra,count FROM day_mantra ORDER BY date", new String[0]);
        try { while (c.moveToNext()) dm.put(new JSONObject().put("d", c.getString(0)).put("k", c.getString(1)).put("c", c.getLong(2))); } finally { c.close(); }
        o.put("kv", kv).put("days", days).put("dm", dm).put("state", state(db, today));
        return o;
    }

    public static JSONObject exportJson(SQLiteDatabase db, long now) throws JSONException {
        JSONObject all = getAll(db, dateKey(now));
        all.remove("state");
        JSONObject kv = all.getJSONObject("kv");
        // device-specific local file references are not portable
        java.util.ArrayList<String> drop = new java.util.ArrayList<String>();
        java.util.Iterator<String> it = kv.keys();
        while (it.hasNext()) { String k = it.next(); if (k.startsWith("uri_") || k.startsWith("name_")) drop.add(k); }
        for (String k : drop) kv.remove(k);
        all.put("app", "radhe-radhe").put("version", 1).put("exportedAt", now);
        return all;
    }

    /** Validates first, then replaces everything in one transaction. Returns number of day rows restored. */
    public static int importJson(SQLiteDatabase db, String text) throws JSONException {
        JSONObject o = new JSONObject(text);
        if (!"radhe-radhe".equals(o.optString("app"))) throw new JSONException("Not a Radhe Radhe backup");
        JSONArray days = o.getJSONArray("days");
        JSONArray dm = o.optJSONArray("dm");
        JSONObject kv = o.optJSONObject("kv");
        for (int i = 0; i < days.length(); i++) {
            JSONObject r = days.getJSONObject(i);
            if (!DATE.matcher(r.getString("d")).matches() || r.getLong("c") < 0 || r.getLong("m") < 0) throw new JSONException("Bad day row");
        }
        if (dm != null) for (int i = 0; i < dm.length(); i++) {
            JSONObject r = dm.getJSONObject(i);
            if (!DATE.matcher(r.getString("d")).matches() || r.getLong("c") < 0 || r.getString("k").length() == 0) throw new JSONException("Bad mantra row");
        }
        db.beginTransaction();
        try {
            wipe(db);
            for (int i = 0; i < days.length(); i++) {
                JSONObject r = days.getJSONObject(i);
                db.execSQL("INSERT OR REPLACE INTO days(date,count,malas) VALUES(?,?,?)", new Object[]{r.getString("d"), r.getLong("c"), r.getLong("m")});
            }
            if (dm != null) for (int i = 0; i < dm.length(); i++) {
                JSONObject r = dm.getJSONObject(i);
                db.execSQL("INSERT OR REPLACE INTO day_mantra(date,mantra,count) VALUES(?,?,?)", new Object[]{r.getString("d"), r.getString("k"), r.getLong("c")});
            }
            if (kv != null) {
                java.util.Iterator<String> it = kv.keys();
                while (it.hasNext()) { String k = it.next(); if (k.startsWith("uri_") || k.startsWith("name_")) continue; setKv(db, k, kv.getString(k)); }
            }
            db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
        return days.length();
    }

    static void wipe(SQLiteDatabase db) {
        db.execSQL("DELETE FROM days"); db.execSQL("DELETE FROM day_mantra");
        db.execSQL("DELETE FROM taps"); db.execSQL("DELETE FROM kv");
    }

    public static void resetAll(SQLiteDatabase db) {
        db.beginTransaction();
        try { wipe(db); db.setTransactionSuccessful(); } finally { db.endTransaction(); }
    }
}
