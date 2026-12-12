package com.radhe.naamjap;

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

public class ReminderReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent in) {
        try {
            int idx = in.getIntExtra("idx", -1);
            SQLiteDatabase db = Db.get(c).getReadableDatabase();
            JSONArray a = new JSONArray(Store.getKv(db, "reminders", "[]"));
            if (idx < 0 || idx >= a.length()) return;
            JSONObject r = a.getJSONObject(idx);
            if (!r.optBoolean("on")) return;
            Reminders.arm(c, idx, r.getInt("h"), r.getInt("m")); // next day
            boolean hi = !"en".equals(Store.getKv(db, "lang", "hi"));
            String type = r.optString("type", "custom");
            String title = hi ? "राधे राधे 🙏" : "Radhe Radhe 🙏";
            String body;
            if ("goal".equals(type)) {
                long goal = 108;
                try { goal = Long.parseLong(Store.getKv(db, "goal", "108")); } catch (Exception e) { }
                long today = Store.state(db, Store.dateKey(System.currentTimeMillis())).getLong("today");
                if (today >= goal) return; // goal already met: stay quiet
                long left = goal - today;
                body = hi ? "आज का लक्ष्य पूरा करने में " + left + " जाप बाकी हैं।" : left + " jap left to reach today's goal.";
            } else if ("morning".equals(type)) {
                body = hi ? "सुप्रभात! आज की शुरुआत राधे नाम से करें।" : "Good morning! Begin the day with Radhe naam.";
            } else if ("evening".equals(type)) {
                body = hi ? "संध्या का समय है, कुछ देर राधे नाम जाप करें।" : "Evening time. Take a few moments for Radhe naam.";
            } else {
                body = hi ? "जाप का समय हो गया है।" : "It is time for your jap.";
            }
            Reminders.channel(c);
            Intent open = new Intent(c, MainActivity.class);
            int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pi = PendingIntent.getActivity(c, 100 + idx, open, f);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, Reminders.CH) : new Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(body).setContentIntent(pi).setAutoCancel(true);
            ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(200 + idx, b.build());
        } catch (Exception e) { /* never crash from a receiver */ }
    }
}
