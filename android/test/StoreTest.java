import android.database.sqlite.SQLiteDatabase;
import com.radhe.naamjap.Store;
import org.json.*;
import java.io.File;
public class StoreTest {
    static int pass=0, fail=0;
    static void check(String n, boolean ok){ if(ok){pass++;System.out.println("PASS "+n);} else {fail++;System.out.println("FAIL "+n);} }
    public static void main(String[] a) throws Exception {
        File f=File.createTempFile("radhe",".db"); f.delete();
        SQLiteDatabase db=new SQLiteDatabase(f.getPath()); Store.create(db);
        JSONObject s=null;
        s=Store.state(db,"2026-11-29");
        check("fresh install starts empty (0 lifetime, 0 today, 0 malas, pos 0, no history rows)", s.getLong("lifetime")==0 && s.getLong("today")==0 && s.getLong("malas")==0 && s.getLong("pos")==0 && Store.getAll(db,"2026-11-29").getJSONArray("days").length()==0 && Store.getAll(db,"2026-11-29").getJSONArray("dm").length()==0);
        for(int i=0;i<107;i++) s=Store.tap(db,"2026-11-29","m1",1000+i);
        check("107 taps -> pos 107, no mala", s.getLong("pos")==107 && s.getLong("malas")==0 && !s.getBoolean("done"));
        s=Store.tap(db,"2026-11-29","m1",2000);
        check("108th tap completes mala, pos wraps to 0", s.getLong("pos")==0 && s.getLong("malas")==1 && s.getBoolean("done") && s.getLong("today")==108);
        s=Store.undo(db,"2026-11-29");
        check("undo of mala-completing tap restores pos 107, malas 0", s.getBoolean("ok") && s.getLong("pos")==107 && s.getLong("malas")==0 && s.getLong("today")==107 && s.getLong("session")==107);
        Store.tap(db,"2026-11-29","m1",3000);
        // midnight: next tap lands on next date
        s=Store.tap(db,"2026-11-30","m2",4000);
        check("date change creates new day row, lifetime accumulates", s.getLong("today")==1 && s.getLong("lifetime")==109);
        s=Store.undo(db,"2026-11-30");
        check("undo across midnight removes the new-day row", s.getLong("today")==0 && s.getLong("lifetime")==108);
        // persistence: reopen
        db=new SQLiteDatabase(f.getPath());
        s=Store.state(db,"2026-11-29");
        check("data survives reopen (persistence)", s.getLong("lifetime")==108 && s.getLong("today")==108 && s.getLong("malas")==1);
        // reset session keeps lifetime
        s=Store.resetSession(db,"2026-11-29");
        check("reset current keeps lifetime, zeroes session/pos", s.getLong("session")==0 && s.getLong("pos")==0 && s.getLong("lifetime")==108);
        check("undo after reset is a no-op", !Store.undo(db,"2026-11-29").getBoolean("ok"));
        // kv
        Store.setKv(db,"goal","501"); Store.setKv(db,"uri_music","content://x");
        check("kv roundtrip", Store.getKv(db,"goal","0").equals("501"));
        // backup/restore
        JSONObject ex=Store.exportJson(db,5000);
        check("export omits device URIs", !ex.getJSONObject("kv").has("uri_music") && ex.getJSONArray("days").length()==1);
        Store.tap(db,"2026-12-01","m3",6000);
        int n=Store.importJson(db,ex.toString());
        s=Store.state(db,"2026-12-01");
        check("restore replaces data with backup", n==1 && s.getLong("lifetime")==108 && Store.getKv(db,"goal","0").equals("501"));
        // bad backups leave data untouched
        String[] bad={"{}","not json","{\"app\":\"radhe-radhe\",\"days\":[{\"d\":\"bad\",\"c\":1,\"m\":0}]}","{\"app\":\"radhe-radhe\",\"days\":[{\"d\":\"2026-01-01\",\"c\":-5,\"m\":0}]}"};
        boolean allRejected=true;
        for(String b:bad){ try{ Store.importJson(db,b); allRejected=false; }catch(Exception e){} }
        check("invalid backups rejected", allRejected);
        check("data intact after rejected restores", Store.state(db,"2026-11-29").getLong("lifetime")==108);
        Store.resetAll(db);
        s=Store.state(db,"2026-11-29");
        check("reset all clears everything", s.getLong("lifetime")==0 && s.getLong("malas")==0 && Store.getKv(db,"goal","none").equals("none"));
        // many rapid taps: 1000 sequential taps counted exactly once each
        for(int i=0;i<1000;i++) Store.tap(db,"2026-11-29","m1",i);
        s=Store.state(db,"2026-11-29");
        check("1000 taps -> exactly 1000, 9 malas, pos 28", s.getLong("lifetime")==1000 && s.getLong("malas")==9 && s.getLong("pos")==28);
        System.out.println(pass+" passed, "+fail+" failed");
        System.exit(fail==0?0:1);
    }
}
