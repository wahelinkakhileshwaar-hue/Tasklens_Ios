#import "NativeLocation.h"
#import <CoreLocation/CoreLocation.h>
#import <React/RCTBridge+Private.h>
#import <React/RCTEventDispatcherProtocol.h>
#import <ReactCommon/RCTTurboModule.h>

@interface NativeLocation () <CLLocationManagerDelegate>
@property (nonatomic, strong) CLLocationManager *locationManager;
@property (nonatomic, weak) RCTBridge *bridge;
@property (nonatomic, assign) int listenerCount;
@property (nonatomic, strong) NSTimer *keepAliveTimer;
@property (nonatomic, strong) CLLocation *lastLocation;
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
        
        dispatch_async(dispatch_get_main_queue(), ^{
            self.locationManager = [[CLLocationManager alloc] init];
            self.locationManager.delegate = self;
            
            // CRITICAL: Use significant location changes for battery efficiency
            // यह movement detect करेगा और ideal में भी alive रहेगा
            self.locationManager.desiredAccuracy = kCLLocationAccuracyBest;
            self.locationManager.distanceFilter = kCLDistanceFilterNone; // All movements
            self.locationManager.activityType = CLActivityTypeOtherNavigation;
            
            // Background settings - MUST for all-day tracking
            self.locationManager.allowsBackgroundLocationUpdates = YES;
            self.locationManager.pausesLocationUpdatesAutomatically = NO;
            self.locationManager.showsBackgroundLocationIndicator = YES;
        });
    }
    return self;
}

RCT_EXPORT_METHOD(startTracking) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.locationManager requestAlwaysAuthorization];
        
        // PRIMARY METHOD: Significant location changes
        // यह iOS को बताता है कि हमें हर significant movement चाहिए
        // Battery efficient और iOS इसे suspend नहीं करता
        [self.locationManager startMonitoringSignificantLocationChanges];
        
        // SECONDARY METHOD: Regular updates for accuracy
        // जब user चल रहा है तो accurate tracking
        [self.locationManager startUpdatingLocation];
        
        // FALLBACK: Keep-alive timer (every 5 minutes)
        // यह ensure करता है कि tracking alive रहे
        [self startKeepAliveTimer];
        
        NSLog(@"✅ Tracking started - Will not suspend during idle");
    });
}

RCT_EXPORT_METHOD(stopTracking) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.locationManager stopMonitoringSignificantLocationChanges];
        [self.locationManager stopUpdatingLocation];
        [self stopKeepAliveTimer];
        
        NSLog(@"⛔ Tracking stopped");
    });
}

// Keep-alive timer to prevent iOS suspension
- (void)startKeepAliveTimer {
    [self stopKeepAliveTimer]; // Clear existing
    
    // हर 5 मिनट में location request करो
    // यह iOS को बताता है कि app अभी भी active है
    _keepAliveTimer = [NSTimer scheduledTimerWithTimeInterval:300.0 // 5 minutes
                                                       target:self
                                                     selector:@selector(requestLocationUpdate)
                                                     userInfo:nil
                                                      repeats:YES];
    
    // Timer को background में भी चलने दो
    [[NSRunLoop mainRunLoop] addTimer:_keepAliveTimer forMode:NSRunLoopCommonModes];
}

- (void)stopKeepAliveTimer {
    if (_keepAliveTimer) {
        [_keepAliveTimer invalidate];
        _keepAliveTimer = nil;
    }
}

- (void)requestLocationUpdate {
    // Single location request - very battery efficient
    [self.locationManager requestLocation];
    NSLog(@"⏰ Keep-alive location requested");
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
    
    // Filter: Only send if accuracy is acceptable
    if (location.horizontalAccuracy > 100) {
        NSLog(@"⚠️ Poor accuracy: %.2f meters", location.horizontalAccuracy);
        return;
    }
    
    // Filter: Check if location actually changed
    if (_lastLocation) {
        CLLocationDistance distance = [location distanceFromLocation:_lastLocation];
        
        // Ignore if movement is less than 10 meters (jitter filter)
        if (distance < 10) {
            NSLog(@"📍 Ignoring - too small movement: %.2f meters", distance);
            return;
        }
        
        // Ignore if movement is more than 1000 meters (GPS jump filter)
        if (distance > 1000) {
            NSLog(@"⚠️ Ignoring - GPS jump: %.2f meters", distance);
            return;
        }
    }
    
    _lastLocation = location;
    
    NSDictionary *payload = @{
        @"latitude": @(location.coordinate.latitude),
        @"longitude": @(location.coordinate.longitude),
        @"accuracy": @(location.horizontalAccuracy),
        @"timestamp": @([location.timestamp timeIntervalSince1970]),
        @"speed": @(location.speed >= 0 ? location.speed : 0)
    };
    
    [self sendLocationEvent:payload];
    NSLog(@"✅ Location sent: %.6f, %.6f (accuracy: %.2fm)", 
          location.coordinate.latitude, 
          location.coordinate.longitude,
          location.horizontalAccuracy);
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

// Cleanup on dealloc
- (void)dealloc {
    [self stopKeepAliveTimer];
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
    return std::make_shared<facebook::react::NativeLocationSpecJSI>(params);
}

@end