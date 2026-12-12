package com.radhe.naamjap;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Vibrator;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {
    static final int RC_EXPORT = 1, RC_IMPORT = 2, RC_AUDIO = 3, RC_WALL = 4, RC_NOTIF = 5, RC_FILE = 6, RC_TEXT = 7;
    String pendingFile = null;
    WebView wv;
    String audioSlot = "music";
    final Map<String, MediaPlayer> players = new HashMap<String, MediaPlayer>();

    SQLiteDatabase db() { return Db.get(this).getWritableDatabase(); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        wv = new WebView(this);
        wv.setBackgroundColor(Color.parseColor("#2a0f1e"));
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setBuiltInZoomControls(false);
        s.setSupportZoom(false);
        wv.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
                    return true;
                }
                return false;
            }
        });
        wv.addJavascriptInterface(new Bridge(), "Native");
        setContentView(wv);
        wv.loadUrl("file:///android_asset/index.html");
        Reminders.channel(this);
        Reminders.scheduleAll(this);
        DateRem.scheduleAll(this);
    }

    void js(final String evt, final String payloadJson) {
        runOnUiThread(new Runnable() { public void run() {
            wv.evaluateJavascript("window.onNative&&window.onNative(" + JSONObject.quote(evt) + "," + payloadJson + ")", null);
        }});
    }

    @Override public void onBackPressed() {
        wv.evaluateJavascript("window.__back?window.__back():false", new android.webkit.ValueCallback<String>() {
            public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
    }

    @Override protected void onPause() {
        super.onPause();
        if (!players.isEmpty()) { stopAll(); js("audioStopped", "{}"); }
    }

    @Override protected void onDestroy() { stopAll(); super.onDestroy(); }

    void stopAll() {
        for (MediaPlayer m : players.values()) { try { m.stop(); } catch (Exception e) { } m.release(); }
        players.clear();
    }

    String displayName(Uri u) {
        Cursor c = getContentResolver().query(u, null, null, null, null);
        try { if (c != null && c.moveToFirst()) { int i = c.getColumnIndex(OpenableColumns.DISPLAY_NAME); if (i >= 0) return c.getString(i); } }
        finally { if (c != null) c.close(); }
        return "audio";
    }

    static String readAll(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[8192]; int n;
        while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
        return o.toString("UTF-8");
    }

    @Override protected void onActivityResult(int rc, int res, Intent data) {
        super.onActivityResult(rc, res, data);
        if (res != RESULT_OK || data == null || data.getData() == null) { js("cancelled", "{\"rc\":" + rc + "}"); return; }
        Uri u = data.getData();
        try {
            if (rc == RC_EXPORT) {
                String txt = Store.exportJson(db(), System.currentTimeMillis()).toString();
                OutputStream o = getContentResolver().openOutputStream(u, "wt");
                o.write(txt.getBytes("UTF-8")); o.close();
                js("backup", "{\"ok\":true,\"name\":" + JSONObject.quote(displayName(u)) + "}");
            } else if (rc == RC_FILE) {
                String txt = pendingFile == null ? "" : pendingFile; pendingFile = null;
                OutputStream o = getContentResolver().openOutputStream(u, "wt");
                o.write(txt.getBytes("UTF-8")); o.close();
                js("fileSaved", "{\"ok\":true,\"name\":" + JSONObject.quote(displayName(u)) + "}");
            } else if (rc == RC_TEXT) {
                String txt = readAll(getContentResolver().openInputStream(u));
                if (txt.length() > 5000000) throw new Exception("file too large");
                js("textPicked", "{\"ok\":true,\"name\":" + JSONObject.quote(displayName(u)) + ",\"text\":" + JSONObject.quote(txt) + "}");
            } else if (rc == RC_IMPORT) {
                String txt = readAll(getContentResolver().openInputStream(u));
                int n = Store.importJson(db(), txt);
                Reminders.scheduleAll(this); DateRem.scheduleAll(this);
                js("restore", "{\"ok\":true,\"days\":" + n + "}");
            } else if (rc == RC_AUDIO) {
                try { getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception e) { }
                String name = displayName(u);
                Store.setKv(db(), "uri_" + audioSlot, u.toString());
                Store.setKv(db(), "name_" + audioSlot, name);
                js("audioPicked", "{\"slot\":" + JSONObject.quote(audioSlot) + ",\"name\":" + JSONObject.quote(name) + "}");
            } else if (rc == RC_WALL) {
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inJustDecodeBounds = true;
                InputStream in = getContentResolver().openInputStream(u);
                BitmapFactory.decodeStream(in, null, o); in.close();
                int ss = 1; while (Math.max(o.outWidth, o.outHeight) / ss > 1600) ss *= 2;
                o = new BitmapFactory.Options(); o.inSampleSize = ss;
                in = getContentResolver().openInputStream(u);
                Bitmap bm = BitmapFactory.decodeStream(in, null, o); in.close();
                if (bm == null) throw new Exception("not an image");
                FileOutputStream fo = new FileOutputStream(new File(getFilesDir(), "wallpaper.jpg"));
                bm.compress(Bitmap.CompressFormat.JPEG, 82, fo); fo.close();
                js("wallpaper", "{\"ok\":true}");
            }
        } catch (Exception e) {
            String ev = rc == RC_IMPORT ? "restore" : rc == RC_EXPORT ? "backup" : rc == RC_TEXT ? "textPicked" : "error";
            js(ev, "{\"ok\":false,\"msg\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}");
        }
    }

    @Override public void onRequestPermissionsResult(int rc, String[] p, int[] r) {
        if (rc == RC_NOTIF) js("notif", "{\"ok\":" + (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) + "}");
    }

    class Bridge {
        String today() { return Store.dateKey(System.currentTimeMillis()); }

        @JavascriptInterface public String getAll() {
            try { return Store.getAll(db(), today()).toString(); } catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface public String tap(String mantra) {
            try { return Store.tap(db(), today(), mantra, System.currentTimeMillis()).toString(); } catch (Exception e) { return "{\"error\":true}"; }
        }
        @JavascriptInterface public String undo() {
            try { return Store.undo(db(), today()).toString(); } catch (Exception e) { return "{\"error\":true}"; }
        }
        @JavascriptInterface public String resetSession() {
            try { return Store.resetSession(db(), today()).toString(); } catch (Exception e) { return "{\"error\":true}"; }
        }
        @JavascriptInterface public String resetAll() {
            try { Store.resetAll(db()); Reminders.scheduleAll(MainActivity.this); return "{\"ok\":true}"; } catch (Exception e) { return "{\"ok\":false}"; }
        }
        @JavascriptInterface public void setKv(String k, String v) { Store.setKv(db(), k, v); }
        @JavascriptInterface public void setReminders(String json) {
            Store.setKv(db(), "reminders", json);
            Reminders.scheduleAll(MainActivity.this);
        }
        @JavascriptInterface public boolean notifAllowed() {
            return Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        }
        @JavascriptInterface public void askNotif() {
            runOnUiThread(new Runnable() { public void run() {
                if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RC_NOTIF);
                else js("notif", "{\"ok\":true}");
            }});
        }
        @JavascriptInterface public void vibrate(int ms) {
            try { Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE); if (v != null) v.vibrate(ms); } catch (Exception e) { }
        }
        @JavascriptInterface public void keepAwake(final boolean on) {
            runOnUiThread(new Runnable() { public void run() {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }});
        }
        @JavascriptInterface public void setBars(final String hex) {
            runOnUiThread(new Runnable() { public void run() {
                try {
                    int c = Color.parseColor(hex);
                    getWindow().setStatusBarColor(c); getWindow().setNavigationBarColor(c);
                    wv.setBackgroundColor(c);
                } catch (Exception e) { }
            }});
        }
        @JavascriptInterface public void exportBackup() {
            final String name = "radhe-radhe-backup-" + today() + ".json";
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(i, RC_EXPORT);
            }});
        }
        @JavascriptInterface public void exportFile(final String name, final String mime, final String content) {
            pendingFile = content;
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(i, RC_FILE);
            }});
        }
        @JavascriptInterface public void copyText(final String txt) {
            runOnUiThread(new Runnable() { public void run() {
                android.content.ClipboardManager cm = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                cm.setPrimaryClip(android.content.ClipData.newPlainText("Radhe Radhe", txt));
            }});
        }
        @JavascriptInterface public void shareText(final String txt) {
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, txt);
                startActivity(Intent.createChooser(i, null));
            }});
        }
        @JavascriptInterface public String shareImage(String b64, String label) {
            try {
                byte[] png = Base64.decode(b64, Base64.DEFAULT);
                File dir = new File(getCacheDir(), "share"); dir.mkdirs();
                File[] old = dir.listFiles(); if (old != null) for (File f : old) f.delete();
                final File f = new File(dir, "bhakti-card-" + System.currentTimeMillis() + ".png");
                FileOutputStream fo = new FileOutputStream(f); fo.write(png); fo.close();
                final Uri u = Uri.parse("content://" + ShareProvider.AUTH + "/share/" + f.getName());
                runOnUiThread(new Runnable() { public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, u);
                    i.setClipData(android.content.ClipData.newRawUri("", u));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(i, null));
                }});
                return "ok";
            } catch (Exception e) { return "error: " + e.getMessage(); }
        }
        @JavascriptInterface public void setDateReminders(String json) {
            Store.setKv(db(), "fest_rem", json);
            DateRem.scheduleAll(MainActivity.this);
        }
        @JavascriptInterface public void pickText(final String kind) {
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                startActivityForResult(i, RC_TEXT);
            }});
        }
        @JavascriptInterface public void importBackup() {
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                startActivityForResult(i, RC_IMPORT);
            }});
        }
        @JavascriptInterface public void pickAudio(final String slot) {
            audioSlot = slot;
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                startActivityForResult(i, RC_AUDIO);
            }});
        }
        @JavascriptInterface public void clearAudio(String slot) {
            stopAudio(slot);
            Store.setKv(db(), "uri_" + slot, ""); Store.setKv(db(), "name_" + slot, "");
        }
        @JavascriptInterface public void playAudio(final String slot, final float vol) {
            final String uri = Store.getKv(db(), "uri_" + slot, "");
            if (uri.length() == 0) { js("audioError", "{\"slot\":" + JSONObject.quote(slot) + "}"); return; }
            runOnUiThread(new Runnable() { public void run() {
                try {
                    MediaPlayer old = players.remove(slot);
                    if (old != null) old.release();
                    final MediaPlayer m = new MediaPlayer();
                    m.setDataSource(MainActivity.this, Uri.parse(uri));
                    m.setLooping(true);
                    m.setVolume(vol, vol);
                    m.setOnPreparedListener(new MediaPlayer.OnPreparedListener() { public void onPrepared(MediaPlayer p) { p.start(); } });
                    m.setOnErrorListener(new MediaPlayer.OnErrorListener() { public boolean onError(MediaPlayer p, int w, int x) {
                        players.remove(slot); p.release(); js("audioError", "{\"slot\":" + JSONObject.quote(slot) + "}"); return true; } });
                    players.put(slot, m);
                    m.prepareAsync();
                } catch (Exception e) { js("audioError", "{\"slot\":" + JSONObject.quote(slot) + "}"); }
            }});
        }
        @JavascriptInterface public void stopAudio(final String slot) {
            runOnUiThread(new Runnable() { public void run() {
                MediaPlayer m = players.remove(slot);
                if (m != null) { try { m.stop(); } catch (Exception e) { } m.release(); }
            }});
        }
        @JavascriptInterface public void pickWallpaper() {
            runOnUiThread(new Runnable() { public void run() {
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), RC_WALL);
            }});
        }
        @JavascriptInterface public String getWallpaper() {
            try {
                File f = new File(getFilesDir(), "wallpaper.jpg");
                if (!f.exists()) return "";
                byte[] bytes = new byte[(int) f.length()];
                FileInputStream in = new FileInputStream(f);
                int off = 0; while (off < bytes.length) { int n = in.read(bytes, off, bytes.length - off); if (n < 0) break; off += n; }
                in.close();
                return "data:image/jpeg;base64," + Base64.encodeToString(bytes, Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public String version() { return "1.2.0"; }
    }
}
