import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert, Platform, Modal, ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import {
  getCourierVehicle,
  setCourierVehicle,
  getVillages,
  getCourierVillageId,
  setCourierVillageId,
  Village,
} from '../services/courierService';
import { CourierVehicleType } from '../types/api.types';

const VEHICLE_OPTIONS: { type: CourierVehicleType; title: string; hint: string }[] = [
  { type: 'CAR', title: '🚗 Легковая', hint: 'Еда, такси и курьерские вызовы на легковой' },
  { type: 'PICKUP', title: '🛻 Пикап', hint: 'Только курьерские вызовы на пикап' },
  { type: 'TRUCK', title: '🚚 Бортовая', hint: 'Только курьерские вызовы на бортовую' },
];

export default function ProfileScreen() {
  const { user, logout, deleteAccount } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  const [vehicle, setVehicle] = useState<CourierVehicleType | null>(null);
  const [savingVehicle, setSavingVehicle] = useState<CourierVehicleType | null>(null);

  const [villages, setVillages] = useState<Village[]>([]);
  const [villageId, setVillageId] = useState<string | null>(null);
  const [villageLoaded, setVillageLoaded] = useState(false);
  const [villagePickerOpen, setVillagePickerOpen] = useState(false);
  const [savingVillage, setSavingVillage] = useState<string | null>(null);

  useEffect(() => {
    getCourierVehicle()
      .then(setVehicle)
      .catch(() => setVehicle('CAR'));
    Promise.all([getVillages(), getCourierVillageId()])
      .then(([list, id]) => {
        setVillages(list);
        setVillageId(id);
      })
      .catch(() => {})
      .finally(() => setVillageLoaded(true));
  }, []);

  const handleSelectVillage = async (id: string) => {
    if (savingVillage) return;
    try {
      setSavingVillage(id);
      setVillageId(await setCourierVillageId(id));
      setVillagePickerOpen(false);
    } catch {
      Alert.alert('Ошибка', 'Не удалось сменить село');
    } finally {
      setSavingVillage(null);
    }
  };

  const villageName = villages.find(v => v.id === villageId)?.name ?? null;

  const handleSelectVehicle = async (type: CourierVehicleType) => {
    if (type === vehicle || savingVehicle) return;
    try {
      setSavingVehicle(type);
      setVehicle(await setCourierVehicle(type));
    } catch {
      Alert.alert('Ошибка', 'Не удалось сменить транспорт');
    } finally {
      setSavingVehicle(null);
    }
  };

  const performDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      await deleteAccount();
      Alert.alert(
        'Учётные данные удалены',
        'Ваш аккаунт был успешно удалён.',
        [{ text: 'OK' }],
      );
    } catch {
      Alert.alert('Ошибка', 'Не удалось удалить аккаунт');
      setIsDeleting(false);
    }
  };

  const handleDeleteAccount = () => {
    const message =
      'Это действие необратимо. Ваши личные данные будут удалены. История выполненных доставок сохраняется без привязки к аккаунту для учёта.';

    if (Platform.OS === 'web') {
      if (window.confirm(`Удалить аккаунт?\n${message}`)) {
        performDeleteAccount();
      }
      return;
    }

    Alert.alert('Удалить аккаунт?', message, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: performDeleteAccount,
      },
    ]);
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Аккаунт курьера</Text>
        {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Моё село</Text>
        <Text style={styles.vehicleNote}>
          Заказы ресторанов вашего села приходят вам первыми. Без села — только заказы, открытые всем.
        </Text>
        {!villageLoaded ? (
          <ActivityIndicator color="#2c3e50" style={styles.vehicleLoader} />
        ) : (
          <TouchableOpacity
            style={[styles.vehicleOption, villageId ? styles.vehicleOptionSelected : null]}
            onPress={() => setVillagePickerOpen(true)}
            activeOpacity={0.8}
          >
            <View style={styles.vehicleTextBlock}>
              <Text style={[styles.vehicleTitle, villageId ? styles.vehicleTitleSelected : null]}>
                {villageName ?? 'Выберите село'}
              </Text>
            </View>
            <Text style={styles.vehicleHint}>Изменить</Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={villagePickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setVillagePickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Моё село</Text>
            <ScrollView style={styles.modalList}>
              {villages.map(v => {
                const selected = v.id === villageId;
                return (
                  <TouchableOpacity
                    key={v.id}
                    style={[styles.vehicleOption, selected && styles.vehicleOptionSelected]}
                    onPress={() => handleSelectVillage(v.id)}
                    disabled={savingVillage !== null}
                  >
                    <View style={styles.vehicleTextBlock}>
                      <Text style={[styles.vehicleTitle, selected && styles.vehicleTitleSelected]}>
                        {v.isCity ? `г. ${v.name}` : v.name}
                      </Text>
                    </View>
                    {savingVillage === v.id && <ActivityIndicator size="small" color="#2563eb" />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setVillagePickerOpen(false)}
              disabled={savingVillage !== null}
            >
              <Text style={styles.modalCloseText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.card}>
        <Text style={styles.label}>Мой транспорт</Text>
        <Text style={styles.vehicleNote}>Будут приходить заказы только для выбранной машины</Text>
        {vehicle === null ? (
          <ActivityIndicator color="#2c3e50" style={styles.vehicleLoader} />
        ) : (
          VEHICLE_OPTIONS.map(({ type, title, hint }) => {
            const selected = vehicle === type;
            return (
              <TouchableOpacity
                key={type}
                style={[styles.vehicleOption, selected && styles.vehicleOptionSelected]}
                onPress={() => handleSelectVehicle(type)}
                disabled={savingVehicle !== null}
                activeOpacity={0.8}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
              >
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected && <View style={styles.radioDot} />}
                </View>
                <View style={styles.vehicleTextBlock}>
                  <Text style={[styles.vehicleTitle, selected && styles.vehicleTitleSelected]}>{title}</Text>
                  <Text style={styles.vehicleHint}>{hint}</Text>
                </View>
                {savingVehicle === type && <ActivityIndicator size="small" color="#2563eb" />}
              </TouchableOpacity>
            );
          })
        )}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Выйти из аккаунта</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={handleDeleteAccount}
        disabled={isDeleting}
      >
        {isDeleting
          ? <ActivityIndicator color="#EF4444" />
          : <Text style={styles.deleteBtnText}>Удалить аккаунт</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f5f5' },
  container: { flexGrow: 1, padding: 16 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 16, paddingBottom: 32, maxHeight: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  modalList: { flexGrow: 0 },
  modalClose: {
    marginTop: 8, paddingVertical: 14, alignItems: 'center',
    borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0',
  },
  modalCloseText: { color: '#64748b', fontWeight: '600', fontSize: 15 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16,
  },
  label: { fontSize: 13, color: '#64748b', marginBottom: 4 },
  email: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  vehicleNote: { fontSize: 13, color: '#64748b', marginBottom: 10 },
  vehicleLoader: { marginVertical: 12 },
  vehicleOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: '#e2e8f0',
    marginBottom: 8, minHeight: 56,
  },
  vehicleOptionSelected: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#94a3b8',
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: '#2563eb' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2563eb' },
  vehicleTextBlock: { flex: 1 },
  vehicleTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  vehicleTitleSelected: { color: '#1d4ed8' },
  vehicleHint: { fontSize: 12, color: '#64748b', marginTop: 2 },
  logoutButton: {
    backgroundColor: '#2c3e50', padding: 14, borderRadius: 8,
    alignItems: 'center', marginBottom: 12,
  },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  deleteBtn: {
    marginTop: 'auto',
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
    backgroundColor: '#fff',
  },
  deleteBtnText: { color: '#EF4444', fontWeight: '700', fontSize: 15 },
});
