package com.radhe.naamjap;

import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

public class Db extends SQLiteOpenHelper {
    private static Db inst;
    public static synchronized Db get(Context c) {
        if (inst == null) inst = new Db(c.getApplicationContext());
        return inst;
    }
    private Db(Context c) { super(c, "radhe.db", null, 1); }
    @Override public void onCreate(SQLiteDatabase db) { Store.create(db); }
    @Override public void onUpgrade(SQLiteDatabase db, int o, int n) { Store.create(db); }
}
