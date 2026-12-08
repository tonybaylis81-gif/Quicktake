import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ca.quicktake.app',
  appName: 'QuickTake',
  webDir: 'www',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#f4f6f7'
  }
};

export default config;
