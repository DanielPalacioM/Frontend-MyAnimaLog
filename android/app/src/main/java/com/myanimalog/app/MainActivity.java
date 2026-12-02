package com.myanimalog.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        lockTextZoom();
    }

    @Override
    public void onResume() {
        super.onResume();
        lockTextZoom();
    }

    /**
     * El tamaño de letra del sistema (Ajustes > Pantalla > Tamaño de fuente) agranda el texto de la app y las
     * vistas se descuadran o se encimen. Se deja siempre al 100%: el tamaño lo controla el CSS de la app.
     */
    private void lockTextZoom() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().getSettings().setTextZoom(100);
        }
    }
}
