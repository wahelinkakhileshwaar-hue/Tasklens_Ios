#import "NativeLocation.h"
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
            
            // OPTIMIZED SETTINGS for battery efficiency
            // कम battery के लिए accuracy थोड़ी कम रखें
            self.locationManager.desiredAccuracy = kCLLocationAccuracyNearestTenMeters;
            
            // 50 meters की distance filter - छोटी movements ignore होंगी
            self.locationManager.distanceFilter = 50;
            
            // Activity type से iOS को hint मिलता है
            self.locationManager.activityType = CLActivityTypeFitness;
            
            // Background settings
            self.locationManager.allowsBackgroundLocationUpdates = YES;
            
            // IMPORTANT: Auto pause को enable करें जब user रुका हो
            // यह battery बचाएगा जब user ideal है
            self.locationManager.pausesLocationUpdatesAutomatically = YES;
            
            self.locationManager.showsBackgroundLocationIndicator = YES;
        });
    }
    return self;
}

RCT_EXPORT_METHOD(startTracking) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.locationManager requestAlwaysAuthorization];
        
        // ONLY USE: Significant location changes
        // यह सबसे battery efficient है
        // Movement detect करेगा लेकिन continuous updates नहीं देगा
        [self.locationManager startMonitoringSignificantLocationChanges];
        
        // Regular updates केवल जब user चल रहा हो
        // Auto pause होगा जब user रुकेगा
        [self.locationManager startUpdatingLocation];
        
        NSLog(@"✅ Battery-optimized tracking started");
    });
}

RCT_EXPORT_METHOD(stopTracking) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.locationManager stopMonitoringSignificantLocationChanges];
        [self.locationManager stopUpdatingLocation];
        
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
    CLLocation *location = locations.lastObject;
    if (!location) return;
    
    // AGGRESSIVE FILTERING for battery savings
    
    // 1. Accuracy filter - खराब signals ignore करें
    if (location.horizontalAccuracy > 65) {
        NSLog(@"⚠️ Poor accuracy: %.2f meters - ignored", location.horizontalAccuracy);
        return;
    }
    
    // 2. Time filter - 30 seconds से कम में updates ignore करें
    if (_lastUpdateTime) {
        NSTimeInterval timeSinceLastUpdate = [[NSDate date] timeIntervalSinceDate:_lastUpdateTime];
        if (timeSinceLastUpdate < 30) {
            NSLog(@"⏱️ Too soon (%.1fs) - ignored", timeSinceLastUpdate);
            return;
        }
    }
    
    // 3. Distance filter - पहले location से check करें
    if (_lastLocation) {
        CLLocationDistance distance = [location distanceFromLocation:_lastLocation];
        
        // 20 meters से कम movement ignore करें
        if (distance < 20) {
            NSLog(@"📍 Movement too small: %.2f meters - ignored", distance);
            return;
        }
        
        // 2000 meters से ज्यादा = GPS error
        if (distance > 2000) {
            NSLog(@"⚠️ GPS jump: %.2f meters - ignored", distance);
            return;
        }
    }
    
    // 4. Speed filter - बहुत slow movement ignore करें
    // 0.5 m/s = 1.8 km/h से कम
    if (location.speed >= 0 && location.speed < 0.5) {
        NSLog(@"🐌 Too slow: %.2f m/s - ignored", location.speed);
        return;
    }
    
    // Update last location and time
    _lastLocation = location;
    _lastUpdateTime = [NSDate date];
    
    NSDictionary *payload = @{
        @"latitude": @(location.coordinate.latitude),
        @"longitude": @(location.coordinate.longitude),
        @"accuracy": @(location.horizontalAccuracy),
        @"timestamp": @([location.timestamp timeIntervalSince1970]),
        @"speed": @(location.speed >= 0 ? location.speed : 0)
    };
    
    [self sendLocationEvent:payload];
    NSLog(@"✅ Location sent: %.6f, %.6f (speed: %.2f m/s)", 
          location.coordinate.latitude, 
          location.coordinate.longitude,
          location.speed);
}

// Helper method to send events
- (void)sendLocationEvent:(NSDictionary *)payload {
    if (_listenerCount > 0 && _bridge) {
        [_bridge.eventDispatcher sendDeviceEventWithName:@"onLocation" body:payload];
    }
}

- (void)locationManager:(CLLocationManager *)manager
       didFailWithError:(NSError *)error {
    NSLog(@"❌ Location error: %@", error.localizedDescription);
}

// iOS automatically calls this when location updates are paused
- (void)locationManagerDidPauseLocationUpdates:(CLLocationManager *)manager {
    NSLog(@"⏸️ Location updates paused by iOS (user idle)");
}

// iOS calls this when location updates resume
- (void)locationManagerDidResumeLocationUpdates:(CLLocationManager *)manager {
    NSLog(@"▶️ Location updates resumed (user moving)");
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
    return std::make_shared<facebook::react::NativeLocationSpecJSI>(params);
}

@end