import {StyleSheet} from 'react-native';
import {COLORS} from '../../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../../utilities/TypoGraphy';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#EDF6FF',
  },

  tabItem: {
    flex: 1,
    paddingVertical: hp(1.5),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },

  activeTabItem: {
    borderBottomColor: '#3a7bd5',
  },

  tabText: {
    fontSize: 14,
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
  },

  activeTabText: {
    color: '#3a7bd5',
    fontFamily: 'Poppins-SemiBold',
  },

  mapContainer: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  bottomBox: {
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#ddd',
  },

  locationText: {
    fontFamily: 'Poppins-Medium',
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },

  saveBtn: {
    marginTop: 4,
    backgroundColor: COLORS.primaryColor,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  saveText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Poppins-SemiBold',
  },
  orderContainer: {
    // flex: 1,
    paddingHorizontal: hp(1.5),
  },

  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  orderTitle: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },

  orderStatus: {
    color: '#E6B800',
    fontFamily: 'Poppins-Medium',
  },

  companyBox: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    marginBottom: 15,
    rowGap: 5,
  },

  companyName: {
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
  },

  customerName: {
    fontSize: 14,
    marginTop: 3,
  },

  amount: {
    fontSize: 14,
    // marginTop: 5,
    fontFamily: 'Poppins-SemiBold',
  },

  date: {
    color: '#777',
    fontFamily: 'Poppins-Medium',
  },

  section: {
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 16,
    marginBottom: 8,
    fontFamily: 'Poppins-SemiBold',
  },

  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  itemName: {
    fontSize: 14,
  },

  itemAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },

  itemQty: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Poppins-Medium',
  },

  summaryBox: {
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 20,
    rowGap: 5,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },

  bold: {
    fontWeight: 'bold',
  },

  paid: {
    color: '#28a745',
    fontWeight: 'bold',
  },

  due: {
    color: '#dc3545',
    fontWeight: 'bold',
  },

  editBtn: {
    backgroundColor: COLORS.primaryColor,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    height: 60,
    width: 60,
    borderRadius: 50,
    justifyContent: 'center',
    position: 'absolute',
    bottom: hp(4),
    right: hp(2),
  },

  editText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
  },

  addBtn: {
    backgroundColor: '#007bff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },

  orderCard: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginVertical: hp(0.5),
    marginHorizontal: hp(0.5),
    rowGap: hp(1),
  },

  backBtn: {
    marginBottom: 10,
  },
  divider: {
    borderBottomWidth: 1.2,
    borderColor: '#eaeaea',
    // marginVertical: 5,
    borderStyle: 'dashed',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    elevation: 4,
    marginVertical: 6,
    gap: 5,
  },
  label: {
    color: '#4f4f4f',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
  title: {
    color: COLORS.subTitle,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
  },
  emptyText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
  },
  leadListingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'red',
    borderRadius: 6,
    paddingVertical: 6,
    marginTop: 6,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: hp(2),
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
  },

  searchInput: {
    flex: 1,
    paddingVertical: hp(1.8),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
  },

  filterContainer: {
    padding: hp(1.6),
    justifyContent: 'center',
    alignItems: 'center',
  },

  lableData: {
    color: COLORS.subTitle,
    fontSize: hp(1.5),
    fontFamily: 'Poppins-Light',
  },
  notificationContniner: {
    height: hp(5.5),
    width: hp(22),
    borderRadius: hp(10),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: hp(2),
    right: hp(1.5),
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    elevation: 1,
    marginVertical: 6,
    gap: 4,
  },
  label: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
    fontSize: 14,
  },
  title: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  searchInput: {
    backgroundColor: '#fff',
    padding: 14,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  emptyContainer: {},
  emptyText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
  },
  leadListingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'red',
    borderRadius: 6,
    paddingVertical: 6,
    marginTop: 6,
  },
  notificationContniner: {
    height: hp(5.5),
    width: hp(22),
    borderRadius: hp(10),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: hp(2),
    right: hp(1.5),
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#EDF6FF',
  },
  tab: {paddingVertical: 12},
  activeTab: {borderBottomWidth: 2, borderBottomColor: '#3F51B5'},
  tabText: {fontSize: 16, fontWeight: '600'},
  activeTabItem: {
    borderBottomColor: '#3a7bd5',
  },
  tabText: {
    fontSize: 14,
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
  },
  activeTabText: {
    color: '#3a7bd5',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
  },
  tabItem: {
    flex: 1,
    paddingVertical: hp(1.5),
    paddingTop: hp(2.5),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  companyName: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.black,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },

  infoText: {
    fontSize: 13,
    fontFamily: 'Poppins-Regular',
    color: COLORS.subTitle,
    flex: 1,
  },

  divider: {
    borderBottomWidth: 1,
    borderColor: '#eaeaea',
    marginVertical: 3,
  },

  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  callBtn: {
    height: 32,
    width: 32,
    backgroundColor: '#25D366',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  mailBtn: {
    height: 32,
    width: 32,
    backgroundColor: '#fff',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },

  webBtn: {
    height: 32,
    width: 32,
    backgroundColor: '#fff',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },

  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 2,
  },

  leadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 2,
  },

  btnText: {
    fontSize: 12,
    color: '#555',
    fontFamily: 'Poppins-Medium',
  },

  menuBox: {
    borderRadius: 8,
    paddingVertical: 4,
  },

  deleteText: {
    color: 'red',
    padding: 8,
    fontSize: 13,
  },

  inactiveText: {
    color: COLORS.subTitle,
    padding: 8,
    fontSize: 13,
  },

  menuDivider: {
    borderBottomWidth: 1,
    borderColor: '#ddd',
    marginHorizontal: 6,
  },
  filterRow: {
  flexDirection:'row',
  justifyContent:'space-between',
    // paddingHorizontal: 12,
    marginVertical: 10,
  },

  filterBox: {
    // flex: 1,
    height: 36,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: hp(1),
    paddingHorizontal: hp(1.5),
    marginVertical:hp(1)
  },

  activeFilterBox: {
    backgroundColor: COLORS.primaryColor,
    borderColor: COLORS.primaryColor,
  },

  filterText: {
    fontSize: 11,
    color: '#777',
    fontFamily: 'Poppins-Medium',
  },

  activeFilterText: {
    color: '#fff',
    fontFamily: 'Poppins-SemiBold',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    // marginHorizontal: hp(1),
    marginTop: hp(1.5),
    marginBottom: hp(1),
  },
  searchInputConainer: {
    flex: 1,
    paddingVertical: hp(1.6),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
  },
  searchfillterContainer: {
    padding: hp(1.6),
    justifyContent: 'center',
    alignItems: 'center',
  },
    dateContainer: {
    borderWidth: 0.5,
    borderColor: COLORS.subTitle,
    padding: hp(0.5),
    borderRadius: 50,
    paddingHorizontal: hp(1),
    paddingVertical: hp(1),
    backgroundColor: '#fff',
  },
});
