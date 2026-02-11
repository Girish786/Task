# Setup & Deployment Guide

## 🏗️ Development Setup

### Prerequisites

- **Node.js**: v20 or higher
- **npm** or **yarn**: Latest version
- **Xcode**: For iOS (macOS only)
- **Android Studio**: For Android
- **CocoaPods**: For iOS dependencies

### Install Requirements

#### macOS (iOS + Android)

```bash
# Install Xcode Command Line Tools
xcode-select --install

# Install CocoaPods
sudo gem install cocoapods

# Install Java Development Kit (for Android)
brew install openjdk
```

#### Windows (Android Only)

```bash
# Install Java Development Kit
# Download from: https://www.oracle.com/java/technologies/downloads/

# Set ANDROID_HOME
# Download Android Studio and set environment variable
```

---

## 📦 Installation

### 1. Clone/Copy Project

```bash
cd /Users/sachchidanand/Desktop/NewApp
```

### 2. Install Dependencies

```bash
npm install
```

**Verify installations:**
```bash
npm list zustand react-native-reanimated @shopify/flash-list
```

**Expected output:**
```
newapp@0.0.1
├── zustand@4.x.x
├── react-native-reanimated@3.x.x
├── @shopify/flash-list@1.x.x
└── ...
```

### 3. Link Native Modules (if needed)

```bash
npx react-native link
```

---

## 🔧 Configuration

### Update API Endpoints (Optional)

**File:** `src/domain/models/Ticker.ts`

```typescript
export const CRYPTO_PAIRS = [
  "btcusdt",
  "ethusdt",
  "solusdt",
  // Add/remove pairs as needed
];

export const DEFAULT_RECONNECTION_CONFIG: ReconnectionConfig = {
  maxRetries: 10,          // Increase for more resilience
  initialDelayMs: 1000,    // Increase for slower networks
  maxDelayMs: 30000,       // Maximum delay between retries
  backoffMultiplier: 2,    // Exponential growth factor
};
```

### Customize Batch Interval

**File:** `src/domain/stores/cryptoStore.ts`

```typescript
export class TickerBatchingService {
  private readonly BATCH_INTERVAL_MS = 1000;  // Change this value
  
  // 500 = More responsive but higher CPU
  // 1000 = Balanced (recommended)
  // 2000 = Maximum battery efficiency
}
```

---

## 🚀 Running Locally

### iOS Development

```bash
# First time setup
cd ios && pod install && cd ..

# Start Metro Bundler
npm start

# In another terminal, run on iOS
npm run ios

# Or specify device
npx react-native run-ios --device "iPhone 15"

# Or run on simulator
npx react-native run-ios --simulator="iPhone 15 Pro"
```

**Troubleshooting iOS:**
```bash
# If builds fail
cd ios
rm -rf Pods Podfile.lock
pod install --repo-update
cd ..

# Or clean completely
cd ios && xcodebuild clean -workspace NewApp.xcworkspace -scheme NewApp
cd ..
npm start -- --reset-cache
```

### Android Development

```bash
# Start Metro Bundler
npm start

# In another terminal, run on Android
npm run android

# Or on specific emulator
npx react-native run-android --variant=debug
```

**Troubleshooting Android:**
```bash
# If builds fail
cd android
./gradlew clean
cd ..

# Or
npm start -- --reset-cache
npm run android -- --no-packager
```

---

## 📱 Building for Production

### iOS Production Build

```bash
# Archive for App Store
cd ios
xcodebuild -workspace NewApp.xcworkspace \
  -scheme NewApp \
  -configuration Release \
  -archivePath build/NewApp.xcarchive \
  archive

# Then use Xcode to distribute to App Store
open -a Xcode
# Navigate to: Window → Organizer → Distribute App
```

Or use Xcode GUI:
1. Open `ios/NewApp.xcworkspace`
2. Select "NewApp" scheme
3. Select "Any iOS Device (arm64)"
4. Menu: Product → Archive
5. Distribute to App Store

### Android Production Build

```bash
# Generate release APK
cd android
./gradlew assembleRelease
cd ..

# APK location: android/app/build/outputs/apk/release/app-release.apk

# Or generate AAB (for Google Play)
cd android
./gradlew bundleRelease
cd ..

# AAB location: android/app/build/outputs/bundle/release/app-release.aab
```

**Sign Release APK:**
```bash
# Generate keystore (one time)
keytool -genkey -v -keystore release.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias release

# Sign APK
jarsigner -verbose -sigalg SHA256withRSA \
  -digestalg SHA-256 -keystore release.keystore \
  app-release-unsigned.apk release

# Align APK
zipalign -v 4 app-release-unsigned.apk app-release.apk
```

---

## 🔐 Security Considerations

### API Security

**Current Status:** Using public Binance WebSocket (no auth needed)

```typescript
// src/infrastructure/websocket/WebSocketManager.ts
private url: string = "wss://stream.binance.com:9443/ws";

// ✅ Public endpoint - no secrets exposed
// ✅ SSL/TLS encrypted connection
// ❌ Anyone can see your subscriptions
```

**If Adding Private APIs:**
```typescript
// Don't commit API keys!
const API_KEY = process.env.BINANCE_API_KEY;  // Use env vars
const API_SECRET = process.env.BINANCE_API_SECRET;

// Create .env file (gitignore it!)
// BINANCE_API_KEY=xxx
// BINANCE_API_SECRET=yyy
```

### Data Privacy

```typescript
// No personal data collected
// Prices are public market data
// All data stored locally on device
// No analytics or tracking
```

---

## 📊 Performance Optimization

### Bundle Size

```bash
# Check bundle size
npx react-native bundle \
  --platform ios \
  --dev false \
  --entry-file index.js \
  --bundle-output bundle.js \
  --assets-dest assets

# Analyze
du -sh bundle.js
```

**Target:** < 3 MB (main bundle)

### Runtime Performance

```typescript
// Enable production mode
// In babel.config.js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  env: {
    production: {
      plugins: ['react-native-reanimated/plugin'],
    },
  },
};
```

### Memory Optimization

```typescript
// Implemented in code:

// 1. Batching - Only 1 render per 1000ms
// 2. FlashList - Optimized list rendering
// 3. Map instead of Array - Faster lookups
// 4. useCallback - Prevent unnecessary re-renders
// 5. useMemo - Cache expensive calculations
```

---

## 🧪 Testing

### Unit Tests (Setup)

```bash
npm install --save-dev @testing-library/react-native
npm install --save-dev @testing-library/jest-native
```

**Example test file: `src/domain/stores/cryptoStore.test.ts`**

```typescript
import { useCryptoStore } from './cryptoStore';

describe('CryptoStore', () => {
  it('should add ticker', () => {
    const store = useCryptoStore.getState();
    const ticker = {
      symbol: 'btcusdt',
      price: '45123.45',
      // ...
    };
    store.setTicker('btcusdt', ticker);
    expect(store.getTicker('btcusdt')).toEqual(ticker);
  });
});
```

### Integration Tests

```typescript
describe('WebSocketManager', () => {
  it('should connect and receive messages', async () => {
    const ws = new WebSocketManager();
    
    const promise = new Promise(resolve => {
      ws.onConnect(() => resolve('connected'));
    });
    
    await ws.connect();
    expect(await promise).toBe('connected');
  });
});
```

### E2E Tests (Detox)

```bash
npm install --save-dev detox detox-cli
npm install --save-dev detox-test-utils
```

---

## 📈 Monitoring & Analytics (Optional)

### Add Crashlytics

```bash
npm install @react-native-firebase/crash-reporting
npm install @react-native-firebase/app
```

```typescript
// App.tsx
import crashlytics from '@react-native-firebase/crashlytics';

// Log errors
wsManager.onError((error) => {
  crashlytics().recordError(error);
  console.error('WebSocket error:', error);
});
```

### Add Performance Monitoring

```typescript
// src/utils/PerformanceMonitor.ts
export class PerformanceMonitor {
  static logRenderTime(componentName: string, duration: number) {
    if (duration > 16) {
      console.warn(`${componentName} took ${duration}ms (target: 16ms)`);
    }
  }
}
```

---

## 🌐 Deployment Checklist

### Pre-Release

- [ ] Test on real devices (iPhone + Android)
- [ ] Test on older devices (5-year-old phones)
- [ ] Test on slow networks (3G)
- [ ] Test battery drain (1+ hour usage)
- [ ] Run performance profiler
- [ ] Check bundle size < 3MB
- [ ] Verify all links work
- [ ] Check WebSocket reconnection
- [ ] Test background/foreground transitions
- [ ] Review error messages
- [ ] Check for console warnings

### App Store Release (iOS)

1. **Increment version**
   - `ios/NewApp.xcodeproj/project.pbxproj`
   - Change `MARKETING_VERSION = "1.0.1"`

2. **Update app name/description**
   - `ios/NewApp/Info.plist`
   - `App Store Connect` website

3. **Generate certificates**
   - In Xcode: Signing & Capabilities
   - Automatic provisioning recommended

4. **Archive and submit**
   - Product → Archive → Distribute
   - Submit to App Store Connect

5. **Wait for review** (~1-2 days)

### Google Play Release (Android)

1. **Increment version**
   - `android/app/build.gradle`
   - Change `versionCode = 2`

2. **Update app info**
   - Play Console website
   - Add screenshots, description

3. **Build release APK/AAB**
   ```bash
   cd android && ./gradlew bundleRelease && cd ..
   ```

4. **Upload to Play Console**
   - Upload `.aab` file
   - Fill in release notes
   - Submit for review

5. **Wait for review** (~2-4 hours)

---

## 🔄 CI/CD Setup (GitHub Actions)

**File: `.github/workflows/build.yml`**

```yaml
name: Build and Test

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - run: npm install
      
      - run: npm run lint
      
      - run: npx tsc --noEmit
      
      - name: Build iOS
        run: |
          cd ios && pod install && cd ..
          npx react-native build-ios
      
      - name: Build Android
        run: cd android && ./gradlew assembleRelease && cd ..
```

---

## 📝 Version Management

### Update Version

```bash
npm version patch   # 1.0.0 → 1.0.1
npm version minor   # 1.0.0 → 1.1.0
npm version major   # 1.0.0 → 2.0.0
```

### Tag Release

```bash
git tag v1.0.0
git push origin v1.0.0
```

---

## 🆘 Deployment Troubleshooting

### iOS Build Fails

```bash
# Clear derived data
rm -rf ~/Library/Developer/Xcode/DerivedData/*

# Reinstall pods
cd ios
rm -rf Pods Podfile.lock
pod install --repo-update
cd ..

# Try building again
npm run ios
```

### Android Build Fails

```bash
# Clear gradle cache
cd android
./gradlew clean
cd ..

# Restart gradle daemon
./android/gradlew --stop

# Try again
npm run android
```

### App crashes on launch after build

1. Check console logs: `npm start`
2. Verify all imports are correct
3. Check TypeScript: `npx tsc --noEmit`
4. Clear Metro cache: `npm start -- --reset-cache`

---

## 📚 Deployment Resources

- **App Store**: https://developer.apple.com/app-store
- **Google Play**: https://play.google.com/console
- **React Native Docs**: https://reactnative.dev/docs/getting-started
- **Binance API**: https://binance-docs.github.io/apidocs/

---

## 🎯 Post-Launch

### Monitor Performance

- Check crash reports in App Store/Play Store
- Monitor user reviews
- Track average rating
- Fix high-impact bugs immediately

### Plan Updates

- Quarterly feature updates
- Monthly security patches
- User-requested improvements
- Performance optimizations

---

**Ready to launch? 🚀**

Follow the checklist above and your app will be production-ready!
