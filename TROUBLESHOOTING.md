# Troubleshooting Guide

## 🔴 Common Issues & Solutions

### 1. App Won't Connect to WebSocket

**Symptom:** "Connecting to live prices..." shows indefinitely

**Causes:**
- ❌ Network connectivity issue
- ❌ Binance API blocked in your region
- ❌ Firewall blocking WebSocket (port 9443)
- ❌ SSL certificate validation failure

**Solutions:**

```typescript
// Check network connectivity first
import { NetInfo } from '@react-native-community/netinfo';

useEffect(() => {
  NetInfo.fetch().then(state => {
    console.log('Network state:', state);
    // Ensure you have internet
  });
}, []);
```

**Test WebSocket directly:**
```typescript
// In App.tsx, add debug logging
wsManager.onError((error) => {
  console.error('[WebSocket Error]', error);
  console.error('[WebSocket Error Message]', error?.message);
  // Could be: "Network error", "WebSocket is closed"
});
```

**If blocked by firewall:**
- Use VPN or proxy
- Check if Binance is accessible in your region
- Try from a different network

---

### 2. Prices Not Updating (Connection OK)

**Symptom:** Connected but all prices show "0" or previous values

**Causes:**
- ❌ WebSocket not subscribed to streams
- ❌ Message parsing failed
- ❌ Binance rate limit hit (>10 connections/IP)
- ❌ Subscription payload malformed

**Solutions:**

```typescript
// Check if subscribed
wsManager.onConnect(() => {
  console.log('[Debug] Connected, checking subscription...');
  
  // Add logging to message handler
  wsManager.onMessage((msg) => {
    console.log('[Message Received]', msg.stream, msg.data.s);
  });
});
```

**Verify subscription payload format:**
```typescript
// In WebSocketManager.ts
const payload = {
  method: "SUBSCRIBE",
  params: ["btcusdt@ticker", "ethusdt@ticker"], // ✅ Correct format
  id: this.messageId++,
};

// ❌ Wrong format (missing @ticker):
// params: ["btcusdt", "ethusdt"]

// ❌ Wrong format (missing array):
// params: "btcusdt@ticker"
```

**Check Binance rate limit:**
- If getting ~200 errors, you've hit rate limit
- Wait 1 minute and try again
- Or restart the app to reset

---

### 3. App Crashes on Startup

**Symptom:** App immediately crashes after launch

**Causes:**
- ❌ Missing native module (react-native-reanimated)
- ❌ TypeScript compilation error
- ❌ Metro bundler cache corrupted
- ❌ Pods not installed (iOS)

**Solutions:**

**Clear Metro cache:**
```bash
npm start -- --reset-cache
# or
watchman watch-del-all
npm start
```

**Rebuild native modules (iOS):**
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
npm run ios
```

**Rebuild (Android):**
```bash
cd android
./gradlew clean
cd ..
npm run android
```

**Check TypeScript errors:**
```bash
npx tsc --noEmit
# Fix any reported errors
```

---

### 4. UI Jank / Frame Drops

**Symptom:** List scrolling is stuttery, animations are choppy

**Causes:**
- ❌ Batching not working (too many re-renders)
- ❌ FlashList not properly configured
- ❌ Component rendering is expensive
- ❌ App is running on slow device

**Solutions:**

**Check render count (React DevTools):**
```
1. Open React Native Debugger
2. Click Profiler tab
3. Record 5 seconds
4. You should see ~5 renders (1 per second)
5. If seeing 50+, batching is broken
```

**Verify batching service is running:**
```typescript
// In App.tsx
useEffect(() => {
  const batchingService = getBatchingService();
  batchingService.start();
  
  console.log('[Debug] Batching service started');
  
  // Verify it's working
  setInterval(() => {
    console.log('[Debug] Batching interval tick');
  }, 1000);
  
  return () => batchingService.stop();
}, []);
```

**Optimize FlashList:**
```typescript
<FlashList
  data={listData}
  renderItem={renderItem}
  keyExtractor={keyExtractor}
  estimatedItemSize={180}  // ✅ Critical for performance
  scrollIndicatorInsets={{ right: 1 }}
  maxToRenderPerBatch={10}  // Add this
  updateCellsBatchingPeriod={50}  // Add this
/>
```

**Profile performance:**
```bash
# React Native has built-in performance monitoring
# On your app, press: Cmd+i (iOS) or Dev Menu (Android)
# Select: Show Performance Monitor
# Look for JS frame rate and native frame rate
```

---

### 5. Memory Leak / App Gets Slow Over Time

**Symptom:** App starts fast but slows down after 5-10 minutes

**Causes:**
- ❌ WebSocket message callbacks not unsubscribed
- ❌ Interval/timeout not cleared
- ❌ Old store references being held
- ❌ Component not unsubscribing from store

**Solutions:**

**Check cleanup in App.tsx:**
```typescript
useEffect(() => {
  // ... setup code ...
  
  // Cleanup function must be present
  return () => {
    batchingService.stop();  // ✅ Clear interval
    // Optional: wsManager.disconnect(); // ✅ Close connection
    console.log('[Debug] Cleanup complete');
  };
}, []);
```

**Verify interval is cleared:**
```typescript
class TickerBatchingService {
  private batchInterval: NodeJS.Timeout | null = null;
  
  stop(): void {
    if (this.batchInterval) {
      clearInterval(this.batchInterval);  // ✅ Important
      this.batchInterval = null;
    }
  }
}
```

**Check for subscription leaks:**
```typescript
// ❌ Wrong: Adds callback every render
useEffect(() => {
  wsManager.onMessage(handleMessage);
}, []); // Missing dependency array

// ✅ Correct: Callback added once
useEffect(() => {
  const unsubscribe = wsManager.onMessage(handleMessage);
  return () => unsubscribe?.();
}, []);
```

**Use React DevTools Profiler:**
- Record memory allocation
- Check if memory keeps growing
- Identify which components are causing leaks

---

### 6. Animations Not Working (Colors Not Flashing)

**Symptom:** Prices update but no red/green flash animation

**Causes:**
- ❌ React Native Reanimated not linked
- ❌ `priceChange` prop is undefined
- ❌ Animation cancelled due to fast updates
- ❌ Background is being overridden by parent style

**Solutions:**

**Verify Reanimated is linked:**
```bash
# iOS
cd ios
pod install
cd ..

# Android
npm run android  # Re-link native modules
```

**Check if priceChange exists:**
```typescript
// In TickerCard.tsx
export const TickerCard: React.FC<TickerCardProps> = ({
  ticker,
  priceChange,  // Should be defined
  onPress,
}) => {
  useEffect(() => {
    console.log('[Debug] priceChange:', priceChange);
    // If undefined, batching might be clearing too fast
  }, [priceChange]);
  
  // ...
};
```

**Debug animation state:**
```typescript
const animatedCardStyle = useAnimatedStyle(() => {
  console.log('[Anim] Scale:', scaleAnim.value);
  console.log('[Anim] Background:', backgroundColorAnim.value);
  
  return {
    transform: [{ scale: scaleAnim.value }],
    backgroundColor: `rgba(...)`,
  };
});
```

**Verify animation trigger:**
```typescript
useEffect(() => {
  if (priceChange && previousChangeRef.current !== priceChange) {
    console.log('[Anim] Triggering animation for:', priceChange.symbol);
    
    // Animation code...
    
    previousChangeRef.current = priceChange;
  }
}, [priceChange?.changeAmount]); // ✅ Monitor specific field
```

---

### 7. WebSocket Keeps Disconnecting

**Symptom:** "Reconnecting..." message appears frequently

**Causes:**
- ❌ Binance closing idle connections (after ~30 mins)
- ❌ Network instability (WiFi/mobile)
- ❌ Too many subscriptions (>200)
- ❌ Message payload too large
- ❌ Ping/pong timeout

**Solutions:**

**Implement ping/pong** (optional but recommended):
```typescript
private setupHeartbeat(): void {
  setInterval(() => {
    if (this.isConnected()) {
      const payload = { method: 'REQUEST_WEIGHT' };
      this.ws!.send(JSON.stringify(payload));
    }
  }, 30000); // Every 30 seconds
}
```

**Reduce subscription size:**
```typescript
// Current: 10 pairs
export const CRYPTO_PAIRS = [
  "btcusdt", "ethusdt", "solusdt", "xrpusdt", "adausdt",
  "dogusdt", "linkusdt", "avaxusdt", "bnbusdt", "opusdt",
];

// If too many, reduce to:
export const CRYPTO_PAIRS = [
  "btcusdt", "ethusdt", "solusdt", // Top 3
];
```

**Increase reconnection timeout:**
```typescript
const config: Partial<ReconnectionConfig> = {
  maxRetries: 20,  // Increase from 10
  maxDelayMs: 60000,  // Increase to 60 seconds
};
const wsManager = new WebSocketManager(config);
```

**Check network status:**
```typescript
import NetInfo from "@react-native-community/netinfo";

NetInfo.addEventListener(state => {
  console.log('[Network]', state.isConnected);
  
  if (!state.isConnected) {
    wsManager.disconnect();
  } else {
    wsManager.connect();  // Reconnect when network returns
  }
});
```

---

### 8. Reconnection Not Working

**Symptom:** WebSocket fails to reconnect after disconnect

**Causes:**
- ❌ `isManuallyDisconnected` flag not reset
- ❌ WebSocket reference still exists
- ❌ Reconnection timeout never reached
- ❌ Max retries exceeded

**Solutions:**

**Verify exponential backoff calculation:**
```typescript
// Should produce increasing delays
// Attempt 1: 1 * 2^0 = 1 second
// Attempt 2: 1 * 2^1 = 2 seconds
// Attempt 3: 1 * 2^2 = 4 seconds
// ...
// Attempt 10: capped at 30 seconds

const delayMs = Math.min(
  this.reconnectionConfig.initialDelayMs *
    Math.pow(this.reconnectionConfig.backoffMultiplier, this.reconnectionAttempts),
  this.reconnectionConfig.maxDelayMs
);

console.log(`Reconnect attempt ${this.reconnectionAttempts}: wait ${delayMs}ms`);
```

**Check if manually disconnected:**
```typescript
// ✅ Correct
wsManager.disconnect();  // User initiated
// Now don't try to reconnect

// ❌ Wrong
wsManager.ws!.close();  // Direct close
// This bypasses isManuallyDisconnected flag
```

**Force manual reconnection:**
```typescript
// From UI, add a "Reconnect" button
<Button
  title="Reconnect"
  onPress={() => {
    wsManager.disconnect();
    setTimeout(() => {
      wsManager.connect();
    }, 100);
  }}
/>
```

---

### 9. Battery Draining Quickly

**Symptom:** Battery depletes faster than normal

**Causes:**
- ❌ WebSocket processing every message (no batching)
- ❌ Constant re-renders (batching not working)
- ❌ Screen always kept alive
- ❌ GPS/location services on

**Solutions:**

**Verify batching is active:**
```typescript
// See issue #4 (UI Jank) for diagnosis
```

**Allow screen to sleep:**
```typescript
import { useKeepAwake } from 'expo-keep-awake';

// Only use when needed
export const HomeScreen = () => {
  // Remove useKeepAwake to allow sleep
};
```

**Stop batching in background:**
```typescript
// In AppLifecycleManager.ts
handleAppEntersBackground() {
  console.log('[AppLifecycle] Stopping batching in background');
  this.batchingService.stop();  // Uncomment this line
  
  // Optional: Disconnect WebSocket too
  // this.wsManager.disconnect();
}

handleAppEntersForeground() {
  console.log('[AppLifecycle] Resuming batching');
  this.batchingService.start();  // Will resume
  
  // Optional: Reconnect if needed
  // if (!this.wsManager.isConnected()) {
  //   this.wsManager.connect();
  // }
}
```

---

### 10. Build Errors - Dependencies

**Symptom:** Build fails with "Cannot find module" errors

**Causes:**
- ❌ Dependencies not installed
- ❌ Native modules not linked
- ❌ Node modules corrupted
- ❌ Yarn/npm lock files out of sync

**Solutions:**

**Clean install:**
```bash
# Remove all
rm -rf node_modules yarn.lock package-lock.json

# Fresh install
npm install

# Or with yarn
yarn install
```

**Clear caches:**
```bash
npm cache clean --force
watchman watch-del-all
```

**Verify dependencies installed:**
```bash
npm list zustand react-native-reanimated @shopify/flash-list
# Should show versions
```

**For iOS specifically:**
```bash
cd ios
rm -rf Pods Podfile.lock .symlinks/ Flutter/Flutter.framework Flutter/Flutter.podspec
pod install --repo-update
cd ..
npm run ios
```

---

## 🧪 Testing Checklist

After fixing an issue, verify:

- [ ] App launches without crashes
- [ ] Connects to WebSocket within 3 seconds
- [ ] Prices display and update
- [ ] Animations play on price change
- [ ] No console errors or warnings
- [ ] Smooth scrolling (60 FPS)
- [ ] Battery drain is < 5% per hour
- [ ] Can toggle background/foreground without crashing
- [ ] Network toggle doesn't break app

---

## 📊 Performance Baseline

After all fixes, you should see:

```
Metric                  Target      Acceptable
─────────────────────────────────────────────
Re-renders/sec          1           < 3
FPS (scrolling)         60          > 50
Memory usage            < 50MB      < 100MB
CPU (idle)              < 2%        < 5%
Battery drain/hour      < 5%        < 10%
WebSocket latency       100-500ms   < 1000ms
Animation smoothness    60 FPS      > 30 FPS
```

---

## 🆘 Still Having Issues?

1. **Check console logs** - Look for `[WebSocket]`, `[Batching]`, `[App]` messages
2. **Review ARCHITECTURE.md** - Ensure you understand the design
3. **Check BATCHING_GUIDE.md** - Verify batching is configured correctly
4. **Enable React DevTools** - Profile components and memory
5. **Test with minimal config** - Reduce to 1-2 pairs, see if works
6. **Check Binance status** - Binance WebSocket might be down

---

**Still stuck? Create an issue with:**
- Full console logs
- Device/OS info
- Steps to reproduce
- Expected vs actual behavior
