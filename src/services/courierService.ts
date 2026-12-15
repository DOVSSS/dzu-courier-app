import api from './api';
import { CourierVehicleType } from '../types/api.types';

export const getCourierVehicle = async (): Promise<CourierVehicleType> => {
  const response = await api.get('/users/me/courier-vehicle');
  return response.data.courierVehicle;
};

export const setCourierVehicle = async (courierVehicle: CourierVehicleType): Promise<CourierVehicleType> => {
  const response = await api.patch('/users/me/courier-vehicle', { courierVehicle });
  return response.data.courierVehicle;
};
