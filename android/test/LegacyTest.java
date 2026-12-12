import android.database.sqlite.SQLiteDatabase;
import com.radhe.naamjap.Store;
import org.json.*;
import java.io.File;
public class LegacyTest {
    static int pass=0, fail=0;
    static void check(String n, boolean ok){ if(ok){pass++;System.out.println("PASS "+n);} else {fail++;System.out.println("FAIL "+n);} }
    public static void main(String[] a) throws Exception {
        File f=File.createTempFile("legacy",".db"); f.delete();
        SQLiteDatabase db=new SQLiteDatabase(f.getPath());
        // Legacy (v3, versionCode 2) schema created by raw SQL, NOT by the new Store.create
        db.execSQL("CREATE TABLE days(date TEXT PRIMARY KEY, count INTEGER NOT NULL, malas INTEGER NOT NULL)");
        db.execSQL("CREATE TABLE day_mantra(date TEXT NOT NULL, mantra TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(date, mantra))");
        db.execSQL("CREATE TABLE taps(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, date TEXT, mantra TEXT, pos_before INTEGER, mala_done INTEGER, session_before INTEGER)");
        db.execSQL("CREATE TABLE kv(k TEXT PRIMARY KEY, v TEXT)");
        db.execSQL("INSERT INTO days VALUES('2026-11-26',216,2)"); db.execSQL("INSERT INTO days VALUES('2026-11-27',540,5)"); db.execSQL("INSERT INTO days VALUES('2026-11-28',50,0)");
        db.execSQL("INSERT INTO day_mantra VALUES('2026-11-26','m1',216)"); db.execSQL("INSERT INTO day_mantra VALUES('2026-11-27','m1',540)"); db.execSQL("INSERT INTO day_mantra VALUES('2026-11-28','m2',50)");
        String[][] kv={{"theme","vrindavan"},{"wall","custom"},{"goal","501"},{"lang","en"},{"font","2"},{"malaView","linear"},{"bead","pearl"},{"mantra","m2"},{"uri_music","content://media/x"},{"name_music","bhajan.mp3"},{"reminders","[{\"h\":6,\"m\":0}]"},{"__pos","50"},{"__session","50"}};
        for(String[] p:kv) db.execSQL("INSERT INTO kv VALUES(?,?)",new Object[]{p[0],p[1]});
        db.execSQL("INSERT INTO taps(ts,date,mantra,pos_before,mala_done,session_before) VALUES(1000,'2026-11-28','m2',49,0,49)");
        // Upgrade path on device: Db.onUpgrade -> Store.create(db) (CREATE IF NOT EXISTS)
        Store.create(db); Store.create(db);
        JSONObject s=Store.state(db,"2026-11-28");
        check("legacy lifetime preserved after upgrade (806)", s.getLong("lifetime")==806);
        check("legacy daily total preserved (50)", s.getLong("today")==50);
        check("legacy malas preserved (7)", s.getLong("malas")==7);
        JSONObject all=Store.getAll(db,"2026-11-28");
        check("legacy history rows preserved (3 days, 3 day-mantra)", all.getJSONArray("days").length()==3 && all.getJSONArray("dm").length()==3);
        check("legacy settings preserved (theme, goal, lang, malaView)", Store.getKv(db,"theme","")==null?false:Store.getKv(db,"theme","").equals("vrindavan") && Store.getKv(db,"goal","").equals("501") && Store.getKv(db,"lang","").equals("en") && Store.getKv(db,"malaView","").equals("linear"));
        check("legacy media references preserved (music uri+name, custom wallpaper flag)", Store.getKv(db,"uri_music","").equals("content://media/x") && Store.getKv(db,"name_music","").equals("bhajan.mp3") && Store.getKv(db,"wall","").equals("custom"));
        // undo of a legacy tap works after upgrade
        JSONObject u=Store.undo(db,"2026-11-28");
        check("undo of legacy tap works after upgrade (lifetime 805)", u.getBoolean("ok") && u.getLong("lifetime")==805);
        // new tap after upgrade
        s=Store.tap(db,"2026-11-28","m2",5000); check("tap after upgrade increments from legacy count (806)", s.getLong("lifetime")==806);
        // date rollover after upgrade
        s=Store.tap(db,"2026-11-29","m1",6000); check("date rollover: new day row, lifetime 807, yesterday intact", s.getLong("today")==1 && s.getLong("lifetime")==807 && Store.state(db,"2026-11-28").getLong("today")==50);
        s=Store.undo(db,"2026-11-29"); check("undo across rollover returns lifetime 806", s.getLong("lifetime")==806);
        // new-version data (journal/challenge/session kv) rides along in backup; challenge start does not touch lifetime
        Store.setKv(db,"jr","[{\"id\":\"j1\",\"date\":\"2026-11-28\"}]"); Store.setKv(db,"ch","{\"days\":7,\"start\":\"2026-11-28\"}"); Store.setKv(db,"ses","[{\"id\":\"s1\"}]");
        check("starting a challenge/journal does not change lifetime", Store.state(db,"2026-11-28").getLong("lifetime")==806);
        JSONObject ex=Store.exportJson(db,9000);
        check("export includes new keys, omits device uri", ex.getJSONObject("kv").has("jr") && ex.getJSONObject("kv").has("ch") && ex.getJSONObject("kv").has("ses") && !ex.getJSONObject("kv").has("uri_music"));
        int n1=Store.importJson(db,ex.toString()); int n2=Store.importJson(db,ex.toString());
        JSONObject all2=Store.getAll(db,"2026-11-28");
        check("restore twice: no duplicate day rows (3), counts identical", n1==3&&n2==3&&all2.getJSONArray("days").length()==3&&Store.state(db,"2026-11-28").getLong("lifetime")==806);
        check("restore keeps journal/challenge/session data", Store.getKv(db,"jr","").contains("j1") && Store.getKv(db,"ch","").contains("start"));
        // restore of a legacy-format backup (no new keys) into new version
        String legacyBk="{\"app\":\"radhe-radhe\",\"days\":[{\"d\":\"2026-11-20\",\"c\":108,\"m\":1}],\"dm\":[{\"d\":\"2026-11-20\",\"k\":\"m1\",\"c\":108}],\"kv\":{\"theme\":\"vrindavan\",\"goal\":\"108\"}}";
        Store.importJson(db,legacyBk); s=Store.state(db,"2026-11-29");
        check("legacy-format backup restores in new version (lifetime 108, overwrite semantics)", s.getLong("lifetime")==108 && Store.getKv(db,"goal","").equals("108"));
        boolean rej=false; try{Store.importJson(db,"{\"app\":\"radhe-radhe\",\"days\":[{\"d\":\"x\",\"c\":1,\"m\":0}]}");}catch(Exception e){rej=true;}
        check("invalid backup rejected and data intact", rej && Store.state(db,"2026-11-29").getLong("lifetime")==108);
        System.out.println(pass+" passed, "+fail+" failed"); System.exit(fail==0?0:1);
    }
}
