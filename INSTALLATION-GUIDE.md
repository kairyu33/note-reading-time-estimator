# Installation Guide - Delightful Features

## Required Dependencies

To enable all the delightful features, you need to install the following Expo packages:

### 1. Haptic Feedback
```bash
npx expo install expo-haptics
```

**Used for**: Touch feedback on button presses, achievements, and interactions

### 2. Clipboard Support
```bash
npx expo install expo-clipboard
```

**Used for**: Copy results, paste text functionality

### 3. Async Storage
```bash
npx expo install @react-native-async-storage/async-storage
```

**Used for**: Persisting achievements, analysis count, settings

---

## Installation Steps

### Step 1: Install Dependencies

Run all the installation commands:

```bash
npx expo install expo-haptics expo-clipboard @react-native-async-storage/async-storage
```

### Step 2: Rebuild the App

After installing dependencies:

```bash
# Clear cache and restart
npx expo start --clear

# Or for fresh start
npm run ios    # For iOS simulator
npm run android  # For Android emulator
```

### Step 3: Verify Installation

The app should now have:
- ✅ Haptic feedback when tapping buttons
- ✅ Confetti celebration for high scores
- ✅ Achievement system with persistence
- ✅ Smooth animations throughout
- ✅ Loading animations with tips
- ✅ Copy/paste functionality

---

## Optional Enhancements

### Sound Effects (Future Feature)

```bash
npx expo install expo-av
```

### Gesture Handler (for swipe interactions)

```bash
npx expo install react-native-gesture-handler
```

### Reanimated (for advanced animations)

```bash
npx expo install react-native-reanimated
```

---

## Troubleshooting

### Issue: Haptics not working

**Solution**: Haptics only work on physical devices, not simulators. Test on a real device.

### Issue: AsyncStorage warnings

**Solution**: This is expected on web. The app will still work, just without persistence.

### Issue: Animations laggy

**Solution**:
1. Use physical device instead of simulator
2. Enable "Native Driver" in animations (already done)
3. Close other apps to free memory

### Issue: Module not found

**Solution**:
```bash
# Clear node modules and reinstall
rm -rf node_modules
npm install
npx expo start --clear
```

---

## Platform-Specific Notes

### iOS
- Haptic feedback works perfectly
- All animations smooth
- AsyncStorage fully supported
- Clipboard works out of the box

### Android
- Haptic feedback supported (API 21+)
- May need to enable vibration permission
- AsyncStorage works great
- Clipboard requires permission on some devices

### Web
- No haptic feedback (browser limitation)
- Animations work but may vary by browser
- AsyncStorage uses localStorage
- Clipboard requires HTTPS in production

---

## Testing Checklist

After installation:

- [ ] Run app on iOS simulator
- [ ] Run app on Android emulator
- [ ] Test analyze button (should have haptic feedback on device)
- [ ] Achieve score 90+ (confetti should appear)
- [ ] Complete first analysis (achievement toast should show)
- [ ] Close and reopen app (achievements should persist)
- [ ] Copy result to clipboard
- [ ] Paste text into input

---

## Package.json Reference

Your `package.json` should include:

```json
{
  "dependencies": {
    "expo": "~54.0.20",
    "expo-router": "^6.0.13",
    "expo-status-bar": "~3.0.8",
    "expo-haptics": "~14.0.5",
    "expo-clipboard": "~8.0.2",
    "@react-native-async-storage/async-storage": "2.1.0",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "react-native": "0.81.5",
    "react-native-safe-area-context": "^5.6.1",
    "react-native-screens": "^4.18.0",
    "react-native-web": "^0.21.0"
  }
}
```

---

## Development Workflow

### 1. Start Development Server
```bash
npm start
```

### 2. Choose Platform
- Press `i` for iOS
- Press `a` for Android
- Press `w` for Web

### 3. Enable Hot Reload
- Press `r` to reload
- Hot reload is automatic for most changes

### 4. Debug
- Press `j` to open debugger
- Use React DevTools for component inspection

---

## Production Build

When ready to deploy:

### iOS
```bash
eas build --platform ios
```

### Android
```bash
eas build --platform android
```

### Web
```bash
npx expo export --platform web
```

---

## Performance Optimization

### Already Implemented

1. **React.memo** on all major components
2. **useCallback** for event handlers
3. **useMemo** for expensive calculations
4. **Native Driver** for animations
5. **Lazy loading** where applicable

### Recommended

1. **Image optimization** (if adding images)
2. **Code splitting** for larger apps
3. **Bundle analysis** to check size

```bash
npx react-native-bundle-visualizer
```

---

## Support & Resources

### Documentation
- [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)
- [Expo Clipboard](https://docs.expo.dev/versions/latest/sdk/clipboard/)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)

### Community
- [Expo Forums](https://forums.expo.dev/)
- [React Native Discord](https://discord.gg/react-native)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/expo)

---

## Next Steps

1. ✅ Install all dependencies
2. ✅ Test on simulator/emulator
3. ✅ Test on physical device (for haptics)
4. ✅ Review `DELIGHTFUL-FEATURES.md` for feature details
5. ✅ Customize as needed
6. ✅ Deploy to production

**Happy Coding!** Remember: Delight your users, and they'll delight you with their engagement!
