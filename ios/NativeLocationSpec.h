#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@protocol NativeLocationSpec <NSObject>

- (void)startTracking;
- (void)stopTracking;
- (void)addListener:(NSString *)eventName;
- (void)removeListeners:(double)count;

@end

NS_ASSUME_NONNULL_END