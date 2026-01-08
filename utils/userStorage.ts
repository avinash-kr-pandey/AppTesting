// utils/userStorage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserInfo {
  id: string;
  name: string;
  email: string | null;
  photo: string | null;
  loginMethod: "google" | "guest" | "skip";
  loginTime: string;
  isLoggedIn: boolean;
}

export const getUserInfo = async (): Promise<UserInfo | null> => {
  try {
    const userInfoStr = await AsyncStorage.getItem("userInfo");
    return userInfoStr ? JSON.parse(userInfoStr) : null;
  } catch (error) {
    console.error("Error getting user info:", error);
    return null;
  }
};

export const saveUserInfo = async (userInfo: UserInfo): Promise<void> => {
  try {
    await AsyncStorage.setItem("userInfo", JSON.stringify(userInfo));
  } catch (error) {
    console.error("Error saving user info:", error);
  }
};

export const clearUserInfo = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem("userInfo");
  } catch (error) {
    console.error("Error clearing user info:", error);
  }
};

export const isUserLoggedIn = async (): Promise<boolean> => {
  const userInfo = await getUserInfo();
  return userInfo?.isLoggedIn || false;
};
