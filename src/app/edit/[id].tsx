import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Plus, Trash2, Check, Clock } from 'lucide-react-native';
import { Colors } from '../../constants/Colors';
import { ChecklistItem } from '../../types/routine';
import { getRoutines, saveRoutines } from '../../utils/storage';

const QUICK_TIME_SLOTS = [
  '05.00 - 05.30',
  '05.30 - 06.30',
  '06.30 - 07.00',
  '07.00 - 08.00',
];

export default function EditRoutineScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [title, setTitle] = useState('');
  const [timeRange, setTimeRange] = useState('');
  const [priority, setPriority] = useState<'Wajib' | 'Opsional'>('Wajib');
  const [newItemText, setNewItemText] = useState('');
  const [items, setItems] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    loadRoutineDetail();
  }, [id]);

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const loadRoutineDetail = async () => {
    const all = await getRoutines();
    const found = all.find((r) => r.id === id);
    if (found) {
      setTitle(found.title);
      setTimeRange(found.timeRange);
      setPriority(found.priority);
      setItems(found.items);
    }
  };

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

  const handleRemoveChecklistItem = (itemId: string) => {
    setItems(items.filter((item) => item.id !== itemId));
  };

  const handleUpdate = async () => {
    if (!title.trim()) {
      Alert.alert('Validasi', 'Judul Besar Rutinitas tidak boleh kosong.');
      return;
    }

    if (!timeRange.trim()) {
      Alert.alert('Validasi', 'Rentang waktu tidak boleh kosong.');
      return;
    }

    let finalItems = [...items];
    if (newItemText.trim()) {
      finalItems.push({
        id: Date.now().toString(),
        text: newItemText.trim(),
        completed: false,
      });
    }

    if (finalItems.length === 0) {
      Alert.alert('Validasi', 'Minimal harus ada 1 item checklist.');
      return;
    }

    const all = await getRoutines();
    const updatedList = all.map((r) =>
      r.id === id
        ? {
            ...r,
            title: title.trim(),
            timeRange: timeRange.trim(),
            priority,
            items: finalItems,
          }
        : r
    );

    await saveRoutines(updatedList);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backBtn}>
          <ArrowLeft size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Edit Rutinitas</Text>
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
          <View style={styles.card}>
            <Text style={styles.label}>Judul Besar Rutinitas</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Judul rutinitas"
              placeholderTextColor={Colors.textMuted}
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Rentang Waktu</Text>
            <View style={styles.timeInputWrapper}>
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
              {QUICK_TIME_SLOTS.map((slot) => (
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

          <View style={styles.card}>
            <Text style={styles.label}>Daftar Checklist</Text>
            <View style={styles.addItemRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tambah item baru..."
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

          <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate}>
            <Text style={styles.saveBtnText}>Simpan Perubahan</Text>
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
  timeInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  timeInput: {
    flex: 1,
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
  slotPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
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
    fontSize: 11,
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
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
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
