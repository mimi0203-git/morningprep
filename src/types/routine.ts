export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface RoutineGroup {
  id: string;
  title: string;           // Judul Besar Rutinitas
  timeRange: string;       // Rentang Waktu (misal: "06.30 - 07.00")
  priority: 'Wajib' | 'Opsional';
  items: ChecklistItem[];  // Daftar Sub-item Checklist
}
