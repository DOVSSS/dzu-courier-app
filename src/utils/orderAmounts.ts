import { CourierVehicleType, Order } from '../types/api.types';

export const COURIER_VEHICLE_LABELS: Record<CourierVehicleType, string> = {
  CAR: 'Легковая',
  PICKUP: 'Пикап',
  TRUCK: 'Бортовая',
};

/** Вызов курьера за село — цена договорная, total = 0. */
export function isNegotiablePrice(order: Order): boolean {
  return order.type === 'COURIER' && order.outOfVillage === true;
}

export function formatOrderTotal(order: Order): string {
  return isNegotiablePrice(order) ? 'Договорная' : `${order.total ?? 0} ₽`;
}

export type OrderAmounts = {
  total: number;
  foodTotal: number;
  deliveryFee: number;
  serviceFee: number;
};

/**
 * Сервисный сбор берём из Order.serviceFee, если бэкенд его отдал.
 * Для старых заказов без поля — остаток total − еда − доставка.
 */
export function getOrderAmounts(order: Order): OrderAmounts {
  const total = order.total ?? 0;

  if (order.type === 'TAXI' || order.type === 'COURIER') {
    const serviceFee = typeof order.serviceFee === 'number' ? Math.max(0, order.serviceFee) : 0;
    const deliveryFee = typeof order.deliveryFee === 'number' ? order.deliveryFee : total - serviceFee;
    return { total, foodTotal: 0, deliveryFee, serviceFee };
  }

  const foodTotal = (order.items ?? []).reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = order.deliveryFee ?? 0;
  const serviceFee =
    typeof order.serviceFee === 'number'
      ? Math.max(0, order.serviceFee)
      : Math.max(0, total - foodTotal - deliveryFee);

  return { total, foodTotal, deliveryFee, serviceFee };
}

export function isSameLocalDay(dateString: string, day: Date = new Date()): boolean {
  const date = new Date(dateString);
  return (
    date.getFullYear() === day.getFullYear() &&
    date.getMonth() === day.getMonth() &&
    date.getDate() === day.getDate()
  );
}
