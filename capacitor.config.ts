import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // No cambiar después de publicar en Play: es la identidad de la app.
  appId: 'com.myanimalog.app',
  appName: 'MyAnimaLog',
  webDir: 'www',
  plugins: {
    // Las peticiones salen del lado nativo: dentro del APK el origen es https://localhost y el backend no lo permite por CORS.
    CapacitorHttp: { enabled: true },
  },
};

export default config;
