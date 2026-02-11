# Quick Start Guide

## 🚀 Getting the App Running in 5 Minutes

### Step 1: Install Dependencies

```bash
cd /Users/sachchidanand/Desktop/NewApp
npm install
```

**Expected Output:**
```
added 17 packages in 15s
```

### Step 2: Start Metro Bundler

```bash
npm start
```

**You should see:**
```
 ██████╗ ███████╗ █████╗  ██████╗████████╗ ██████╗ 
██╔════╝ ██╔════╝██╔══██╗██╔════╝╚══██╔══╝██╔═══██╗
██║  ███╗█████╗  ███████║██║        ██║   ██║   ██║
██║   ██║██╔══╝  ██╔══██║██║        ██║   ██║   ██║
╚██████╔╝███████╗██║  ██║╚██████╗   ██║   ╚██████╔╝
 ╚═════╝ ╚══════╝╚═╝  ╚═╝ ╚═════╝   ╚═╝    ╚═════╝ 
                                                      
  Welcome to Metro v0.80.0 ...
  
  ┌─────────────────────────────────────────────────────────┐
  │                 Metro waiting on exp://...              │
  └─────────────────────────────────────────────────────────┘
```

### Step 3: Run on Your Device

#### **For iOS:**

In a new terminal:
```bash
npm run ios
```

Or manually:
```bash
cd ios
pod install
cd ..
npx react-native run-ios
```

#### **For Android:**

In a new terminal:
```bash
npm run android
```

---

## ✅ Verify It's Working

When the app launches, you should see:

1. **Header** with "Crypto Pulse" title
2. **"Connecting to live prices..."** message
3. After 2-3 seconds: List of 10 crypto pairs appears
4. Prices show and update every ~1 second
5. **Green background flash** when price increases ⬆️
6. **Red background flash** when price decreases ⬇️

**Success! 🎉**

---

## 🧪 Test Features

### 1. Live Price Updates
- Open the app
- Watch the prices update
- You should NOT see jank or stuttering
- Scroll the list smoothly

### 2. Price Change Animation
- Wait for a price to change
- Watch for the color flash (green or red)
- Notice the slight scale pulse (1.0 → 1.05 → 1.0)

### 3. Pull to Refresh
- Swipe down on the list
- Should trigger a refresh spinner
- Works even if already connected

### 4. Network Disconnection
1. Turn off WiFi/mobile data
2. App should show "Reconnecting..." 
3. Turn network back on
4. App should reconnect within 30 seconds

### 5. Background/Foreground
1. App in foreground - prices update
2. Press home button - app goes to background
3. Prices still update (WebSocket stays open)
4. Bring app back to foreground
5. Prices should be current

---

## 📊 What You're Seeing

### Data Flow

```
Binance WebSocket Server
        ↓ (updates every 250-500ms)
    App Receives Update
        ↓
 Process Through Batching
        ↓ (happens in the background)
 Accumulate Updates (every 1000ms)
        ↓
  UI Re-renders Once
        ↓
Animation Triggers (color flash)
        ↓
    Display to User
```

### Top 10 Crypto Pairs Tracked

1. **BTC/USDT** - Bitcoin
2. **ETH/USDT** - Ethereum  
3. **SOL/USDT** - Solana
4. **XRP/USDT** - Ripple
5. **ADA/USDT** - Cardano
6. **DOGE/USDT** - Dogecoin
7. **LINK/USDT** - Chainlink
8. **AVAX/USDT** - Avalanche
9. **BNB/USDT** - Binance Coin
10. **OP/USDT** - Optimism

---

## 🎨 What You Should See

### TickerCard Layout

```
┌─────────────────────────────────┐
│ BTC/USDT        $45,123.45  ⬆️   │  ← Header with name & price
│                 +2.45%       │     ← Change % in green
├─────────────────────────────────┤
│ ▲ +$23.45                       │  ← Change amount on update
├─────────────────────────────────┤
│  24H High   24H Low    Volume   │
│  $45,500    $44,800    123.45K  │
├─────────────────────────────────┤
│ 24H Open: $45,100              │
└─────────────────────────────────┘
  ↑
Green (increase) or Red (decrease)
background flash every 1000ms
```

---

## 📱 Expected Performance

| Metric | Value |
|--------|-------|
| Startup time | 2-3 seconds |
| First prices appear | 1-2 seconds after launch |
| Update frequency | Every 1 second (UI) |
| Data frequency | Every 250-500ms (WebSocket) |
| Scroll FPS | 60 FPS (smooth) |
| Memory usage | 40-60 MB |
| Battery drain | 10-15% per hour of use |

---

## 🔍 Where's the Code?

### Main Files

| File | Purpose |
|------|---------|
| `App.tsx` | Entry point - sets up WebSocket |
| `src/domain/models/Ticker.ts` | Type definitions |
| `src/domain/stores/cryptoStore.ts` | Zustand state + batching |
| `src/infrastructure/websocket/WebSocketManager.ts` | WebSocket logic |
| `src/presentation/screens/HomeScreen.tsx` | Main screen |
| `src/presentation/components/TickerCard.tsx` | Price card (animated) |
| `src/presentation/components/TickerList.tsx` | List of cards (FlashList) |
| `src/utils/AppLifecycleManager.ts` | Background/foreground |

### Documentation Files

| File | Purpose |
|------|---------|
| `ARCHITECTURE.md` | Complete architecture guide |
| `BATCHING_GUIDE.md` | Detailed batching explanation |
| `TROUBLESHOOTING.md` | Common issues & fixes |
| `QUICK_START.md` | This file! |

---

## 🎓 Learn More

### Understand the Architecture
1. Read [ARCHITECTURE.md](./ARCHITECTURE.md)
2. Open `src/infrastructure/websocket/WebSocketManager.ts`
3. Open `src/domain/stores/cryptoStore.ts`
4. Follow the data flow

### Understand Batching
1. Read [BATCHING_GUIDE.md](./BATCHING_GUIDE.md)
2. Add console logs to see batching in action
3. Change `BATCH_INTERVAL_MS` to see the effect

### Customize the App
1. Change crypto pairs in `src/domain/models/Ticker.ts`
2. Change colors in component `StyleSheet` objects
3. Adjust animation durations in `TickerCard.tsx`

---

## 🐛 Troubleshooting Quick Links

### App Won't Start
→ See [TROUBLESHOOTING.md - App Crashes on Startup](./TROUBLESHOOTING.md#3-app-crashes-on-startup)

### Won't Connect to WebSocket
→ See [TROUBLESHOOTING.md - App Won't Connect](./TROUBLESHOOTING.md#1-app-wont-connect-to-websocket)

### Prices Not Updating
→ See [TROUBLESHOOTING.md - Prices Not Updating](./TROUBLESHOOTING.md#2-prices-not-updating-connection-ok)

### Stuttery / Jank
→ See [TROUBLESHOOTING.md - UI Jank](./TROUBLESHOOTING.md#4-ui-jank--frame-drops)

### Animations Not Working
→ See [TROUBLESHOOTING.md - Animations Not Working](./TROUBLESHOOTING.md#6-animations-not-working-colors-not-flashing)

---

## 💡 Pro Tips

### Enable Debug Logging
```bash
# Look for [WebSocket], [Batching], [AppLifecycle] messages
npm start
# Your logs will show in Metro terminal
```

### Profile Performance
1. Open React Native Debugger
2. Go to "Profiler" tab
3. Record for 10 seconds
4. Check that you see ~10 renders (1 per second)

### Test Network Issues
1. Enable airplane mode → app should disconnect
2. Disable airplane mode → app should reconnect
3. Verify reconnection happens within 30 seconds

### Check Memory Usage
1. Android Studio (for Android)
2. Xcode Instruments (for iOS)
3. Watch memory not grow over 100 MB

---

## 🎯 Next Steps

After getting the app running:

1. **Understand the code** - Read ARCHITECTURE.md
2. **Explore batching** - Read BATCHING_GUIDE.md  
3. **Customize pairs** - Edit CRYPTO_PAIRS in Ticker.ts
4. **Add features** - Follow the existing architecture pattern
5. **Deploy** - Build for production (iOS/Android)

---

## 📞 Support

If you encounter issues:

1. Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
2. Review console logs (look for errors)
3. Verify network connectivity
4. Check Binance WebSocket is accessible
5. Try clearing Metro cache: `npm start -- --reset-cache`

---

## 🎉 Ready to Go!

Your High-Frequency Crypto Pulse app is ready to track live prices!

**Happy trading! 📈**
