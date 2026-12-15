import api from './api';
import { CourierVehicleType } from '../types/api.types';

export const getCourierVehicle = async (): Promise<CourierVehicleType> => {
  const response = await api.get('/users/me/courier-vehicle');
  return response.data.courierVehicle;
};

export interface Village {
  id: string;
  name: string;
  isCity: boolean;
}

export const getVillages = async (): Promise<Village[]> => {
  const response = await api.get('/villages');
  return response.data;
};

export const getCourierVillageId = async (): Promise<string | null> => {
  const response = await api.get('/users/me/village');
  return response.data.villageId ?? null;
};

export const setCourierVillageId = async (villageId: string | null): Promise<string | null> => {
  const response = await api.patch('/users/me/village', { villageId });
  return response.data.villageId ?? null;
};

export const setCourierVehicle = async (courierVehicle: CourierVehicleType): Promise<CourierVehicleType> => {
  const response = await api.patch('/users/me/courier-vehicle', { courierVehicle });
  return response.data.courierVehicle;
};
