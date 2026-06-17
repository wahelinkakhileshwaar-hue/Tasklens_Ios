#import "LocationDB.h"
#import <sqlite3.h>

@interface LocationDB () {
    sqlite3 *_db;
    dispatch_queue_t _dbQueue;
}
@end

@implementation LocationDB

#pragma mark - Singleton

+ (instancetype)shared {
    static LocationDB *instance;
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        instance = [[LocationDB alloc] init];
        [instance setupDB];
    });
    return instance;
}

#pragma mark - Init / Setup

- (instancetype)init {
    if (self = [super init]) {
        _dbQueue =
            dispatch_queue_create(
                "com.yourapp.locationdb",
                DISPATCH_QUEUE_SERIAL
            );
    }
    return self;
}

- (NSString *)dbPath {

    NSString *docs =
        NSSearchPathForDirectoriesInDomains(
            NSDocumentDirectory,
            NSUserDomainMask,
            YES
        ).firstObject;

    return [docs stringByAppendingPathComponent:@"gps.db"];
}

- (void)setupDB {

    dispatch_sync(_dbQueue, ^{

        if (sqlite3_open(self.dbPath.UTF8String, &_db) != SQLITE_OK) {
            NSLog(@"❌ Failed to open gps.db");
            return;
        }

        // Ensure older DBs get a distance column when migrating
        char *alterErr = NULL;
        const char *alterSql = "ALTER TABLE locations ADD COLUMN distance REAL DEFAULT 0;";
        sqlite3_exec(_db, alterSql, NULL, NULL, &alterErr);
        if (alterErr) {
            // ignore if column already exists or alter fails
            sqlite3_free(alterErr);
        }

        const char *sql =
        "CREATE TABLE IF NOT EXISTS locations ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT,"
        "lat REAL,"
        "lng REAL,"
        "accuracy REAL,"
        "speed REAL,"
        "distance REAL DEFAULT 0,"
        "timestamp REAL,"
        "time TEXT,"
        "synced INTEGER DEFAULT 0"
        ");"
        "CREATE INDEX IF NOT EXISTS idx_locations_synced "
        "ON locations(synced);";

        char *errMsg;

        if (sqlite3_exec(_db, sql, NULL, NULL, &errMsg) != SQLITE_OK) {
            NSLog(@"❌ Table create error: %s", errMsg);
            sqlite3_free(errMsg);
        } else {
            NSLog(@"✅ locations table ready");
        }
    });
}

#pragma mark - Insert

- (void)insertLocation:(NSDictionary *)data {

    dispatch_async(_dbQueue, ^{

        const char *sql =
        "INSERT INTO locations "
        "(lat,lng,accuracy,speed,distance,timestamp,time,synced)"
        "VALUES (?,?,?,?,?,?,?,0)";

        sqlite3_stmt *stmt;

        if (sqlite3_prepare_v2(_db, sql, -1, &stmt, NULL) != SQLITE_OK) {
            NSLog(@"❌ Prepare insert failed");
            return;
        }

        sqlite3_bind_double(stmt, 1, [data[@"lat"] doubleValue]);
        sqlite3_bind_double(stmt, 2, [data[@"lng"] doubleValue]);
        sqlite3_bind_double(stmt, 3, [data[@"accuracy"] doubleValue]);
        sqlite3_bind_double(stmt, 4, [data[@"speed"] doubleValue]);
        sqlite3_bind_double(stmt, 5, [data[@"distance"] doubleValue]);
        sqlite3_bind_double(stmt, 6, [data[@"timestamp"] doubleValue]);

        NSString *timeStr = data[@"time"] ?: @"";

        sqlite3_bind_text(
            stmt,
            7,
            timeStr.UTF8String,
            -1,
            SQLITE_TRANSIENT
        );

        if (sqlite3_step(stmt) != SQLITE_DONE) {
            NSLog(@"❌ Insert failed: %s", sqlite3_errmsg(_db));
        }

        sqlite3_finalize(stmt);
    });
}

#pragma mark - Fetch Pending

- (NSArray *)getPendingLocations {

    __block NSMutableArray *rows = [NSMutableArray array];

    dispatch_sync(_dbQueue, ^{

        const char *sql =
        "SELECT id, lat, lng, accuracy, speed, distance, timestamp, time "
        "FROM locations "
        "WHERE synced=0 "
        "ORDER BY id ASC";

        sqlite3_stmt *stmt;

        if (sqlite3_prepare_v2(_db, sql, -1, &stmt, NULL) != SQLITE_OK) {
            NSLog(@"❌ Prepare select failed");
            return;
        }

        while (sqlite3_step(stmt) == SQLITE_ROW) {

            const unsigned char *timeText =
                sqlite3_column_text(stmt, 7);
            
            NSString *timeStr = timeText
                ? [NSString stringWithUTF8String:(const char *)timeText]
                : @"";
            
            NSLog(@"📍 DB row: id=%d, distance=%.2fm, time=%@",
                  sqlite3_column_int(stmt, 0),
                  sqlite3_column_double(stmt, 5),
                  timeStr);

            NSDictionary *row = @{
                @"id": @(sqlite3_column_int(stmt, 0)),
                @"lat": @(sqlite3_column_double(stmt, 1)),
                @"lng": @(sqlite3_column_double(stmt, 2)),
                @"accuracy": @(sqlite3_column_double(stmt, 3)),
                @"speed": @(sqlite3_column_double(stmt, 4)),
                @"distance": @(sqlite3_column_double(stmt, 5)),
                @"timestamp": @(sqlite3_column_double(stmt, 6)),
                @"time": timeStr
            };

            [rows addObject:row];
        }

        sqlite3_finalize(stmt);
    });

    return rows;
}

#pragma mark - Mark Synced

- (void)markLocationsSynced:(NSArray<NSNumber *> *)ids {

    if (!ids.count) return;

    dispatch_async(_dbQueue, ^{

        NSMutableString *sql =
            [NSMutableString stringWithString:
             @"DELETE FROM locations WHERE id IN ("];

        for (int i = 0; i < ids.count; i++) {
            [sql appendString:@"?"];
            if (i < ids.count - 1) [sql appendString:@","];
        }

        [sql appendString:@")"];

        sqlite3_stmt *stmt;

        if (sqlite3_prepare_v2(_db, sql.UTF8String, -1, &stmt, NULL)
            != SQLITE_OK) {
            NSLog(@"❌ Prepare mark synced failed");
            return;
        }

        for (int i = 0; i < ids.count; i++) {
            sqlite3_bind_int(stmt, i + 1, ids[i].intValue);
        }

        if (sqlite3_step(stmt) != SQLITE_DONE) {
            NSLog(@"❌ Mark synced failed");
        }

        sqlite3_finalize(stmt);
    });
}

#pragma mark - Cleanup

- (void)clearAll {

    dispatch_async(_dbQueue, ^{
        sqlite3_exec(_db, "DELETE FROM locations", NULL, NULL, NULL);
        NSLog(@"🗑️ locations table wiped");
    });
}

@end
