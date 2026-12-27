import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.aerocab.rider',
  appName: 'AeroCab',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
