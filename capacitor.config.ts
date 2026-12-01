import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'mg.itu.sandwicherie',
  appName: 'La Sandwicherie',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
}

export default config
