import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Order {
  id: string;
  name: string;
  address: string;
  phone: string;
  items: Array<{
    product: {
      id: number;
      title: string;
      price: number;
      image: string;
    };
    quantity: number;
  }>;
  total: number;
  date: string;
}

const ORDERS_KEY = 'orders';

export const saveOrder = async (order: Order): Promise<void> => {
  try {
    const existingOrders = await getOrders();
    const updatedOrders = [order, ...existingOrders];
    await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));
  } catch (error) {
    console.error('Error saving order:', error);
    throw error;
  }
};

export const getOrders = async (): Promise<Order[]> => {
  try {
    const ordersData = await AsyncStorage.getItem(ORDERS_KEY);
    return ordersData ? JSON.parse(ordersData) : [];
  } catch (error) {
    console.error('Error getting orders:', error);
    return [];
  }
};


