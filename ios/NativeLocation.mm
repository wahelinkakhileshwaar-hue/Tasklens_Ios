#import "NativeLocation.h"
#import "LocationDB.h"

#import <CoreLocation/CoreLocation.h>
#import <ReactCommon/RCTTurboModule.h>

@interface NativeLocation () <CLLocationManagerDelegate>

@property (nonatomic, strong) CLLocationManager *locationManager;

@property (nonatomic, strong) CLLocation *lastLocation;
@property (nonatomic, strong) NSDate *lastUpdateTime;

@end

@implementation NativeLocation

RCT_EXPORT_MODULE()

+ (BOOL)requiresMainQueueSetup {
    return YES;
}

#pragma mark - Init

- (instancetype)init {
    if (self = [super init]) {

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

    // NSDictionary *payload = @{
    //     @"lat": @(location.coordinate.latitude),
    //     @"lng": @(location.coordinate.longitude),
    //     @"accuracy": @(location.horizontalAccuracy),
    //     @"speed": @(location.speed >= 0 ? location.speed : 0),
    //     @"timestamp": @([location.timestamp timeIntervalSince1970]),
    //     @"time": timeStr
    // };


    CLLocationDistance delta = 0;

    if (_lastLocation) {
        delta = [location distanceFromLocation:_lastLocation];
    }

    // update baseline after calc
    _lastLocation = location;
    _lastUpdateTime = [NSDate date];

    NSDictionary *payload = @{
        @"lat": @(location.coordinate.latitude),
        @"lng": @(location.coordinate.longitude),
        @"accuracy": @(location.horizontalAccuracy),
        @"speed": @(location.speed >= 0 ? location.speed : 0),
        @"timestamp": @([location.timestamp timeIntervalSince1970]),
        @"time": timeStr,
        @"distance": @(delta)
    };



    // 🔥 Persist to SQLite (native buffer)
    [[LocationDB shared] insertLocation:payload];

    NSLog(@"✅ Saved %.6f %.6f",
          location.coordinate.latitude,
          location.coordinate.longitude);
}

#pragma mark - SQLite Turbo Methods

RCT_REMAP_METHOD(getPendingLocations,
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
    NSLog(@"🔍 getPendingLocations called from JS");

    dispatch_async(dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^{
        @try {

            NSArray *rows =
                [[LocationDB shared] getPendingLocations];

            NSLog(@"📦 Retrieved %lu locations from SQLite",
                  (unsigned long)rows.count);

            resolve(rows);

        } @catch (NSException *ex) {

            NSLog(@"❌ getPendingLocations error: %@", ex.reason);

            reject(@"db_error",
                   ex.reason,
                   nil);
        }
    });
}

RCT_EXPORT_METHOD(markLocationsSynced:(NSArray<NSNumber *> *)ids)
{
    NSLog(@"✅ markLocationsSynced called from JS: %lu",
          (unsigned long)ids.count);

    [[LocationDB shared] markLocationsSynced:ids];
}

RCT_EXPORT_METHOD(clearAll)
{
    NSLog(@"🗑️ clearAll called from JS");

    [[LocationDB shared] clearAll];
}

@end
