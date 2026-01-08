// types/react-native-sqlite-storage.d.ts
declare module 'react-native-sqlite-storage' {
  export interface ResultSet {
    insertId: number;
    rowsAffected: number;
    rows: {
      length: number;
      item: (index: number) => any;
      raw: () => any[];
    };
  }

  export interface Transaction {
    executeSql: (
      sql: string,
      args?: any[],
      success?: (transaction: Transaction, resultSet: ResultSet) => void,
      error?: (transaction: Transaction, error: any) => boolean
    ) => void;
  }

  export interface SQLiteDatabase {
    transaction: (
      callback: (transaction: Transaction) => void,
      error?: (error: any) => void,
      success?: () => void
    ) => void;
    executeSql: (
      sql: string,
      args?: any[],
      success?: (transaction: Transaction, resultSet: ResultSet) => void,
      error?: (transaction: Transaction, error: any) => boolean
    ) => void;
  }

  export function openDatabase(
    params: { name: string; location?: string },
    success?: () => void,
    error?: (error: any) => void
  ): SQLiteDatabase;

  export default {
    openDatabase,
  };
}