/*
 * WebView host for YazYaz.
 *
 * Renders the web app in-process using Android's WebView. This replaces the
 * previous Trusted Web Activity, which ran the game inside Chrome and therefore
 * showed Chrome's "Running in Chrome" disclosure on first launch — something a
 * TWA cannot suppress.
 *
 * The settings below exist to make the WebView behave the way Chrome did, since
 * the stylesheet was written against Chrome's defaults. See the comments on each.
 */
package com.yumogames.yazyaz;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {

    // The URL the app loads on launch. Keep in sync with the deployed web app.
    private static final String START_URL = "https://word-rush-b1a7d.firebaseapp.com/";

    /**
     * Appended to the User-Agent so the web app can tell our own shell apart from
     * a social-media in-app browser. Both report "wv", but those embeds have
     * throwaway storage while this one is the app itself. The web side matches on
     * this token in src/app/inAppBrowser.ts — keep the two in sync.
     */
    private static final String APP_UA_TOKEN = "YazYazApp";

    private WebView webView;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webview);

        // WebView paints white until the page renders. On a dark game that reads
        // as a flash, so match the splash background instead.
        webView.setBackgroundColor(Color.parseColor("#0B0B18"));

        // Kills the blue edge-glow on scroll. The stylesheet already sets
        // overscroll-behavior: none, but that only governs the web layer.
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        // Unlike Chrome, WebView scales text with the system font-size setting.
        // The board is a fixed grid whose letters are sized to their tiles, so a
        // large system font would push glyphs outside them. Pin it to 100%.
        settings.setTextZoom(100);

        settings.setUserAgentString(
                settings.getUserAgentString() + " " + APP_UA_TOKEN + "/" + BuildConfig.VERSION_NAME);

        webView.setWebViewClient(new AppWebViewClient());
        webView.setWebChromeClient(new WebChromeClient());

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    /**
     * Keeps navigation within our own host inside the WebView, and hands off
     * everything else (mailto:, tel:, intent://, other domains) to the system.
     */
    private class AppWebViewClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String scheme = uri.getScheme();
            String host = uri.getHost();

            if (("http".equals(scheme) || "https".equals(scheme)) && host != null) {
                // Our own host stays in-app; anything else opens externally so the
                // game is never replaced by an unrelated page it cannot leave.
                if (START_URL.contains(host)) {
                    return false;
                }
            }

            openExternally(uri);
            return true;
        }
    }

    private void openExternally(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception ignored) {
            // Nothing on the device can handle the intent; stay put.
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && webView != null && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            ((View) webView.getParent()).setVisibility(View.GONE);
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
