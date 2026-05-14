import React from 'react';
import {View, Dimensions, StyleSheet, ScrollView} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import {styles} from './SkeletonStyles';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';

const {width} = Dimensions.get('window');

const HomeSkeletonLoading = () => {
  return (
    <SkeletonPlaceholder backgroundColor="#ffffff" highlightColor="#f6f6f6">
      <View style={{marginTop: hp(3), marginHorizontal: hp(1.5)}}>
        <View style={styles.headerRow}>
          <View style={styles.profileText}>
            <View style={styles.name} />
            <View style={styles.role} />
          </View>
          <View style={styles.bellIcon} />
        </View>

        <View style={[styles.headerRow, {marginBottom: 5}]}>
          <View style={styles.profileText}>
            <View style={{width: 130, height: 20, borderRadius: 5}} />
          </View>
          <View style={{width: 130, height: 20, borderRadius: 5}} />
        </View>
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: hp(2),
          }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 16,
              gap: hp(2),
            }}>
            {[...Array(3)].map((_, index) => (
              <View
                key={index}
                style={{
                  width: wp(28),
                  height: hp(5),
                  borderRadius: 8,
                }}
              />
            ))}
          </View>
          <View style={styles.timer} />
          <View style={styles.buttonRow}>
            <View style={styles.button} />
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 12,
            marginTop: hp(1.5),
          }}>
          {[...Array(1)].map((_, index) => (
            <View
              key={index}
              style={{
                width: '100%',
                height: hp(15),
                borderRadius: 8,
              }}
            />
          ))}
        </View>

        {/* <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 16,
              gap:hp(2),
              marginTop:hp(1.5)
            }}>
            {[...Array(3)].map((_, index) => (
              <View
                key={index}
                style={{
                  width: wp(24),
                  height: hp(6),
                  borderRadius: 8,
                }}
              />
            ))}
          </View> */}

        {/* <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 16,
              gap:hp(2)
            }}>
            {[...Array(3)].map((_, index) => (
              <View
                key={index}
                style={{
                  width: wp(24),
                  height: hp(6),
                  borderRadius: 8,
                }}
              />
            ))}
          </View> */}

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 12,
            marginTop: hp(1.5),
          }}>
          {[...Array(2)].map((_, index) => (
            <View
              key={index}
              style={{
                width: hp(17),
                height: hp(12),
                borderRadius: 8,
              }}
            />
          ))}
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 16,
            gap: hp(2),
            marginTop: hp(1.5),
          }}>
          {[...Array(3)].map((_, index) => (
            <View
              key={index}
              style={{
                width: wp(24),
                height: hp(6),
                borderRadius: 8,
              }}
            />
          ))}
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            marginBottom: 16,
            gap: hp(2),
            marginTop: hp(1.5),
          }}>
          {[...Array(2)].map((_, index) => (
            <View
              key={index}
              style={{
                width: wp(24),
                height: hp(6),
                borderRadius: 8,
              }}
            />
          ))}
        </View>
      </View>
    </SkeletonPlaceholder>
  );
};
export default HomeSkeletonLoading;

export const TaskSkeleton = () => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Filter Tabs Skeleton */}
      <SkeletonPlaceholder
        borderRadius={2}
        backgroundColor="white"
        highlightColor="#D4D4D4">
        {/* <View style={styles.filterRow}>
          <View style={styles.tab} />
          <View style={styles.tab} />
          <View style={styles.tab} />
        </View> */}

        {/* Task Card Skeletons */}
        {[1, 2, 3, 4, 5].map((_, index) => (
          <View style={styles.card} key={index}>
            <View style={styles.title} />
            <View style={styles.subText} />
            <View style={styles.row}>
              <View style={styles.labelSmall} />
              <View style={styles.labelSmall} />
              <View style={styles.labelSmall} />
            </View>
            <View style={styles.statusRow}>
              <View style={styles.statusTag} />
              <View style={styles.labelSmall} />
              <View style={styles.labelSmall} />
            </View>
          </View>
        ))}
      </SkeletonPlaceholder>
    </ScrollView>
  );
};

export const CRMScreenLeadsSkeletonLoading = () => {
  return (
    <ScrollView>
      <SkeletonPlaceholder>
        <View
          style={{
            // width: 80,
            padding: 10,
            paddingHorizontal:15,
            borderRadius: 8,
            backgroundColor: '#fff',
          }}></View>
      </SkeletonPlaceholder>
    </ScrollView>
  );
};


export const CRMScreenSkeletonLoading = () => {
  return (
    <ScrollView>
      <SkeletonPlaceholder>
        <View
          style={{
            width: 55,
            padding: 10,
            borderRadius: 8,
            backgroundColor: '#fff',
          }}></View>
      </SkeletonPlaceholder>
    </ScrollView>
  );
};

export const DashboardSkeletonLoading = () => {
  return (
    <ScrollView
      contentContainerStyle={{padding: 16, marginTop: hp(2), flex: 1}}>
      <SkeletonPlaceholder backgroundColor="#ffffff" highlightColor="#f6f6f6">
        <View>
          <View style={styles.headerRow}>
            <View style={styles.profileText}>
              <View style={styles.name} />
              <View style={styles.role} />
            </View>
            <View style={styles.bellIcon} />
          </View>

          {/* 1st: Single card - hp(2) height */}
          <View
            style={{
              width: '100%',
              height: hp(4.5),
              borderRadius: 8,
              marginBottom: 16,
            }}
          />

          {/* 2nd: Row of 3 small cards */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
            {[...Array(3)].map((_, index) => (
              <View
                key={index}
                style={{
                  width: wp(28),
                  height: hp(4),
                  borderRadius: 8,
                }}
              />
            ))}
          </View>

          {/* 3rd: Single card - hp(2) height */}
          <View
            style={{
              width: '100%',
              height: hp(10),
              borderRadius: 8,
              marginBottom: 16,
            }}
          />

          <View
            style={{
              width: '100%',
              height: hp(10),
              borderRadius: 8,
              marginBottom: 16,
            }}
          />

          {/* 4th: 4 cards in 2 rows (2 per row) */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}>
            {[...Array(2)].map((_, index) => (
              <View
                key={index}
                style={{
                  width: hp(17),
                  height: hp(15),
                  borderRadius: 8,
                }}
              />
            ))}
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
            {[...Array(2)].map((_, index) => (
              <View
                key={index}
                style={{
                  width: hp(17),
                  height: hp(15),
                  borderRadius: 8,
                }}
              />
            ))}
          </View>

          {/* 5th: Final single card - hp(4) height */}
          <View
            style={{
              width: '100%',
              height: hp(10),
              borderRadius: 8,
              marginBottom: 16,
            }}
          />
        </View>
      </SkeletonPlaceholder>
    </ScrollView>
  );
};

export const CountSkeletion = () => {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        // paddingHorizontal: 5,
        paddingBottom:20,
        gap:hp(1)
      }}>
      {[1, 2, 3].map((_, index) => (
        <View
          key={index}
          style={{
            width: '30%',
            height: 30,
            borderRadius: 50,
            backgroundColor: '#f9f9f9',
         
          }}
        />
      ))}
    </View>
  );
};

export const CountTaskSkeletion = () => {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        // paddingHorizontal: 5,
        // paddingBottom:20,
        gap:hp(1)
      }}>
      {[1, 2, 3].map((_, index) => (
        <View
          key={index}
          style={{
            width: '31%',
            height: 50,
            borderRadius: 10,
            backgroundColor: '#f9f9f9',
         
          }}
        />
      ))}
    </View>
  );
};

export const CompanyChat = () => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <SkeletonPlaceholder
        borderRadius={10}
        backgroundColor="#fff"
        highlightColor="#F5F5F5"
      >
        {[...Array(10)].map((_, index) => (
          <View
            key={index}
            style={{
              width: width - 24,
              height: 70,
              borderRadius: 10,
              marginBottom: 12,
              alignSelf: "center",
            }}
          />
        ))}
      </SkeletonPlaceholder>
    </ScrollView>
  );
} 
