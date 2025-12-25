import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCart } from '@/contexts/CartContext';
import { saveOrder, Order } from '@/services/storage';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { formatRupees, convertToRupees } from '@/utils/currency';

export default function CheckoutScreen() {
  const { cart, getTotalPrice, clearCart } = useCart();
  const router = useRouter();
  const { colorScheme } = useTheme();
  const colors = Colors[colorScheme];
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<Order | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
  });

  const [errors, setErrors] = useState({
    name: '',
    address: '',
    phone: '',
  });

  const validateForm = (): boolean => {
    const newErrors = {
      name: '',
      address: '',
      phone: '',
    };

    let isValid = true;

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
      isValid = false;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
      isValid = false;
    } else if (!/^\d{10,}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fill all fields correctly');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Cart Empty', 'Please add items to cart before checkout');
      return;
    }

    setLoading(true);

    try {
      const order: Order = {
        id: Date.now().toString(),
        name: formData.name,
        address: formData.address,
        phone: formData.phone,
        items: cart.map((item) => ({
          product: {
            id: item.product.id,
            title: item.product.title,
            price: item.product.price,
            image: item.product.image,
          },
          quantity: item.quantity,
        })),
        total: convertToRupees(getTotalPrice()),
        date: new Date().toISOString(),
      };

      await saveOrder(order);
      clearCart();
      setFormData({ name: '', address: '', phone: '' });
      setErrors({ name: '', address: '', phone: '' });
      setOrderPlaced(order);
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (orderPlaced) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.successContainer}>
          <View style={[styles.successIconContainer, { backgroundColor: colors.tint + '20' }]}>
            <IconSymbol name="checkmark.circle.fill" size={80} color={colors.tint} />
          </View>
          
          <Text style={[styles.successTitle, { color: colors.text }]}>Order Placed Successfully!</Text>
          <Text style={[styles.successMessage, { color: colors.icon }]}>
            Thank you for your purchase. Your order has been confirmed.
          </Text>

          <View style={[styles.orderDetailsCard, { backgroundColor: colors.inputBackground || colors.background, borderColor: colors.border || colors.icon }]}>
            <Text style={[styles.orderDetailsTitle, { color: colors.text }]}>Order Details</Text>
            
            <View style={styles.orderDetailRow}>
              <Text style={[styles.orderDetailLabel, { color: colors.icon }]}>Order ID:</Text>
              <Text style={[styles.orderDetailValue, { color: colors.text }]}>
                #{orderPlaced.id.slice(-8).toUpperCase()}
              </Text>
            </View>
            
            <View style={styles.orderDetailRow}>
              <Text style={[styles.orderDetailLabel, { color: colors.icon }]}>Date:</Text>
              <Text style={[styles.orderDetailValue, { color: colors.text }]}>
                {formatDate(orderPlaced.date)}
              </Text>
            </View>
            
            <View style={styles.orderDetailRow}>
              <Text style={[styles.orderDetailLabel, { color: colors.icon }]}>Items:</Text>
              <Text style={[styles.orderDetailValue, { color: colors.text }]}>
                {orderPlaced.items.length} item{orderPlaced.items.length !== 1 ? 's' : ''}
              </Text>
            </View>
            
            <View style={[styles.orderDetailRow, styles.orderTotalRow, { borderTopColor: colors.border || '#e0e0e0' }]}>
              <Text style={[styles.orderDetailLabel, { color: colors.text }]}>Total Amount:</Text>
              <Text style={[styles.orderTotalValue, { color: colors.tint }]}>
                {formatRupeesFromINR(orderPlaced.total)}
              </Text>
            </View>
          </View>

          <View style={styles.successButtons}>
            <TouchableOpacity
              style={[styles.successButton, styles.primaryButton, { backgroundColor: colors.tint }]}
              onPress={() => {
                setOrderPlaced(null);
                router.push('/orders');
                router.replace('/orders');
              }}
            >
              <Text style={styles.successButtonText}>View Orders</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.successButton, styles.secondaryButton, { borderColor: colors.border || colors.icon }]}
              onPress={() => {
                setOrderPlaced(null);
                router.push('/');
                router.replace('/');
              }}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.text }]}>Continue Shopping</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Checkout</Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Shipping Information</Text>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Full Name *</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBackground || colors.background,
                borderColor: errors.name ? '#ff4444' : (colors.border || colors.icon),
                color: colors.text,
              },
            ]}
            placeholder="Enter your name"
            placeholderTextColor={colors.icon}
            value={formData.name}
            onChangeText={(text) => {
              setFormData({ ...formData, name: text });
              setErrors({ ...errors, name: '' });
            }}
          />
          {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Address *</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBackground || colors.background,
                borderColor: errors.address ? '#ff4444' : (colors.border || colors.icon),
                color: colors.text,
              },
            ]}
            placeholder="Enter your address"
            placeholderTextColor={colors.icon}
            value={formData.address}
            onChangeText={(text) => {
              setFormData({ ...formData, address: text });
              setErrors({ ...errors, address: '' });
            }}
            multiline
            numberOfLines={3}
          />
          {errors.address ? <Text style={styles.errorText}>{errors.address}</Text> : null}
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Phone Number *</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBackground || colors.background,
                borderColor: errors.phone ? '#ff4444' : (colors.border || colors.icon),
                color: colors.text,
              },
            ]}
            placeholder="Enter your phone number"
            placeholderTextColor={colors.icon}
            value={formData.phone}
            onChangeText={(text) => {
              setFormData({ ...formData, phone: text });
              setErrors({ ...errors, phone: '' });
            }}
            keyboardType="phone-pad"
          />
          {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.text }]}>Items:</Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{cart.length}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.text }]}>Total:</Text>
          <Text style={[styles.summaryTotal, { color: colors.tint }]}>
            {formatRupees(getTotalPrice())}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.submitButton,
          { backgroundColor: colors.tint },
          loading && styles.submitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Place Order</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  section: {
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 48,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  summaryTotal: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  submitButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    margin: 20,
    marginTop: 0,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingTop: 80,
  },
  successIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  orderDetailsCard: {
    width: '100%',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  orderDetailsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  orderDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  orderTotalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  orderDetailLabel: {
    fontSize: 14,
  },
  orderDetailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  orderTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  successButtons: {
    width: '100%',
    gap: 12,
  },
  successButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    // backgroundColor handled inline
  },
  secondaryButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  successButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

