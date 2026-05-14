#import <Foundation/Foundation.h>
#import <React/RCTBridgeModule.h>

NS_ASSUME_NONNULL_BEGIN

@protocol NativeLocationSpec <NSObject>

- (void)startTracking;
- (void)stopTracking;
- (void)addListener:(NSString *)eventName;
- (void)removeListeners:(double)count;

// 🔥 NEW — SQLite access
- (void)getAllLocations:(RCTPromiseResolveBlock)resolve
               rejecter:(RCTPromiseRejectBlock)reject;

- (void)clearLocations;

@end

@interface NativeLocation : NSObject <NativeLocationSpec, RCTBridgeModule>
@end

NS_ASSUME_NONNULL_END
