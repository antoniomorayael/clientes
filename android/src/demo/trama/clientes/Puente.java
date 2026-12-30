package demo.trama.clientes;

import android.content.ContentValues;
import android.content.Intent;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteStatement;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/** Da a la página la base SQLite del teléfono, el cifrado y el guardado de recibos. */
public class Puente {
    private final Principal app;
    private final SQLiteDatabase db;
    private final SecureRandom azar = new SecureRandom();

    Puente(Principal app) {
        this.app = app;
        db = app.openOrCreateDatabase("trama.db", 0, null);
    }

    synchronized void cerrar() {
        db.close();
    }

    private interface Tarea { Object haz() throws Exception; }

    // Los errores viajan como dato: una excepción de Java llegaría a la página sin mensaje.
    private static String responde(Tarea t) {
        JSONObject o = new JSONObject();
        try {
            try { o.put("ok", t.haz()); } catch (Exception e) { o.put("error", String.valueOf(e.getMessage())); }
        } catch (org.json.JSONException imposible) { return "{\"error\":\"json\"}"; }
        return o.toString();
    }

    @JavascriptInterface
    public synchronized String todos(String sql, String parametros) {
        return responde(() -> {
            JSONArray p = new JSONArray(parametros), filas = new JSONArray();
            String[] args = new String[p.length()];
            for (int k = 0; k < args.length; k++) args[k] = p.getString(k);
            try (Cursor c = db.rawQuery(sql, args)) {
                while (c.moveToNext()) {
                    JSONObject f = new JSONObject();
                    for (int k = 0; k < c.getColumnCount(); k++) {
                        Object v;
                        switch (c.getType(k)) {
                            case Cursor.FIELD_TYPE_NULL: v = JSONObject.NULL; break;
                            case Cursor.FIELD_TYPE_INTEGER: v = c.getLong(k); break;
                            case Cursor.FIELD_TYPE_FLOAT: v = c.getDouble(k); break;
                            default: v = c.getString(k);
                        }
                        f.put(c.getColumnName(k), v);
                    }
                    filas.put(f);
                }
            }
            return filas;
        });
    }

    @JavascriptInterface
    public synchronized String corre(String sql, String parametros) {
        return responde(() -> {
            JSONArray p = new JSONArray(parametros);
            JSONObject r = new JSONObject();
            try (SQLiteStatement s = db.compileStatement(sql)) {
                for (int k = 0; k < p.length(); k++) {
                    Object v = p.get(k);
                    if (v == JSONObject.NULL) s.bindNull(k + 1);
                    else if (v instanceof Integer || v instanceof Long) s.bindLong(k + 1, ((Number) v).longValue());
                    else if (v instanceof Number) s.bindDouble(k + 1, ((Number) v).doubleValue());
                    else s.bindString(k + 1, v.toString());
                }
                if (sql.startsWith("INSERT")) r.put("lastInsertRowid", s.executeInsert()).put("changes", 1);
                else r.put("changes", s.executeUpdateDelete());
            }
            return r;
        });
    }

    @JavascriptInterface
    public synchronized String exec(String sql) {
        return responde(() -> {
            switch (sql) {
                case "BEGIN": db.beginTransaction(); break;
                case "COMMIT": db.setTransactionSuccessful(); db.endTransaction(); break;
                case "ROLLBACK": db.endTransaction(); break;
                case "PRAGMA foreign_keys = ON": db.setForeignKeyConstraintsEnabled(true); break;
                case "PRAGMA foreign_keys = OFF": db.setForeignKeyConstraintsEnabled(false); break;
                default: db.execSQL(sql);
            }
            return true;
        });
    }

    private static String hex(byte[] b) {
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16));
        return s.toString();
    }

    @JavascriptInterface
    public String azar(int bytes) {
        byte[] b = new byte[Math.max(1, Math.min(bytes, 64))];
        azar.nextBytes(b);
        return hex(b);
    }

    @JavascriptInterface
    public String hash(String clave, String sal) {
        return responde(() -> hex(SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
                .generateSecret(new PBEKeySpec(clave.toCharArray(), sal.getBytes(StandardCharsets.US_ASCII), 120000, 256)).getEncoded()));
    }

    @JavascriptInterface
    public void barras(int arriba, int abajo) {
        app.barras(arriba, abajo);
    }

    /** Guarda el recibo en Descargas y lo abre si hay un lector de PDF. */
    @JavascriptInterface
    public String guardarPdf(String nombre, String latin1) {
        return responde(() -> {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, nombre.replaceAll("[^\\w.-]", "_"));
            v.put(MediaStore.MediaColumns.MIME_TYPE, "application/pdf");
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            Uri u = app.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (u == null) throw new java.io.IOException("No se pudo guardar el recibo");
            try (OutputStream s = app.getContentResolver().openOutputStream(u)) {
                s.write(latin1.getBytes(StandardCharsets.ISO_8859_1));
            }
            app.runOnUiThread(() -> {
                try {
                    app.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/pdf").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                } catch (android.content.ActivityNotFoundException sinLector) { /* queda en Descargas */ }
            });
            return true;
        });
    }
}
