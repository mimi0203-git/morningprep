import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  Clock,
  RotateCcw,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  CheckSquare,
  Square,
  BookOpen,
  ListChecks,
  Sun,
} from 'lucide-react-native';
import { Colors } from '../constants/Colors';
import { RoutineGroup } from '../types/routine';
import { getRoutines, saveRoutines } from '../utils/storage';

const MORNING_QUOTES = [
  {
    text: '“Pagi yang tertata adalah langkah awal menuju hari kuliah yang tenang dan produktif.”',
    author: 'Semangat Pagi • MorningPrep',
  },
  {
    text: '“Siapkan perlengkapanmu sebelum berangkat, agar fokusmu utuh saat menerima ilmu di kelas.”',
    author: 'Catatan Mahasiswa • MorningPrep',
  },
  {
    text: '“Kebiasaan kecil yang dilakukan konsisten setiap pagi akan membentuk masa depan yang besar.”',
    author: 'Inspirasi Pagi • MorningPrep',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [routines, setRoutines] = useState<RoutineGroup[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<RoutineGroup | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);


  const todayQuote =
    MORNING_QUOTES[new Date().getDate() % MORNING_QUOTES.length];

  const loadData = async () => {
    const data = await getRoutines();
    setRoutines(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const allItems = routines.flatMap((group) => group.items);
  const totalCount = allItems.length;
  const completedCount = allItems.filter((item) => item.completed).length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggleItem = async (groupId: string, itemId: string) => {
    const updated = routines.map((group) => {
      if (group.id !== groupId) return group;
      return {
        ...group,
        items: group.items.map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        ),
      };
    });

    setRoutines(updated);
    await saveRoutines(updated);

    const newAllItems = updated.flatMap((g) => g.items);
    if (newAllItems.length > 0 && newAllItems.every((i) => i.completed)) {
      setShowCompleteModal(true);
    }
  };

  const handleResetAll = async () => {
    const resetData = routines.map((group) => ({
      ...group,
      items: group.items.map((item) => ({ ...item, completed: false })),
    }));
    setRoutines(resetData);
    await saveRoutines(resetData);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const filtered = routines.filter((g) => g.id !== deleteTarget.id);
    setRoutines(filtered);
    await saveRoutines(filtered);
    setDeleteTarget(null);
  };

  const renderRoutineCard = ({ item: group }: { item: RoutineGroup }) => {
    const doneInGroup = group.items.filter((i) => i.completed).length;
    const isGroupDone =
      group.items.length > 0 && doneInGroup === group.items.length;

    return (
      <View style={[styles.card, isGroupDone && styles.cardDone]}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={styles.timeBadge}>
              <Clock size={13} color={Colors.goldAccent} />
              <Text style={styles.timeText}>{group.timeRange}</Text>
            </View>

            <View
              style={[
                styles.priorityBadge,
                group.priority === 'Wajib'
                  ? styles.priorityWajib
                  : styles.priorityOpsional,
              ]}
            >
              <Text
                style={[
                  styles.priorityLabel,
                  group.priority === 'Wajib'
                    ? styles.priorityWajibText
                    : styles.priorityOpsionalText,
                ]}
              >
                {group.priority}
              </Text>
            </View>
          </View>

          {/* Kanan: Khusus Tombol Aksi */}
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => router.push(`/edit/${group.id}`)}
            >
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => setDeleteTarget(group)}
            >
              <Text style={styles.deleteBtnText}>Hapus</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.cardTitle}>{group.title}</Text>
        <Text style={styles.cardSub}>
          {doneInGroup} dari {group.items.length} langkah selesai
        </Text>

        <View style={styles.checklistWrap}>
          {group.items.map((checkItem) => (
            <TouchableOpacity
              key={checkItem.id}
              style={styles.checkRow}
              onPress={() => handleToggleItem(group.id, checkItem.id)}
              activeOpacity={0.7}
            >
              {checkItem.completed ? (
                <CheckSquare size={20} color={Colors.sagePrimary} />
              ) : (
                <Square size={20} color={Colors.textMuted} />
              )}
              <Text
                style={[
                  styles.checkText,
                  checkItem.completed && styles.checkTextDone,
                ]}
              >
                {checkItem.text}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.splashContainer}>
        <Image
          source={require('../../assets/images/splash-icon.png')}
          style={styles.splashLogo}
          resizeMode="contain"
        />
        <ActivityIndicator
          size="small"
          color={Colors.sagePrimary}
          style={{ marginTop: 12 }}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header Atas */}
      <View style={styles.header}>
           <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Image
            source={require('../../assets/images/logoprep.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.headerTitle}>MorningPrep</Text>
            <Text style={styles.headerSubtitle}>
              Persiapan Pagi Sebelum Kuliah
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.resetBtn} onPress={handleResetAll}>
          <RotateCcw size={15} color={Colors.sageDark} />
          <Text style={styles.resetBtnText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Isi Halaman di Bawah Header */}
      <View style={styles.bodyContainer}>
         {/*Card Kata-Kata Motivasi */}
        <View style={styles.quoteCard}>
          <View style={styles.quoteHeader}>
            <Sun size={16} color={Colors.goldAccent} />
            <Text style={styles.quoteLabel}>Motivasi Pagi Ini</Text>
          </View>
          <Text style={styles.quoteText}>{todayQuote.text}</Text>
          <Text style={styles.quoteAuthor}>{todayQuote.author}</Text>
        </View>
        {/* Kartu Ringkasan Progres Pagi */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View style={styles.progressLabelRow}>
              <ListChecks size={18} color={Colors.sageDark} />
              <Text style={styles.progressHeading}>Progres Pagi Ini</Text>
            </View>
            <Text style={styles.progressPercent}>{progressPercent}%</Text>
          </View>

          <View style={styles.progressBarBg}>
            <View
              style={[styles.progressBarFill, { width: `${progressPercent}%` }]}
            />
          </View>

          <Text style={styles.progressCaption}>
            {completedCount} dari {totalCount} checklist persiapan telah selesai
          </Text>
        </View>

        {/* Daftar Kelompok Rutinitas + Kartu Motivasi */}
        <FlatList
          data={routines}
          keyExtractor={(item) => item.id}
          renderItem={renderRoutineCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Belum Ada Rutinitas Pagi</Text>
              <Text style={styles.emptyDesc}>
                Tekan tombol + di bawah untuk mulai menyusun persiapan kuliahmu.
              </Text>
            </View>
          }
        />

        {/* Tombol Tambah (+) Melayang */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/add')}
          activeOpacity={0.85}
        >
          <Plus size={26} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Modal Konfirmasi Hapus */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Hapus Rutinitas?</Text>
            <Text style={styles.modalMessage}>
              Yakin ingin menghapus "{deleteTarget?.title}" beserta seluruh
              daftar checklist di dalamnya?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setDeleteTarget(null)}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalDeleteBtn}
                onPress={confirmDelete}
              >
                <Text style={styles.modalDeleteText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Apresiasi Selesai 100% */}
      <Modal
        visible={showCompleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCompleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.sparkleCircle}>
              <Sparkles size={28} color={Colors.goldAccent} />
            </View>
            <Text style={styles.modalTitle}>Siap Berangkat Kuliah!</Text>
            <Text style={styles.modalMessage}>
              Seluruh rutinitas pagi dan perlengkapan kuliahmu sudah siap 100%.
              Semoga harimu lancar dan produktif!
            </Text>
            <TouchableOpacity
              style={styles.modalDoneBtn}
              onPress={() => setShowCompleteModal(false)}
            >
              <Text style={styles.modalDoneText}>Mantap!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
  flex: 1,
  backgroundColor: '#FAF5F0',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 24,
  },
  splashLogo: {
    width: 240,
    height: 240,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.sagePrimary,
  },
  bodyContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.sagePrimary,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.sageLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: Colors.sageLight,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.sageLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.sageDark,
  },
  progressCard: {
    backgroundColor: Colors.card,
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 6,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  progressPercent: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.sageDark,
  },
  progressBarBg: {
    height: 9,
    backgroundColor: Colors.sageLight,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.sagePrimary,
    borderRadius: 6,
  },
  progressCaption: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  listContent: {
    padding: 16,
    paddingBottom: 95,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardDone: {
    backgroundColor: Colors.cardAlt,
    borderColor: Colors.sageLight,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.goldLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.goldAccent,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 2,
  },
  priorityWajib: {
    backgroundColor: Colors.sageLight,
  },
  priorityOpsional: {
    backgroundColor: Colors.cardAlt,
  },
  priorityLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  priorityWajibText: {
    color: Colors.sageDark,
  },
  priorityOpsionalText: {
    color: Colors.textMuted,
  },
  iconBtn: {
    padding: 5,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  cardSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
    marginBottom: 10,
  },
  checklistWrap: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 10,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
  },
  checkTextDone: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
   quoteCard: {
    backgroundColor: Colors.goldLight,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  quoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  quoteLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.goldAccent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quoteText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: Colors.textDark,
    lineHeight: 20,
    marginBottom: 8,
  },
  quoteAuthor: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.sagePrimary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalBox: {
    width: '100%',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
  },
  sparkleCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.goldLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  modalDeleteBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.danger,
    alignItems: 'center',
  },
  modalDeleteText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalDoneBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.sagePrimary,
    alignItems: 'center',
  },
  modalDoneText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerLogo: {
    width: 80,
    height: 80,
  },
    editBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.sageLight,
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.sageDark,
  },
  deleteBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FDECEC',
  },
  deleteBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.danger,
  },


});
