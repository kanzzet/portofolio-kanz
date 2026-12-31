package ceo.sang.furqon.kebun;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;

/** Membuka Kebun Diary dari dalam APK. Nggak ada yang diambil dari internet, izinnya pun nggak diminta. */
public class MainActivity extends Activity {
    /** Alamat bohongan buat isi APK. Jangan diganti: simpanan pemain nempel ke alamat ini. */
    private static final String RUMAH = "kebun.local";
    private WebView web;
    /** Tinggi keyboard yang terakhir dikabarkan ke halaman. */
    private int papan;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        web = new WebView(this);
        web.setBackgroundColor(0xFF22351F);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Hp(), "HP");
        web.setWebViewClient(new Isi());
        setContentView(web);
        /* bar jam dan baterai kadang nongol lagi sendiri (HP baru nyala, habis ngetik): sembunyikan ulang */
        if (Build.VERSION.SDK_INT >= 30) web.setOnApplyWindowInsetsListener((v, i) -> {
            if (i.isVisible(WindowInsets.Type.statusBars()) || i.isVisible(WindowInsets.Type.navigationBars())) v.postDelayed(this::penuh, 400);
            int k = Math.round(i.getInsets(WindowInsets.Type.ime()).bottom / getResources().getDisplayMetrics().density);
            if (k != papan && web != null) { papan = k; web.evaluateJavascript("window.papan&&papan(" + k + ")", null); }
            return v.onApplyWindowInsets(i);
        });
        else getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_PAN);
        web.loadUrl("https://" + RUMAH + "/index.html");
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::kembali);
    }

    private void kembali() { if (web != null) web.evaluateJavascript("window.kembali?kembali():HP.keluar()", null); }
    @Override public void onBackPressed() { kembali(); }

    private void penuh() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onWindowFocusChanged(boolean ada) { super.onWindowFocusChanged(ada); if (ada) { penuh(); if (web != null) { web.postDelayed(this::penuh, 700); web.postDelayed(this::penuh, 3000); } } }
    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onDestroy() { buangWeb(); super.onDestroy(); }
    private void buangWeb() { if (web == null) return; setContentView(new View(this)); web.destroy(); web = null; }

    private final class Hp { @JavascriptInterface public void keluar() { runOnUiThread(MainActivity.this::finish); } }

    private final class Isi extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
            Uri u = r.getUrl(); String p = u.getPath();
            if (RUMAH.equals(u.getHost()) && p != null) try {
                InputStream isi = getAssets().open(p.substring(1));
                String j = jenis(p); boolean teks = j.startsWith("text/");
                WebResourceResponse o = new WebResourceResponse(j, teks ? "utf-8" : null, isi);
                o.setResponseHeaders(Collections.singletonMap("Access-Control-Allow-Origin", "*"));
                return o;
            } catch (IOException e) { /* nggak ada di APK */ }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }
        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { return !RUMAH.equals(r.getUrl().getHost()); }
        /** HP kehabisan memori: buka ulang, bukan mati total. Progres terakhir sudah tersimpan. */
        @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) { buangWeb(); recreate(); return true; }
    }
    private static String jenis(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }
}
