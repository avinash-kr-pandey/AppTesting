// app/store/cartSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  total: number;
  isVisible: boolean;
}

const initialState: CartState = {
  items: [],
  total: 0,
  isVisible: false,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }

      state.total = state.items.reduce(
        (total: number, item: CartItem) => total + item.price * item.quantity,
        0
      );
      state.isVisible = true;
    },

    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
      state.total = state.items.reduce(
        (total: number, item: CartItem) => total + item.price * item.quantity,
        0
      );
    },

    updateQuantity: (
      state,
      action: PayloadAction<{ id: number; quantity: number }>
    ) => {
      const item = state.items.find((item) => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
        state.total = state.items.reduce(
          (total: number, item: CartItem) => total + item.price * item.quantity,
          0
        );
      }
    },

    toggleCart: (state) => {
      state.isVisible = !state.isVisible;
    },

    hideCart: (state) => {
      state.isVisible = false;
    },

    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.isVisible = false;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  toggleCart,
  hideCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
