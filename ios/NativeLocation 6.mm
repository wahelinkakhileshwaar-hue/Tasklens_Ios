#import "NativeLocation.h"
#import "LocationDB.h"
#import <CoreLocation/CoreLocation.h>
#import <React/RCTBridge+Private.h>
#import <React/RCTEventDispatcherProtocol.h>
#import <ReactCommon/RCTTurboModule.h>

@interface NativeLocation () <CLLocationManagerDelegate>
@property (nonatomic, strong) CLLocationManager *locationManager;
@property (nonatomic, weak) RCTBridge *bridge;
@property (nonatomic, assign) int listenerCount;
@property (nonatomic, strong) CLLocation *lastLocation;
@property (nonatomic, strong) NSDate *lastUpdateTime;
@end

@implementation NativeLocation

RCT_EXPORT_MODULE()

@synthesize bridge = _bridge;
@synthesize methodQueue = _methodQueue;

+ (BOOL)requiresMainQueueSetup {
    return YES;
}

- (instancetype)init {
    if (self = [super init]) {
        _listenerCount = 0;
        _lastLocation = nil;
        _lastUpdateTime = nil;
        
        dispatch_async(dispatch_get_main_queue(), ^{
            self.locationManager = [[CLLocationManager alloc] init];
            self.locationManager.delegate = self;
            
            // BALANCED SETTINGS - Battery efficient but responsive
            self.locationManager.desiredAccuracy = kCLLocationAccuracyBest;
            
            // 30 meters distance filter - good balance
            self.locationManager.distanceFilter = 30;
            
            // Fitness activity type - best for walking/running
            self.locationManager.activityType = CLActivityTypeFitness;
            
            // Background settings
            self.locationManager.allowsBackgroundLocationUpdates = YES;
            
            // CRITICAL: Keep this NO for reliable tracking
            // Auto pause की वजह से resume issue हो रहा था
            self.locationManager.pausesLocationUpdatesAutomatically = NO;
            
            self.locationManager.showsBackgroundLocationIndicator = YES;
        });
    }
    return self;
}

RCT_EXPORT_METHOD(startTracking) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.locationManager requestAlwaysAuthorization];
        
        // DUAL STRATEGY for best results:
        
        // 1. Significant location changes - battery efficient, never stops
        //    यह 500m+ changes के लिए है, कम battery use करता है
        [self.locationManager startMonitoringSignificantLocationChanges];
        
        // 2. Regular updates with deferred mode - accurate tracking
        //    यह छोटी movements (30m+) के लिए है
        [self.locationManager startUpdatingLocation];
        
        // Enable deferred updates - battery saver
        // यह updates को batch करता है और एक साथ deliver करता है
        if ([CLLocationManager deferredLocationUpdatesAvailable]) {
            [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100  // 100m travel करने पर
                                                                    timeout:60]; // या 60 seconds बाद
            NSLog(@"✅ Deferred updates enabled");
        }
        
        NSLog(@"✅ Dual-mode tracking started (never pauses)");
    });
}

RCT_EXPORT_METHOD(stopTracking) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.locationManager stopMonitoringSignificantLocationChanges];
        [self.locationManager stopUpdatingLocation];
        [self.locationManager disallowDeferredLocationUpdates];
        
        NSLog(@"⛔ Tracking stopped");
    });
}

RCT_EXPORT_METHOD(addListener:(NSString *)eventName) {
    _listenerCount++;
}

RCT_EXPORT_METHOD(removeListeners:(double)count) {
    _listenerCount = MAX(_listenerCount - (int)count, 0);
}

// Location updates callback
- (void)locationManager:(CLLocationManager *)manager
     didUpdateLocations:(NSArray<CLLocation *> *)locations {
    
    // Process all locations (deferred mode may send multiple at once)
    for (CLLocation *location in locations) {
        [self processLocation:location];
    }
    
    // Re-enable deferred updates after processing
    if ([CLLocationManager deferredLocationUpdatesAvailable]) {
        [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                timeout:60];
    }
}

- (void)processLocation:(CLLocation *)location {
    if (!location) return;
    
    // SMART FILTERING for battery + accuracy
    
    // 1. Accuracy filter - medium threshold
    if (location.horizontalAccuracy > 50) {
        NSLog(@"⚠️ Poor accuracy: %.2f meters - ignored", location.horizontalAccuracy);
        return;
    }
    
    // 2. Time-based filter - avoid too frequent updates
    if (_lastUpdateTime) {
        NSTimeInterval timeSinceLastUpdate = [[NSDate date] timeIntervalSinceDate:_lastUpdateTime];
        if (timeSinceLastUpdate < 15) {  // 15 seconds minimum gap
            NSLog(@"⏱️ Too soon (%.1fs) - ignored", timeSinceLastUpdate);
            return;
        }
    }
    
    // 3. Distance filter
    if (_lastLocation) {
        CLLocationDistance distance = [location distanceFromLocation:_lastLocation];
        
        // Minimum 15 meters movement
        if (distance < 15) {
            NSLog(@"📍 Movement too small: %.2f meters - ignored", distance);
            return;
        }
        
        // Maximum 1500 meters (GPS error detection)
        if (distance > 1500) {
            NSLog(@"⚠️ GPS jump: %.2f meters - ignored", distance);
            return;
        }
    }
    
    // 4. Speed filter - ignore very slow movements (stationary jitter)
    if (location.speed >= 0 && location.speed < 0.3) {  // 0.3 m/s = 1 km/h
        NSLog(@"🐌 Too slow: %.2f m/s - ignored", location.speed);
        return;
    }
    
    
    
//     // Valid location - update state
//     _lastLocation = location;
//     _lastUpdateTime = [NSDate date];
    
//     NSDictionary *payload = @{
//         @"latitude": @(location.coordinate.latitude),
//         @"longitude": @(location.coordinate.longitude),
//         @"accuracy": @(location.horizontalAccuracy),
//         @"timestamp": @([location.timestamp timeIntervalSince1970]),
//         @"speed": @(location.speed >= 0 ? location.speed : 0)
//     };
    
//     [self sendLocationEvent:payload];
//     NSLog(@"✅ Location sent: %.6f, %.6f (speed: %.2f m/s, acc: %.1fm)", 
//           location.coordinate.latitude, 
//           location.coordinate.longitude,
//           location.speed,
//           location.horizontalAccuracy);
// }


// Valid location - update state
_lastLocation = location;
_lastUpdateTime = [NSDate date];

// Format time string
NSDateFormatter *formatter = [[NSDateFormatter alloc] init];
formatter.dateFormat = @"yyyy-MM-dd HH:mm:ss";
NSString *timeStr = [formatter stringFromDate:location.timestamp];

// Payload matching JS DB schema
NSDictionary *payload = @{
    @"lat": @(location.coordinate.latitude),
    @"lng": @(location.coordinate.longitude),
    @"accuracy": @(location.horizontalAccuracy),
    @"distance": @(0),          // you can move calc native later
    @"totalDistance": @(0),
    @"speed": @(location.speed >= 0 ? location.speed : 0),
    @"timestamp": @([location.timestamp timeIntervalSince1970]),
    @"time": timeStr
};

// 🔥🔥 SAVE TO SQLITE NATIVELY
[[LocationDB shared] insertLocation:payload];

// optional: only for UI/live map
[self sendLocationEvent:payload];

NSLog(@"✅ Location saved + sent: %.6f, %.6f",
      location.coordinate.latitude,
      location.coordinate.longitude);




// Helper method to send events
- (void)sendLocationEvent:(NSDictionary *)payload {
    if (_listenerCount > 0 && _bridge) {
        [_bridge.eventDispatcher sendDeviceEventWithName:@"onLocation" body:payload];
    }
}

- (void)locationManager:(CLLocationManager *)manager
       didFailWithError:(NSError *)error {
    NSLog(@"❌ Location error: %@", error.localizedDescription);
    
    // Re-enable deferred updates on error
    if ([CLLocationManager deferredLocationUpdatesAvailable]) {
        [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                timeout:60];
    }
}

// Deferred updates finished callback
- (void)locationManager:(CLLocationManager *)manager
didFinishDeferredUpdatesWithError:(NSError *)error {
    if (error) {
        NSLog(@"⚠️ Deferred updates error: %@", error.localizedDescription);
    } else {
        NSLog(@"✅ Deferred updates batch delivered");
    }
    
    // Re-enable deferred updates
    if ([CLLocationManager deferredLocationUpdatesAvailable]) {
        [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                timeout:60];
    }
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
    return std::make_shared<facebook::react::NativeLocationSpecJSI>(params);
}

@end