import AsyncStorage from '@react-native-async-storage/async-storage';
import { RoutineGroup } from '../types/routine';

const STORAGE_KEY = '@morningprep_routines_v1';

export const getRoutines = async (): Promise<RoutineGroup[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return [];
  } catch (e) {
    console.error('Gagal membaca data rutinitas:', e);
    return [];
  }
};

export const saveRoutines = async (routines: RoutineGroup[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(routines);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Gagal menyimpan data rutinitas:', e);
  }
};
