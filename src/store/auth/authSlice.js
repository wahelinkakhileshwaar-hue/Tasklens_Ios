import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, createSlice } from '@reduxjs/toolkit';
import { persistReducer } from 'redux-persist';

const initialState = {
  authData: {},
  addLocation: {},
  fcmToken: '',
  itemsByClient: {},
  AddContactVisitCheckOut: {},
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // setAuthData: (state, action) => {
    // console.log(action.payload,'action--')
    //   state.authData = action.payload;
    // },
    setAuthData: (state, action) => {
      if (!action.payload) return;
      state.authData = {
        ...state.authData,
        ...action.payload,
      };
    },

    setAddLocation: (state, action) => {
      state.addLocation = action.payload;
    },
    setFcmToken: (state, action) => {
      state.fcmToken = action.payload;
    },
    setAddContactVisitCheckOut: (state, action) => {
      state.AddContactVisitCheckOut = action.payload;
    },
    addOrderItem: (state, action) => {
      const { clientId, item } = action.payload;
      if (!state.itemsByClient[clientId]) {
        state.itemsByClient[clientId] = [];
      }
      const items = state.itemsByClient[clientId];
      if (!items) return;
      // Prefer dtl_id as unique identifier when available, otherwise fall back to productId
      const existingIndex = item.dtl_id
        ? items.findIndex(i => i.dtl_id === item.dtl_id)
        : items.findIndex(i => i.productId === item.productId);
      if (existingIndex === -1) {
        items.push(item);
      } else {
        items[existingIndex] = {
          ...items[existingIndex],
          ...item,
        };
      }
    },
    clearOrder: (state, action) => {
      const clientId = action.payload;
      if (state.itemsByClient[clientId]) {
        delete state.itemsByClient[clientId];
      }
    },
    removeOrderItem: (state, action) => {
      const { clientId, productId, dtl_id } = action.payload;
      if (!state.itemsByClient[clientId] || !Array.isArray(state.itemsByClient[clientId])) return;
      if (dtl_id) {
        state.itemsByClient[clientId] = state.itemsByClient[clientId].filter(
          item => item.dtl_id !== dtl_id,
        );
      } else if (productId) {
        state.itemsByClient[clientId] = state.itemsByClient[clientId].filter(
          item => item.productId !== productId,
        );
      }
    },
    logout: state => {
      // Reset password on logout
      state.authData = {};
      state.itemsByClient = {};
      // Clear AsyncStorage
      AsyncStorage.clear();
    },
  },
});

const persist = {
  key: 'root',
  storage: AsyncStorage,
};

const rootReducer = combineReducers({
  auth: authSlice.reducer,
});

const persistedReducer = persistReducer(persist, rootReducer);

export default persistedReducer;
export const {
  setAuthData,
  logout,
  setAddLocation,
  setFcmToken,
  addOrderItem,
  clearOrder,
  removeOrderItem,
  setAddContactVisitCheckOut,
} = authSlice.actions;
