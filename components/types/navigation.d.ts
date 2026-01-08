import { LinkProps } from "expo-router";

declare global {
  namespace ReactNavigation {
    interface RootParamList {
      "(tabs)": undefined;
      "product-details/[id]": { id: number };
    }
  }
}

declare module "expo-router" {
  export interface LinkProps<T extends string> {
    href:
      | T
      | {
          pathname: T;
          params?: Record<string, any>;
        };
  }
}
