package com.radhe.naamjap;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) { Reminders.scheduleAll(c); DateRem.scheduleAll(c); }
}
