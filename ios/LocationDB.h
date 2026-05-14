#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface LocationDB : NSObject

+ (instancetype)shared;

// Insert GPS row
- (void)insertLocation:(NSDictionary *)data;

// Fetch unsynced rows
- (NSArray *)getPendingLocations;

// Mark uploaded rows
- (void)markLocationsSynced:(NSArray<NSNumber *> *)ids;

// Hard cleanup (optional)
- (void)clearAll;

@end

NS_ASSUME_NONNULL_END
