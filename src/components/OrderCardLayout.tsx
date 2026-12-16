import React, { ReactNode, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Order } from '../types/api.types';
import { openInMaps } from '../utils/openInMaps';
import { showPhoneActions } from '../utils/phoneActions';
import {
  getOrderAmounts,
  formatOrderTotal,
  isNegotiablePrice,
  COURIER_VEHICLE_LABELS,
} from '../utils/orderAmounts';

function positionsLabel(count: number): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return `${count} позиций`;
  if (mod10 === 1) return `${count} позиция`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} позиции`;
  return `${count} позиций`;
}

type Props = {
  order: Order;
  showMap?: boolean;
  footer?: ReactNode;
  headerRight?: ReactNode;
};

export function OrderCardLayout({ order, showMap = false, footer, headerRight }: Props) {
  const isCourierCall = order.type === 'COURIER';
  // Вызов курьера выглядит как такси: откуда/куда, без ресторана и состава
  const isTaxi = order.type === 'TAXI' || isCourierCall;
  const negotiable = isNegotiablePrice(order);
  const pickupAddress = order.deliveryAddress || order.user?.address || 'Адрес не указан';
  const destinationAddress = order.destinationAddress?.trim() || null;
  const hasPickupCoords = order.deliveryLat != null && order.deliveryLng != null;
  const hasDestCoords = order.destinationLat != null && order.destinationLng != null;
  const restaurants = (order.restaurants ?? []).filter((r) => r.name);
  const isShop = restaurants.length > 0 && restaurants.every((r) => r.section === 'BEAUTY');
  const [expandedRestaurantId, setExpandedRestaurantId] = useState<string | null>(null);
  const [itemsExpanded, setItemsExpanded] = useState(false);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const amounts = getOrderAmounts(order);

  return (
    <View style={[styles.card, isTaxi && styles.cardTaxi, isCourierCall && styles.cardCourier]}>
      <View style={styles.cardTopRow}>
        {isCourierCall ? (
          <View style={styles.courierBadges}>
            <View style={styles.courierTypeBadge}>
              <Text style={styles.courierTypeBadgeText}>📦 Курьерский вызов</Text>
            </View>
            <Text style={styles.courierMeta}>
              {order.vehicleType ? COURIER_VEHICLE_LABELS[order.vehicleType] : 'Машина не указана'}
              {' · '}
              {order.outOfVillage ? 'за село' : 'по селу'}
            </Text>
          </View>
        ) : isTaxi ? (
          <View style={styles.taxiTypeBadge}>
            <Text style={styles.taxiTypeBadgeText}>🚕 Такси</Text>
          </View>
        ) : (
          <View style={styles.cardTopSpacer} />
        )}
        {headerRight}
      </View>

      {!isTaxi && restaurants.length > 0 && (
        <View style={styles.restaurantBlock}>
          <Text style={styles.restaurantLabel}>{isShop ? 'Забрать в магазине' : 'Забрать в ресторане'}</Text>
          {restaurants.map((restaurant) => {
            const expanded = expandedRestaurantId === restaurant.id;
            const address = restaurant.address?.trim();
            const hasCoords = restaurant.lat != null && restaurant.lng != null;
            return (
              <View key={restaurant.id} style={styles.restaurantItem}>
                <View style={styles.restaurantNameRow}>
                  <TouchableOpacity
                    style={styles.restaurantNameButton}
                    onPress={() => setExpandedRestaurantId(expanded ? null : restaurant.id)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`Ресторан ${restaurant.name}, показать контакты`}
                  >
                    <Text style={styles.restaurantName}>
                      {restaurant.section === 'BEAUTY' ? '🛍️' : '🍽️'} {restaurant.name} {expanded ? '▲' : '▼'}
                    </Text>
                  </TouchableOpacity>
                  {hasCoords && (
                    <TouchableOpacity
                      style={styles.restaurantMapButton}
                      onPress={() => openInMaps(restaurant.lat!, restaurant.lng!, restaurant.name)}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={`Ресторан ${restaurant.name} на карте`}
                    >
                      <Text style={styles.restaurantMapIcon}>📍</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {expanded && (
                  <View style={styles.restaurantDetails}>
                    {restaurant.phone ? (
                      <TouchableOpacity
                        onPress={() => showPhoneActions(restaurant.phone!)}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel={`Телефон ресторана ${restaurant.phone}`}
                      >
                        <Text style={styles.restaurantPhone}>📞 {restaurant.phone}</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.restaurantMissing}>Телефон не указан</Text>
                    )}
                    <Text style={address ? styles.restaurantAddress : styles.restaurantMissing}>
                      📍 {address || 'Адрес не указан'}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {order.user && (
        <View style={styles.clientBlock}>
          <Text style={styles.clientLabel}>Клиент</Text>
          <Text style={styles.clientName}>{order.user.name}</Text>
          {order.user.phone ? (
            <TouchableOpacity
              onPress={() => showPhoneActions(order.user!.phone)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`Телефон клиента ${order.user.phone}`}
            >
              <Text style={styles.clientPhone}>📞 {order.user.phone}</Text>
              <Text style={styles.phoneHint}>Нажмите — позвонить или скопировать</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      <View style={styles.addressBlock}>
        <Text style={styles.addressLabel}>
          {isCourierCall ? 'Откуда забрать' : isTaxi ? 'Адрес подачи' : 'Адрес доставки'}
        </Text>
        <Text style={styles.addressText}>{pickupAddress}</Text>
      </View>

      {isTaxi && destinationAddress ? (
        <View style={styles.addressBlock}>
          <Text style={styles.addressLabel}>{isCourierCall ? 'Куда доставить' : 'Адрес назначения'}</Text>
          <Text style={styles.addressText}>{destinationAddress}</Text>
        </View>
      ) : null}

      {showMap && hasPickupCoords && (
        <TouchableOpacity
          style={styles.mapButton}
          onPress={() =>
            openInMaps(order.deliveryLat!, order.deliveryLng!, pickupAddress)
          }
        >
          <Text style={styles.mapButtonText}>
            {isTaxi ? '🗺️ Подача на карте' : '🗺️ Показать на карте'}
          </Text>
        </TouchableOpacity>
      )}

      {showMap && isTaxi && hasDestCoords && destinationAddress && (
        <TouchableOpacity
          style={[styles.mapButton, styles.mapButtonSecondary]}
          onPress={() =>
            openInMaps(order.destinationLat!, order.destinationLng!, destinationAddress)
          }
        >
          <Text style={styles.mapButtonText}>🗺️ Назначение на карте</Text>
        </TouchableOpacity>
      )}

      {!isTaxi && order.items.length > 0 ? (
        <View style={styles.items}>
          <TouchableOpacity
            onPress={() => setItemsExpanded((open) => !open)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Состав заказа"
          >
            <Text style={styles.itemsToggle}>
              Состав · {positionsLabel(order.items.length)}
              {itemCount !== order.items.length ? ` · ${itemCount} шт.` : ''} {itemsExpanded ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>
          {itemsExpanded &&
            order.items.map((orderItem) => (
              <View key={orderItem.id} style={styles.itemRow}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {orderItem.productName}
                </Text>
                <Text style={styles.itemQty}>×{orderItem.quantity}</Text>
              </View>
            ))}
        </View>
      ) : null}

      <View style={styles.paymentBlock}>
        <Text style={styles.paymentLabel}>Оплата</Text>
        <View style={styles.paymentRow}>
          <Text style={styles.paymentTotalTitle}>Взять с клиента</Text>
          <Text style={styles.paymentTotalValue}>{formatOrderTotal(order)}</Text>
        </View>
        {negotiable && (
          <Text style={styles.negotiableNote}>
            Позвоните клиенту и договоритесь о цене
            {amounts.serviceFee > 0 ? `. Сервисный сбор ${amounts.serviceFee} ₽ — заложите в цену` : ''}
          </Text>
        )}
        {!isTaxi && (
          <View style={styles.paymentRow}>
            <Text style={styles.paymentTitle}>
              {isShop ? '🛍️ Магазину за товары' : '🍽️ Ресторану за еду'}
            </Text>
            <Text style={styles.paymentValue}>{amounts.foodTotal} ₽</Text>
          </View>
        )}
        {!negotiable && (
          <View style={styles.paymentRow}>
            <Text style={styles.paymentTitle}>
              🚴 {isTaxi ? 'Ваша сумма за поездку' : 'Ваша сумма за доставку'}
            </Text>
            <Text style={[styles.paymentValue, styles.paymentCourier]}>{amounts.deliveryFee} ₽</Text>
          </View>
        )}
        {(!isTaxi || amounts.serviceFee > 0) && (
          <View style={styles.paymentRow}>
            <Text style={styles.paymentTitle}>🏢 Сервисный сбор (сдать нам)</Text>
            <Text style={[styles.paymentValue, styles.paymentService]}>{amounts.serviceFee} ₽</Text>
          </View>
        )}
      </View>

      {order.comment ? (
        <View style={styles.commentBlock}>
          <Text style={styles.commentLabel}>{isCourierCall ? 'Что везти' : 'Комментарий'}</Text>
          <Text style={styles.commentText}>{order.comment}</Text>
        </View>
      ) : null}

      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e8ecf0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTaxi: {
    borderColor: '#FCD34D',
    backgroundColor: '#FFFBEB',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTopSpacer: { flex: 1 },
  taxiTypeBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  taxiTypeBadgeText: { fontSize: 12, fontWeight: '700', color: '#92400E' },
  cardCourier: {
    borderColor: '#93C5FD',
    backgroundColor: '#EFF6FF',
  },
  courierBadges: { flex: 1, gap: 4, alignItems: 'flex-start' },
  courierTypeBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  courierTypeBadgeText: { fontSize: 12, fontWeight: '700', color: '#1E40AF' },
  courierMeta: { fontSize: 14, fontWeight: '700', color: '#1E3A8A' },
  negotiableNote: { fontSize: 13, color: '#B45309', fontWeight: '600', marginBottom: 4 },
  restaurantBlock: {
    backgroundColor: '#fff7ed',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ea580c',
  },
  restaurantLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9a3412',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  restaurantItem: {
    marginBottom: 4,
  },
  restaurantNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  restaurantNameButton: {
    flex: 1,
    paddingVertical: 4,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  restaurantMapButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restaurantMapIcon: {
    fontSize: 22,
  },
  restaurantDetails: {
    marginTop: 8,
    gap: 6,
  },
  restaurantPhone: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
  restaurantAddress: {
    fontSize: 15,
    lineHeight: 21,
    color: '#334155',
  },
  restaurantMissing: {
    fontSize: 14,
    color: '#94a3b8',
  },
  clientBlock: {
    backgroundColor: '#f0f7ff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  clientLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  clientName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  clientPhone: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
  phoneHint: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 4,
  },
  addressBlock: {
    marginBottom: 12,
  },
  addressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
    fontWeight: '500',
  },
  mapButton: {
    alignSelf: 'stretch',
    backgroundColor: '#3498db',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  mapButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  mapButtonSecondary: {
    backgroundColor: '#059669',
    marginTop: -4,
  },
  items: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 10,
    marginBottom: 8,
  },
  itemsToggle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
  },
  itemQty: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginLeft: 8,
  },
  paymentBlock: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#16a34a',
  },
  paymentLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  paymentTotalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  paymentTotalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
  },
  paymentTitle: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
  },
  paymentValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginLeft: 8,
  },
  paymentCourier: {
    color: '#16a34a',
  },
  paymentService: {
    color: '#ea580c',
  },
  commentBlock: {
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  commentLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 4,
  },
  commentText: {
    fontSize: 14,
    color: '#78350f',
    fontStyle: 'italic',
  },
});
