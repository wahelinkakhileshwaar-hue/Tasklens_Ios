#import <Foundation/Foundation.h>
#import <ReactCommon/RCTTurboModule.h>

NS_ASSUME_NONNULL_BEGIN

@protocol NativeLocationSpec <RCTTurboModule>

- (void)startTracking;
- (void)stopTracking;

// SQLite pull model
- (void)getPendingLocations:(RCTPromiseResolveBlock)resolve
                   rejecter:(RCTPromiseRejectBlock)reject;

- (void)markLocationsSynced:(NSArray<NSNumber *> *)ids;

- (void)clearAll;

@end

NS_ASSUME_NONNULL_END
