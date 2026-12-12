package com.radhe.naamjap;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.database.sqlite.SQLiteDatabase;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Calendar;

/** Local, offline reminders for chosen festival dates and personal events (08:00 on the day). */
public class DateRem extends BroadcastReceiver {
    static final int MAX = 40, BASE = 5000;

    static PendingIntent pi(Context c, int idx, String title) {
        Intent i = new Intent(c, DateRem.class).putExtra("idx", idx).putExtra("t", title == null ? "" : title);
        int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getBroadcast(c, BASE + idx, i, f);
    }

    /** 08:00 local on yyyy-mm-dd, or -1 if malformed. */
    public static long triggerFor(String d) {
        try {
            String[] p = d.split("-");
            Calendar c = Calendar.getInstance();
            c.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]), 8, 0, 0);
            c.set(Calendar.MILLISECOND, 0);
            return c.getTimeInMillis();
        } catch (Exception e) { return -1; }
    }

    public static void scheduleAll(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            for (int i = 0; i < MAX; i++) am.cancel(pi(c, i, ""));
            SQLiteDatabase db = Db.get(c).getReadableDatabase();
            JSONArray a = new JSONArray(Store.getKv(db, "fest_rem", "[]"));
            long now = System.currentTimeMillis();
            for (int i = 0; i < a.length() && i < MAX; i++) {
                JSONObject r = a.getJSONObject(i);
                long t = triggerFor(r.optString("d", ""));
                if (t < 0 || t <= now) continue;
                PendingIntent p = pi(c, i, r.optString("t", ""));
                if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
                else am.set(AlarmManager.RTC_WAKEUP, t, p);
            }
        } catch (Exception e) { }
    }

    @Override public void onReceive(Context c, Intent in) {
        try {
            String t = in.getStringExtra("t");
            int idx = in.getIntExtra("idx", 0);
            SQLiteDatabase db = Db.get(c).getReadableDatabase();
            boolean hi = !"en".equals(Store.getKv(db, "lang", "hi"));
            Reminders.channel(c);
            Intent open = new Intent(c, MainActivity.class);
            int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent p = PendingIntent.getActivity(c, 6000 + idx, open, f);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, Reminders.CH) : new Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_stat).setContentTitle(hi ? "राधे राधे 🙏" : "Radhe Radhe 🙏").setContentText(t).setContentIntent(p).setAutoCancel(true);
            ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(7000 + idx, b.build());
        } catch (Exception e) { }
    }
}
