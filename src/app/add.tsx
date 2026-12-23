import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Plus, Trash2, Check, Clock } from 'lucide-react-native';
import { Colors } from '../constants/Colors';
import { ChecklistItem, RoutineGroup } from '../types/routine';
import { getRoutines, saveRoutines } from '../utils/storage';

const QUICK_TITLES = [
  'Bangun & Ibadah',
  'Persiapan Perlengkapan Kuliah',
  'Sarapan & Cek Jadwal',
];

const TIME_SLOTS = [
  '05.00 - 05.30',
  '05.30 - 06.30',
  '06.30 - 07.00',
  '07.00 - 08.00',
];

export default function AddRoutineScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [timeRange, setTimeRange] = useState('06.30 - 07.00');
  const [priority, setPriority] = useState<'Wajib' | 'Opsional'>('Wajib');
  const [newItemText, setNewItemText] = useState('');
  const [items, setItems] = useState<ChecklistItem[]>([]);

  const handleAddChecklistItem = () => {
    if (!newItemText.trim()) return;
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      text: newItemText.trim(),
      completed: false,
    };
    setItems([...items, newItem]);
    setNewItemText('');
  };

  const handleRemoveChecklistItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Validasi', 'Judul Besar Rutinitas tidak boleh kosong.');
      return;
    }

    // Jika user mengetik item tapi lupa menekan "+ Tambah Item", ikut simpan otomatis
    let finalItems = [...items];
    if (newItemText.trim()) {
      finalItems.push({
        id: Date.now().toString(),
        text: newItemText.trim(),
        completed: false,
      });
    }

    if (finalItems.length === 0) {
      Alert.alert('Validasi', 'Tambahkan minimal 1 item checklist.');
      return;
    }

    const existing = await getRoutines();
    const newRoutine: RoutineGroup = {
      id: Date.now().toString(),
      title: title.trim(),
      timeRange,
      priority,
      items: finalItems,
    };

    await saveRoutines([...existing, newRoutine]);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backBtn}>
          <ArrowLeft size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Tambah Rutinitas</Text>
        <View style={{ width: 28 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Bagian 1: Info Utama Rutinitas */}
          <View style={styles.card}>
            <Text style={styles.label}>Judul Besar Rutinitas</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Persiapan Perlengkapan Kuliah"
              placeholderTextColor={Colors.textMuted}
              value={title}
              onChangeText={setTitle}
            />

            {/* Quick Chips */}
            <View style={styles.chipWrap}>
              {QUICK_TITLES.map((chip) => (
                <TouchableOpacity
                  key={chip}
                  style={styles.chip}
                  onPress={() => setTitle(chip)}
                >
                  <Text style={styles.chipText}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>Rentang Waktu</Text>
            <View style={styles.timeInputWrap}>
              <Clock size={16} color={Colors.goldAccent} />
              <TextInput
                style={styles.timeInput}
                placeholder="Contoh: 06.30 - 07.00"
                placeholderTextColor={Colors.textMuted}
                value={timeRange}
                onChangeText={setTimeRange}
              />
            </View>

            <View style={styles.chipWrap}>
              {TIME_SLOTS.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={[
                    styles.slotPill,
                    timeRange === slot && styles.slotPillActive,
                  ]}
                  onPress={() => setTimeRange(slot)}
                >
                  <Text
                    style={[
                      styles.slotText,
                      timeRange === slot && styles.slotTextActive,
                    ]}
                  >
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>Prioritas</Text>
            <View style={styles.priorityRow}>
              {(['Wajib', 'Opsional'] as const).map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.priorityPill,
                    priority === p && styles.priorityPillActive,
                  ]}
                  onPress={() => setPriority(p)}
                >
                  {priority === p && <Check size={14} color={Colors.sageDark} />}
                  <Text
                    style={[
                      styles.priorityText,
                      priority === p && styles.priorityTextActive,
                    ]}
                  >
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bagian 2: Daftar Checklist Dinamis */}
          <View style={styles.card}>
            <Text style={styles.label}>Daftar Checklist</Text>
            <View style={styles.addItemRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tulis item baru..."
                placeholderTextColor={Colors.textMuted}
                value={newItemText}
                onChangeText={setNewItemText}
                onSubmitEditing={handleAddChecklistItem}
              />
              <TouchableOpacity
                style={styles.addItemBtn}
                onPress={handleAddChecklistItem}
              >
                <Plus size={16} color={Colors.sageDark} />
                <Text style={styles.addItemBtnText}>Tambah</Text>
              </TouchableOpacity>
            </View>

            {items.map((item, idx) => (
              <View key={item.id} style={styles.addedRow}>
                <Text style={styles.addedNumber}>{idx + 1}.</Text>
                <Text style={styles.addedText}>{item.text}</Text>
                <TouchableOpacity
                  onPress={() => handleRemoveChecklistItem(item.id)}
                >
                  <Text style={styles.deleteText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Tombol Simpan & Batal */}
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Check size={18} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>Simpan Rutinitas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleGoBack}
          >
            <Text style={styles.cancelBtnText}>Batal</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    backgroundColor: Colors.sagePrimary,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    padding: 4,
  },
  topBarTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  content: {
    padding: 16,
    paddingBottom: 60,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.textDark,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  chip: {
    backgroundColor: Colors.goldLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.goldAccent,
  },
  slotPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  slotPillActive: {
    backgroundColor: Colors.sageLight,
    borderColor: Colors.sagePrimary,
  },
  slotText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  slotTextActive: {
    fontWeight: '700',
    color: Colors.sageDark,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  priorityPillActive: {
    backgroundColor: Colors.sageLight,
    borderColor: Colors.sagePrimary,
  },
  priorityText: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  priorityTextActive: {
    fontWeight: '700',
    color: Colors.sageDark,
  },
  addItemRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.sageLight,
    paddingHorizontal: 12,
    borderRadius: 10,
    justifyContent: 'center',
  },
  addItemBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.sageDark,
  },
  addedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
    gap: 8,
  },
  addedNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.sagePrimary,
  },
  addedText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textDark,
  },
  saveBtn: {
    backgroundColor: Colors.sagePrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 8,
    marginBottom: 24,
    elevation: 2,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cancelBtn: {
    backgroundColor: Colors.card,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelBtnText: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  timeInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  timeInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.textDark,
  },
  deleteTextBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#FDECEC',
  },
  deleteText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
  },
});
