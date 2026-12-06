import rawStudents from "@/references/data_mahasiswa.json";

export type RawStudent = (typeof rawStudents)[number];

export const studentSeed = rawStudents as RawStudent[];

export type CourseSeed = {
  id: string;
  name: string;
  code: string;
  lecturer: string;
  description: string;
  aliases: string[];
};

export const courseSeed: CourseSeed[] = [
  {
    id: "432-241-105",
    name: "Sistem Operasi",
    code: "SO",
    lecturer: "Aminnudin",
    description:
      "Konsep dasar sistem operasi: proses, memori, penjadwalan, dan manajemen sumber daya.",
    aliases: ["Sistem Operasi"],
  },
  {
    id: "432-241-101",
    name: "Etika Profesi & K3",
    code: "EPK3",
    lecturer: "TRI RAHARJO YUDANTORO",
    description:
      "Etika profesi teknik komputer, keselamatan dan kesehatan kerja di lingkungan laboratorium.",
    aliases: ["Etika Profesi & K3"],
  },
  {
    id: "432-241-109",
    name: "Bahasa Indonesia",
    code: "BIND",
    lecturer: "NETTY NURDIYANI",
    description:
      "Penulisan akademik, tata bahasa, dan komunikasi ilmiah berbahasa Indonesia.",
    aliases: ["Bahasa Indonesia"],
  },
  {
    id: "432-241-103",
    name: "Pengantar Sistem Informasi",
    code: "PSI",
    lecturer: "Anton Satria Prabuwono",
    description:
      "Dasar sistem informasi, proses bisnis, dan peran teknologi dalam organisasi.",
    aliases: ["Pengantar Sistem Informasi", "Pengantar Teknologi Informasi"],
  },
  {
    id: "432-241-104",
    name: "Arsitektur dan Organisasi Komputer",
    code: "AOK",
    lecturer: "IDHAWATI HESTININGSIH",
    description:
      "Organisasi prosesor, hierarki memori, dan arsitektur set instruksi komputer.",
    aliases: ["Arsitektur dan Organisasi Komputer"],
  },
  {
    id: "432-241-108",
    name: "Desain Grafis dan Multimedia",
    code: "DGM",
    lecturer: "MUTTABIK FATHUL LATHIEF",
    description:
      "Prinsip desain visual, tipografi, dan produksi aset multimedia digital.",
    aliases: ["Desain Grafis dan Multimedia"],
  },
  {
    id: "432-241-106",
    name: "Algoritma dan Pemrograman",
    code: "ALGO",
    lecturer: "ARIF FITRA SETYAWAN",
    description:
      "Logika pemrograman, struktur data dasar, dan penyusunan algoritma efisien.",
    aliases: ["Algoritma dan Pemrograman"],
  },
  {
    id: "432-241-102",
    name: "Matematika Diskrit",
    code: "MATDIS",
    lecturer: "ISWANTI",
    description:
      "Logika, himpunan, relasi, kombinatorika, dan graf untuk ilmu komputer.",
    aliases: ["Matematika Diskrit"],
  },
  {
    id: "432-241-107",
    name: "Sistem Basis Data",
    code: "SBD",
    lecturer: "SLAMET HANDOKO",
    description:
      "Perancangan basis data relasional, normalisasi, SQL, dan transaksi.",
    aliases: ["Sistem Basis Data", "Sistem Basis Data I"],
  },
];

export type SessionSeed = {
  courseId: string;
  day: string;
  dayIndex: number;
  startTime: string;
  endTime: string;
  room: string;
};

export const sessionSeed: SessionSeed[] = [
  { courseId: "432-241-105", day: "Senin", dayIndex: 1, startTime: "07:00", endTime: "08:30", room: "EL | MST-303" },
  { courseId: "432-241-101", day: "Senin", dayIndex: 1, startTime: "16:00", endTime: "17:30", room: "EL | MST-306" },
  { courseId: "432-241-109", day: "Selasa", dayIndex: 2, startTime: "07:00", endTime: "08:30", room: "GKT-807" },
  { courseId: "432-241-103", day: "Selasa", dayIndex: 2, startTime: "12:30", endTime: "14:00", room: "MST-201B" },
  { courseId: "432-241-104", day: "Rabu", dayIndex: 3, startTime: "07:00", endTime: "10:20", room: "Lab. Jaringan Komputer IK" },
  { courseId: "432-241-108", day: "Rabu", dayIndex: 3, startTime: "12:30", endTime: "17:30", room: "GKT-807" },
  { courseId: "432-241-106", day: "Rabu", dayIndex: 3, startTime: "17:30", endTime: "19:30", room: "EL | MST-305" },
  { courseId: "432-241-106", day: "Kamis", dayIndex: 4, startTime: "12:30", endTime: "15:30", room: "EL | MST-305" },
  { courseId: "432-241-104", day: "Kamis", dayIndex: 4, startTime: "16:00", endTime: "17:30", room: "EL | MST-305" },
  { courseId: "432-241-102", day: "Jumat", dayIndex: 5, startTime: "07:00", endTime: "08:30", room: "GKT-804" },
  { courseId: "432-241-105", day: "Jumat", dayIndex: 5, startTime: "08:30", endTime: "11:50", room: "RPL | TI-01 (Online)" },
  { courseId: "432-241-107", day: "Jumat", dayIndex: 5, startTime: "13:15", endTime: "18:15", room: "GKT-803" },
];

export const announcementSeed = [
  {
    title: "Jadwal Ujian Praktikum Sistem Basis Data & Pengumpulan ERD",
    category: "AKADEMIK",
    authorNickname: "JABRIEL",
    isPinned: true,
    content:
      "Teman-teman TI-1C, pastikan file ERD final (.pdf & .sql) sudah diunggah ke Google Classroom sebelum Jumat pukul 23:59 WIB. Lab dibuka mulai pukul 13:00 untuk sesi konsultasi.",
  },
  {
    title: "Rekap Iuran Kas Mingguan Bulan Desember (Rp 5.000 / Senin)",
    category: "KAS",
    authorNickname: "ALEXA",
    isPinned: false,
    content:
      "Pembayaran kas hari Senin minggu pertama sudah bisa dicatat via Cash atau QRIS (Cashless). Cek status lunas masing-masing di menu Kas Kelas.",
  },
];

export const taskSeed = [
  {
    title: "ERD & Normalisasi 3NF Sistem Akademik",
    courseId: "432-241-107",
    submittedAt: "Google Classroom",
    deadline: "2026-12-11T23:59:00+07:00",
    description:
      "Rancang ERD untuk kasus sistem akademik, normalisasi hingga 3NF, lalu kumpulkan berkas PDF dan SQL.",
  },
  {
    title: "Implementasi Sorting & Searching",
    courseId: "432-241-106",
    submittedAt: "EL | MST-305 / Google Drive",
    deadline: "2026-12-09T17:00:00+07:00",
    description:
      "Buat program yang mengimplementasikan merge sort dan binary search, sertakan analisis kompleksitasnya.",
  },
  {
    title: "Resume Arsitektur Set Instruksi",
    courseId: "432-241-104",
    submittedAt: "Google Classroom",
    deadline: "2026-12-14T23:59:00+07:00",
    description:
      "Rangkum perbedaan RISC dan CISC beserta contoh penerapannya pada prosesor modern.",
  },
  {
    title: "Analisis Studi Kasus Etika Profesi",
    courseId: "432-241-101",
    submittedAt: "Google Classroom",
    deadline: "2026-12-18T23:59:00+07:00",
    description:
      "Pilih satu kasus pelanggaran etika di bidang TI, analisis dampak dan langkah pencegahannya.",
  },
];

export const expenseSeed = [
  {
    date: "2026-12-02",
    description: "Spidol Whiteboard & Penghapus Lab",
    amount: 35000,
    category: "ATK",
    recordedBy: "ALEXA",
  },
  {
    date: "2026-12-04",
    description: "Print Modul Praktikum SBD",
    amount: 20000,
    category: "AKADEMIK",
    recordedBy: "NIKITA",
  },
];

export const activitySeed = [
  {
    title: "Lab Arsitektur Komputer",
    caption: "Praktikum mikrokontroler & perakitan logika digital bersama PJ Bagas dan Fadhel.",
    displayDate: "14/11",
    color: "#BEF264",
  },
  {
    title: "Bedah Kode Algoritma",
    caption: "Sesi peer-coding persiapan UTS Algoritma & Pemrograman di ruang lab.",
    displayDate: "22/11",
    color: "#6CD3F7",
  },
  {
    title: "First Gathering TI-1C",
    caption: "Foto bersama 25 mahasiswa TRK 26 seusai rapat struktur kelas perdana.",
    displayDate: "01/12",
    color: "#FDA4AF",
  },
];

export type TeamBatchSeed = {
  title: string;
  courseId: string | null;
  description: string;
  generationMode: "random" | "balanced_gender" | "manual";
  authorNickname: string;
  groups: {
    name: string;
    leaderNickname: string | null;
    memberNicknames: string[];
  }[];
};

export const teamBatchSeed: TeamBatchSeed[] = [
  {
    title: "Proyek Akhir Sistem Basis Data",
    courseId: "432-241-107",
    description:
      "Pembagian kelompok proyek akhir SBD. Setiap kelompok mengerjakan satu studi kasus normalisasi hingga implementasi.",
    generationMode: "balanced_gender",
    authorNickname: "ARKHAN",
    groups: [
      {
        name: "Kelompok 1",
        leaderNickname: "JABRIEL",
        memberNicknames: ["JABRIEL", "ALEXA", "ARDAN", "INAYAH"],
      },
      {
        name: "Kelompok 2",
        leaderNickname: "FAUZAN",
        memberNicknames: ["FAUZAN", "CIVILIA", "DAMAR", "NAJWA"],
      },
      {
        name: "Kelompok 3",
        leaderNickname: "WILDAN",
        memberNicknames: ["WILDAN", "CALLYSTA", "ARKHAN", "NIKITA"],
      },
      {
        name: "Kelompok 4",
        leaderNickname: "BAGAS",
        memberNicknames: ["BAGAS", "NADYA", "DIMAS", "RAFI"],
      },
    ],
  },
];
