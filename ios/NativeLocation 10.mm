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

#pragma mark - Init

- (instancetype)init {
    if (self = [super init]) {

        _listenerCount = 0;
        _lastLocation = nil;
        _lastUpdateTime = nil;

        dispatch_async(dispatch_get_main_queue(), ^{

            self.locationManager = [[CLLocationManager alloc] init];
            self.locationManager.delegate = self;

            self.locationManager.desiredAccuracy = kCLLocationAccuracyBest;
            self.locationManager.distanceFilter = 30;

            self.locationManager.activityType = CLActivityTypeFitness;

            self.locationManager.allowsBackgroundLocationUpdates = YES;
            self.locationManager.pausesLocationUpdatesAutomatically = NO;
            self.locationManager.showsBackgroundLocationIndicator = YES;
        });
    }
    return self;
}

#pragma mark - JS API

RCT_EXPORT_METHOD(startTracking)
{
    dispatch_async(dispatch_get_main_queue(), ^{

        self->_lastLocation = nil;
        self->_lastUpdateTime = nil;

        [self.locationManager requestAlwaysAuthorization];
        [self.locationManager startUpdatingLocation];

        if ([CLLocationManager deferredLocationUpdatesAvailable]) {

            [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                    timeout:60];

            NSLog(@"✅ Deferred updates enabled");
        }

        NSLog(@"✅ Tracking started");
    });
}

RCT_EXPORT_METHOD(stopTracking)
{
    dispatch_async(dispatch_get_main_queue(), ^{

        [self.locationManager stopUpdatingLocation];
        [self.locationManager disallowDeferredLocationUpdates];

        NSLog(@"⛔ Tracking stopped");
    });
}

RCT_EXPORT_METHOD(addListener:(NSString *)eventName)
{
    self->_listenerCount++;
}

RCT_EXPORT_METHOD(removeListeners:(double)count)
{
    self->_listenerCount =
        MAX(self->_listenerCount - (int)count, 0);
}

#pragma mark - CLLocation callbacks

- (void)locationManager:(CLLocationManager *)manager
     didUpdateLocations:(NSArray<CLLocation *> *)locations
{
    for (CLLocation *location in locations) {
        [self processLocation:location];
    }

    if ([CLLocationManager deferredLocationUpdatesAvailable]) {
        [self.locationManager allowDeferredLocationUpdatesUntilTraveled:100
                                                                timeout:60];
    }
}

#pragma mark - Location filtering

- (void)processLocation:(CLLocation *)location
{
    if (!location) return;

    if (location.horizontalAccuracy > 50) {
        NSLog(@"⚠️ Poor accuracy %.1fm — ignored",
              location.horizontalAccuracy);
        return;
    }

    if (_lastUpdateTime) {

        NSTimeInterval diff =
            [[NSDate date] timeIntervalSinceDate:_lastUpdateTime];

        if (diff < 15) {
            NSLog(@"⏱️ Too soon (%.1fs) — ignored", diff);
            return;
        }
    }

    if (_lastLocation) {

        CLLocationDistance dist =
            [location distanceFromLocation:_lastLocation];

        if (dist < 15) {
            NSLog(@"📍 Too small %.1fm — ignored", dist);
            return;
        }

        if (dist > 1500) {

            NSLog(@"⚠️ GPS jump %.1fm — reset baseline", dist);

            _lastLocation = location;
            _lastUpdateTime = [NSDate date];
            return;
        }
    }

    if (location.speed >= 0 && location.speed < 0.3) {

        NSLog(@"🐌 Too slow %.2fm/s — ignored", location.speed);
        return;
    }

    _lastLocation = location;
    _lastUpdateTime = [NSDate date];

    NSDateFormatter *fmt = [[NSDateFormatter alloc] init];
    fmt.dateFormat = @"yyyy-MM-dd HH:mm:ss";

    NSString *timeStr =
        [fmt stringFromDate:location.timestamp];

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

    // 🔥 Save to native SQLite
    [[LocationDB shared] insertLocation:payload];

    // Event for JS UI
    [self sendLocationEvent:payload];

    NSLog(@"✅ Saved %.6f %.6f",
          location.coordinate.latitude,
          location.coordinate.longitude);
}

#pragma mark - Event Sender

- (void)sendLocationEvent:(NSDictionary *)payload
{
    if (_listenerCount > 0 && _bridge) {

        [_bridge.eventDispatcher
            sendDeviceEventWithName:@"onLocation"
                               body:payload];
    }
}

#pragma mark - SQLite Turbo Methods

RCT_REMAP_METHOD(getAllLocations,
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
    @try {

        NSArray *rows =
            [[LocationDB shared] getAllLocations];

        resolve(rows);

    } @catch (NSException *ex) {

        reject(@"db_error",
               ex.reason,
               nil);
    }
}

RCT_EXPORT_METHOD(clearLocations)
{
    [[LocationDB shared] clearLocations];
}

#pragma mark - TurboModule hook

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
    return std::make_shared<
        facebook::react::NativeLocationSpecJSI>(params);
}

@end
