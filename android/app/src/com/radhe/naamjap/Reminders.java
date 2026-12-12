package com.radhe.naamjap;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.database.sqlite.SQLiteDatabase;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Calendar;

public class Reminders {
    static final String CH = "jap_reminders";
    static final int MAX = 12;

    static PendingIntent pi(Context c, int idx) {
        Intent i = new Intent(c, ReminderReceiver.class).putExtra("idx", idx);
        int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getBroadcast(c, idx, i, f);
    }

    public static long nextTrigger(int h, int m, long now) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(now);
        c.set(Calendar.HOUR_OF_DAY, h); c.set(Calendar.MINUTE, m);
        c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= now) c.add(Calendar.DAY_OF_YEAR, 1);
        return c.getTimeInMillis();
    }

    static void arm(Context c, int idx, int h, int m) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        long t = nextTrigger(h, m, System.currentTimeMillis());
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi(c, idx));
        else am.set(AlarmManager.RTC_WAKEUP, t, pi(c, idx));
    }

    public static void scheduleAll(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            for (int i = 0; i < MAX; i++) am.cancel(pi(c, i));
            SQLiteDatabase db = Db.get(c).getReadableDatabase();
            JSONArray a = new JSONArray(Store.getKv(db, "reminders", "[]"));
            for (int i = 0; i < a.length() && i < MAX; i++) {
                JSONObject r = a.getJSONObject(i);
                if (r.optBoolean("on")) arm(c, i, r.getInt("h"), r.getInt("m"));
            }
        } catch (Exception e) { /* nothing to schedule */ }
    }

    static void channel(Context c) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            nm.createNotificationChannel(new NotificationChannel(CH, "Jap reminders", NotificationManager.IMPORTANCE_DEFAULT));
        }
    }
}
