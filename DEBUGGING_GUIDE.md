# getAllLocations Debugging Guide

## Problem
Locations are being saved to SQLite (shown in native log: `✅ Saved 37.325904 -122.019727`), but `getAllLocations()` is not returning data to JavaScript.

## Solution Implemented

### 1. **NativeLocation.mm - Added Complete Logging**
The `getAllLocations` method now has:
- Call verification log: `🔍 getAllLocations called from JS`
- Count verification: `📦 Retrieved X locations from SQLite`
- Data dump for each location with lat/lng/time
- Error logging on failure: `❌ getAllLocations error`

```objectivec
🔍 getAllLocations called from JS
📦 Retrieved 42 locations from SQLite
📍 Location: lat=37.325904, lng=-122.019727, time=2025-01-15 10:30:45
```

### 2. **useNativeLocation.ts - Enhanced Debugging**
Added detailed JS-side logging to verify:
- Module existence check
- Method availability in NativeLocationModule
- Method type detection
- Locations count and data

Output will show:
```
🔍 getAllLocations - Checking NativeLocationModule: {
  moduleExists: true,
  methodExists: true,
  methodType: "function"
}
🔄 Calling native getAllLocations...
✅ Retrieved locations from native: {
  count: 42,
  locations: [...]
}
```

### 3. **HomeScreen.js - Full Data Flow Logging**
The `loadData()` function now logs:
- When called: `📍 loadData() called`
- Platform check: `📲 Platform is iOS, fetching locations...`
- Result count: `✅ Setting 42 locations to state`
- Error catch: `❌ loadData error`
- Type validation: checks if rows is an array

## How to Verify

### Check Native Logs (Xcode Console)
```
✅ Saved 37.325904 -122.019727          ← Location being saved
🔍 getAllLocations called from JS       ← Method called from JS
📦 Retrieved 5 locations from SQLite    ← Data fetched from DB
📍 Location: lat=37.325904, ...         ← Each location details
```

### Check JS Console Logs
```
📍 loadData() called
📲 Platform is iOS, fetching locations...
🔍 getAllLocations - Checking NativeLocationModule: {...}
🔄 Calling native getAllLocations...
✅ Retrieved locations from native: {count: 5, locations: [...]}
✅ Setting 5 locations to state
```

### Test in HomeScreen
1. Press **"Reload SQLite"** button
2. Check console logs flowing from native → JS
3. Verify locations display in the list: `{lat},{lng} | {time}`
4. Verify count: `Cached Locations : 5`

## Data Flow
```
Location Capture (Native CLLocationManager)
    ↓ (Continuous)
processLocation: Validates & Filters
    ↓ (Every 15+ seconds, >15m distance)
LocationDB.insertLocation (SQLite)
    ↓ (NSLog: ✅ Saved 37.325904 -122.019727)
[Button Press] "Reload SQLite"
    ↓
loadData() in HomeScreen.js
    ↓
getAllLocations() in useNativeLocation.ts
    ↓
NativeLocationModule.getAllLocations() [RCT_REMAP_METHOD]
    ↓
NativeLocation.mm: getAllLocations method
    ↓
LocationDB.shared.getAllLocations() [SQLite fetch]
    ↓
Return NSArray to JS Promise
    ↓
setLocations(rows) - Update UI State
    ↓
FlatList renders locations
```

## Common Issues & Fixes

### Issue: "getAllLocations method not available"
**Fix**: Check if TurboModule is properly initialized
- Verify `getTurboModule` is implemented in NativeLocation.mm
- Check bridge is properly initialized in AppDelegate

### Issue: Returns empty array []
**Cause**: 
1. No locations have been saved yet
2. Locations were cleared
3. Filter thresholds are too strict

**Solution**:
- Start tracking with `startTracking()`
- Move phone at least 15 meters
- Wait 15+ seconds between captures
- Check native logs show: `✅ Saved ...`

### Issue: "rows is not an array"
**Fix**: The native method might be returning null
- Check NativeLocation.mm `getAllLocations` is returning `resolve(rows)`
- Ensure LocationDB returns NSArray, not nil

## Expected Behavior

### When Tracking is Active
```
Native Console:
✅ Tracking started
✅ Saved 37.325904 -122.019727    (every 15+ sec if moved >15m)
✅ Saved 37.325920 -122.019745
✅ Saved 37.325935 -122.019760
```

### When "Reload SQLite" Pressed
```
Native Console:
🔍 getAllLocations called from JS
📦 Retrieved 3 locations from SQLite
📍 Location: lat=37.325904, lng=-122.019727, time=2025-01-15 10:30:45
📍 Location: lat=37.325920, lng=-122.019745, time=2025-01-15 10:31:00
📍 Location: lat=37.325935, lng=-122.019760, time=2025-01-15 10:31:15

JS Console:
📍 loadData() called
🔍 getAllLocations - Checking NativeLocationModule: {...}
✅ Setting 3 locations to state
```

### HomeScreen Display
```
Cached Locations : 3

[Reload SQLite]  [Clear Local DB]

37.325904,-122.019727 | 2025-01-15 10:30:45
37.325920,-122.019745 | 2025-01-15 10:31:00
37.325935,-122.019760 | 2025-01-15 10:31:15
```

## Files Modified
1. `ios/tasklens/NativeLocation.mm` - Added comprehensive native logging
2. `src/native/useNativeLocation.ts` - Added JS-side verification
3. `src/screens/home/HomeScreen.js` - Added full data flow logging

## Next Steps if Still Not Working
1. **Check Xcode Console** for the native logs
2. **Check React Native Debugger** for JS logs
3. **Verify LocationDB.getAllLocations()** returns data by:
   - Adding NSLog in LocationDB.m getAllLocations method
   - Check SQL query is correct
4. **Restart Xcode** and rebuild project
