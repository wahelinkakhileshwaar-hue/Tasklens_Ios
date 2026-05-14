import AsyncStorage from '@react-native-async-storage/async-storage';

const getStoredItem = async (key) => {
  try {
    const item = await AsyncStorage.getItem(key);
    return item;
  } catch (error) {
    return false;
  }
};

const storeItem = async (key, payload) => {
  try {
    await AsyncStorage.setItem(key, payload);

    return true;
  } catch (error) {
    return false;
  }
};

const removeStoredItem = async (key) => {
  try {
    const isRemoved = await AsyncStorage.removeItem(key);

    return true;
  } catch (error) {
    return false;
  }
};

export {storeItem, getStoredItem, removeStoredItem};