export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  count: number;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
}
