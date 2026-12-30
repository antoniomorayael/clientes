package demo.trama.clientes;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

/** Muestra la app empaquetada en assets/www. La base de datos la da {@link Puente}. */
public class Principal extends Activity {
    // Dominio reservado por Android para contenido local: nunca sale a internet.
    private static final String SITIO = "appassets.androidplatform.net";
    private static final int ELEGIR_FOTO = 1;

    private WebView web;
    private View arriba, abajo;
    private Puente puente;
    private ValueCallback<Uri[]> foto;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        LinearLayout caja = new LinearLayout(this);
        caja.setOrientation(LinearLayout.VERTICAL);
        arriba = new View(this);
        abajo = new View(this);
        web = new WebView(this);
        caja.addView(arriba, new LinearLayout.LayoutParams(-1, 0));
        caja.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        caja.addView(abajo, new LinearLayout.LayoutParams(-1, 0));
        setContentView(caja);

        Window v = getWindow();
        v.setStatusBarColor(Color.TRANSPARENT);
        v.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 30) v.setDecorFitsSystemWindows(false);
        else caja.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        caja.setOnApplyWindowInsetsListener((vista, i) -> {
            int izq, sup, der, inf;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                izq = b.left; sup = b.top; der = b.right; inf = b.bottom;
            } else {
                izq = i.getSystemWindowInsetLeft(); sup = i.getSystemWindowInsetTop(); der = i.getSystemWindowInsetRight(); inf = i.getSystemWindowInsetBottom();
            }
            vista.setPadding(izq, 0, der, 0);
            alto(arriba, sup);
            alto(abajo, inf);
            return i;
        });

        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        a.setTextZoom(100);
        web.setBackgroundColor(getColor(R.color.petroleo));
        puente = new Puente(this);
        web.addJavascriptInterface(puente, "Nativo");
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> r, FileChooserParams p) {
                if (foto != null) foto.onReceiveValue(null);
                foto = r;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), ELEGIR_FOTO);
                } catch (ActivityNotFoundException e) {
                    foto = null;
                    return false;
                }
                return true;
            }
        });
        if (estado == null || web.restoreState(estado) == null) web.loadUrl("https://" + SITIO + "/app.html#inicio");
    }

    private static void alto(View v, int px) {
        if (v.getLayoutParams().height == px) return;
        v.getLayoutParams().height = px;
        v.requestLayout();
    }

    /** La página avisa el color de cada pantalla para pintar las barras del sistema. */
    void barras(int colorArriba, int colorAbajo) {
        runOnUiThread(() -> {
            arriba.setBackgroundColor(colorArriba);
            abajo.setBackgroundColor(colorAbajo);
            boolean claroArriba = Color.luminance(colorArriba) > .4f, claroAbajo = Color.luminance(colorAbajo) > .4f;
            View d = getWindow().getDecorView();
            int f = d.getSystemUiVisibility() & ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
            if (claroArriba) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (claroAbajo) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            d.setSystemUiVisibility(f);
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle estado) {
        super.onSaveInstanceState(estado);
        web.saveState(estado);
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent datos) {
        super.onActivityResult(pedido, resultado, datos);
        if (pedido != ELEGIR_FOTO || foto == null) return;
        Uri u = resultado == RESULT_OK && datos != null ? datos.getData() : null;
        foto.onReceiveValue(u == null ? null : new Uri[]{u});
        foto = null;
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("typeof atras==='function'&&atras()", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        puente.cerrar();
        super.onDestroy();
    }

    private class Cliente extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest p) {
            Uri u = p.getUrl();
            if (!SITIO.equals(u.getHost())) return null;
            String ruta = u.getPath() == null ? "" : u.getPath();
            String tipo = ruta.endsWith(".html") ? "text/html" : ruta.endsWith(".css") ? "text/css" : ruta.endsWith(".js") ? "text/javascript" : ruta.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
            try {
                return new WebResourceResponse(tipo, "utf-8", getAssets().open("www" + ruta));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest p) {
            return !SITIO.equals(p.getUrl().getHost()); // la app nunca abre otras páginas: ahí vive el puente a la base
        }
    }
}
