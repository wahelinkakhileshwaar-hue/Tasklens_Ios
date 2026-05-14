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
- (void)sendLocationEvent:(NSDictionary *)payload;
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
        _lastLocation = nil;
        _lastUpdateTime = nil;

        [self.locationManager requestAlwaysAuthorization];
        
        // DUAL STRATEGY for best results:
        // [self.locationManager startMonitoringSignificantLocationChanges];
        [self.locationManager startUpdatingLocation];
        
        if ([CLLocationManager deferredLocationUpdatesAvailable]) {
            [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                    timeout:60];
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
    
    for (CLLocation *location in locations) {
        [self processLocation:location];
    }
    
    if ([CLLocationManager deferredLocationUpdatesAvailable]) {
        [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                timeout:60];
    }
}

- (void)processLocation:(CLLocation *)location {
    if (!location) return;
    
    // SMART FILTERING for battery + accuracy
    
    if (location.horizontalAccuracy > 50) {
        NSLog(@"⚠️ Poor accuracy: %.2f meters - ignored", location.horizontalAccuracy);
        return;
    }
    
    if (_lastUpdateTime) {
        NSTimeInterval timeSinceLastUpdate =
            [[NSDate date] timeIntervalSinceDate:_lastUpdateTime];
        if (timeSinceLastUpdate < 15) {
            NSLog(@"⏱️ Too soon (%.1fs) - ignored", timeSinceLastUpdate);
            return;
        }
    }
    
    if (_lastLocation) {
        CLLocationDistance distance =
            [location distanceFromLocation:_lastLocation];
        
        if (distance < 15) {
            NSLog(@"📍 Movement too small: %.2f meters - ignored", distance);
            return;
        }
        
        // if (distance > 1500) {
        //     NSLog(@"⚠️ GPS jump: %.2f meters - ignored", distance);
        //     return;
        // }

        if (distance > 1500) {
        NSLog(@"⚠️ GPS jump detected (%.2fm). Resetting baseline.", distance);

        // पुराने point को discard करो, नए को baseline बना दो
        _lastLocation = location;
        _lastUpdateTime = [NSDate date];

        return;
        }

    }
    
    if (location.speed >= 0 && location.speed < 0.3) {
        NSLog(@"🐌 Too slow: %.2f m/s - ignored", location.speed);
        return;
    }
    
    // ✅ Valid location - update state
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
        @"distance": @(0),
        @"totalDistance": @(0),
        @"speed": @(location.speed >= 0 ? location.speed : 0),
        @"timestamp": @([location.timestamp timeIntervalSince1970]),
        @"time": timeStr
    };
    
    // 🔥 SAVE TO SQLITE NATIVELY
    [[LocationDB shared] insertLocation:payload];
    
    // optional: only for UI/live map
    [self sendLocationEvent:payload];
    
    NSLog(@"✅ Location saved + sent: %.6f, %.6f",
          location.coordinate.latitude,
          location.coordinate.longitude);
}

#pragma mark - Event Sender

- (void)sendLocationEvent:(NSDictionary *)payload {
    if (_listenerCount > 0 && _bridge) {
        [_bridge.eventDispatcher sendDeviceEventWithName:@"onLocation"
                                                   body:payload];
    }
}

- (void)locationManager:(CLLocationManager *)manager
       didFailWithError:(NSError *)error {
    NSLog(@"❌ Location error: %@", error.localizedDescription);
    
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
    
    if ([CLLocationManager deferredLocationUpdatesAvailable]) {
        [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                timeout:60];
    }
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
    return std::make_shared<facebook::react::NativeLocationSpecJSI>(params);
}

#pragma mark - SQLITE BRIDGE METHODS

RCT_REMAP_METHOD(getAllLocations,
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
    NSArray *rows = [[LocationDB shared] getAllLocations];

    if (rows) {
        resolve(rows);
    } else {
        reject(@"db_error", @"Unable to fetch locations", nil);
    }
}

RCT_EXPORT_METHOD(clearLocations)
{
    [[LocationDB shared] clearLocations];
}


@end
