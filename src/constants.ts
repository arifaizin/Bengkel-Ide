import type { FormState, IdeaKind, RingKind } from "./types";

export const APP_NAME = "Krearive Bengkel Ide";
export const STORAGE_KEY = "krearive-bengkel-ide-v1";
export const FIGMA_MAKE = "https://www.figma.com/make/";
export const H48 = 48 * 3600 * 1000;

export const TYPE_LABELS: Record<IdeaKind, string> = {
  jasa: "Jasa",
  produk: "Produk digital",
  aplikasi: "Aplikasi",
};

export const RING_LABELS: Record<RingKind, string> = {
  kontak: "Kenal langsung",
  komunitas: "Komunitas & grup",
  follower: "Follower",
};

export const SCORE_KEYS: Array<[keyof NonNullable<import("./types").IdeaScores>, string]> = [
  ["mendesak", "Urgen"],
  ["cocok", "Cocok"],
  ["dekat", "Dekat"],
  ["hemat", "Hemat"],
  ["cepat", "Cepat"],
];

export const STATUS_LABELS = ["Belum", "Dikirim", "Booking", "Dibayar ✓"] as const;

export const MIX_LABELS: Record<string, string> = {
  campur: "4 jasa, 3 produk, 3 aplikasi",
  jasa: "5 jasa, 3 produk, 2 aplikasi",
  produk: "3 jasa, 5 produk, 2 aplikasi",
  aplikasi: "3 jasa, 2 produk, 5 aplikasi",
};

export const SKILLS = [
  "Desain grafis",
  "Edit video",
  "Foto produk",
  "Bikin konten",
  "Admin medsos",
  "Ngoding web",
  "Bikin aplikasi",
  "Excel / Sheets",
  "Servis HP & laptop",
  "Instal software",
  "Servis motor",
  "Kelistrikan",
  "Las",
  "Gambar teknik / CAD",
  "Masak & kue",
  "Bahasa Inggris",
  "Mengajar / les",
  "Akuntansi dasar",
  "Jualan online",
  "Musik",
];

export const CIRCLES = [
  "Keluarga besar",
  "Teman sekelas / angkatan",
  "Organisasi & kepanitiaan",
  "Ekskul & komunitas hobi",
  "Tetangga & RT",
  "Tempat ibadah",
  "Tempat PKL / magang / kerja",
  "Klub olahraga",
  "Komunitas game",
  "Alumni",
  "Usaha keluarga & pelanggannya",
  "Grup jual-beli lokal",
];

export const FREE_FIELDS: Array<["jajan" | "kuota" | "transport", string]> = [
  ["jajan", "Uang jajan"],
  ["kuota", "Kuota internet"],
  ["transport", "Transport"],
];

export const CHAT_ITEMS: Array<[string, string, string]> = [
  [
    "presell",
    "Pesan pra-jual",
    "Personal, ada harga, kuota jujur, link Figma Make, diakhiri “Mau?”",
  ],
  [
    "referral",
    "Minta rekomendasi",
    "Kirim setelah dia membalas, apa pun jawabannya.",
  ],
  ["followup", "Sapa lagi", "24 jam kemudian kalau belum dibalas."],
  ["listen", "Dengarkan dulu", ""],
  ["offer", "Tawarkan", ""],
  ["close", "Ajak bayar", ""],
];

export const BUDGET_OPTIONS = [
  "Rp0, pakai yang sudah ada",
  "Sampai Rp100 ribu",
  "Rp100–500 ribu",
  "Lebih dari Rp500 ribu",
];

export const HOURS_OPTIONS = [
  "Kurang dari 3 jam",
  "3–7 jam",
  "7–14 jam",
  "Lebih dari 14 jam",
];

export const MIX_OPTIONS: Array<[string, string]> = [
  ["campur", "Campur: jasa, produk digital, aplikasi"],
  ["jasa", "Lebih banyak jasa"],
  ["produk", "Lebih banyak produk digital"],
  ["aplikasi", "Lebih banyak aplikasi"],
];

export const RESEARCH_HINT =
  "Tempel di AI yang bisa mencari di internet dengan fitur pencarian web aktif (misalnya Gemini Deep Research). Cek link sumbernya sebelum percaya angkanya.";

export const EXAMPLES: Array<{ label: string; form: FormState }> = [
  {
    label: "Desain & konten",
    form: {
      skills: "Desain grafis, Edit video, Foto produk, Canva, CapCut",
      help: "Bikin poster acara, edit video tugas, desain undangan ulang tahun adik",
      tools: "HP dengan kamera lumayan, laptop pinjaman, ring light kecil",
      learning: "Motion graphic dan copywriting",
      interest: "Konten TikTok, kuliner, desain",
      annoy: "Dimintai desain gratis terus oleh banyak orang",
      complaints:
        "Ibu-ibu yang jualan kue di grup RT fotonya gelap dan tidak menarik; warung bakso dekat rumah tidak punya daftar menu yang rapi; panitia acara repot bikin feed Instagram tiap minggu",
      notfound: "Template feed acara yang gampang diedit di HP dan murah",
      buyer:
        "Penjual kue di grup RT, pemilik warung sekitar rumah, panitia acara",
      buyerWhy:
        "Tidak bisa desain, tidak sempat, ingin dagangannya terlihat lebih menarik",
      contacts: "312",
      waGroups: "9",
      fIg: "640",
      fTt: "1200",
      fYt: "",
      fOther: "",
      circles: [
        "Keluarga besar",
        "Teman sekelas / angkatan",
        "Organisasi & kepanitiaan",
        "Tetangga & RT",
        "Usaha keluarga & pelanggannya",
      ],
      circleNote:
        "Grup RT 80 anggota, banyak yang jualan dari rumah; grup kelas 36 orang; ibu punya usaha katering dengan pelanggan tetap",
      budget: "Rp0, pakai yang sudah ada",
      hours: "3–7 jam",
      mix: "campur",
    },
  },
  {
    label: "Servis motor",
    form: {
      skills: "Servis motor, Kelistrikan, ganti oli, setel rantai",
      help: "Motor mogok, lampu mati, minta dicek sebelum mudik",
      tools: "Kunci set lengkap, multimeter, motor sendiri",
      learning: "Motor injeksi dan scanner",
      interest: "Modifikasi motor, touring",
      annoy: "Antre bengkel lama sekali tiap Sabtu",
      complaints:
        "Teman malas servis rutin karena antre; tetangga tidak tahu kapan harus ganti oli; driver ojol di pangkalan rugi waktu kalau motornya rusak",
      notfound:
        "Pengingat jadwal servis yang gampang dan jasa servis yang mau datang ke rumah",
      buyer:
        "Driver ojol di pangkalan dekat rumah, teman yang bawa motor, tetangga",
      buyerWhy:
        "Tidak mau kehilangan waktu kerja, takut dibohongi bengkel, butuh cepat",
      contacts: "420",
      waGroups: "6",
      fIg: "150",
      fTt: "80",
      fYt: "",
      fOther: "",
      circles: [
        "Keluarga besar",
        "Teman sekelas / angkatan",
        "Tetangga & RT",
        "Klub olahraga",
        "Tempat PKL / magang / kerja",
      ],
      circleNote:
        "Klub motor 40 anggota; pangkalan ojol 15 driver di ujung gang; bengkel tempat magang",
      budget: "Sampai Rp100 ribu",
      hours: "7–14 jam",
      mix: "jasa",
    },
  },
  {
    label: "Excel & keuangan",
    form: {
      skills: "Excel / Sheets, Akuntansi dasar, Python dasar, presentasi",
      help: "Bikin rumus Excel, merapikan laporan keuangan organisasi, mengajari statistik",
      tools: "Laptop, internet rumah",
      learning: "Vibe coding dan dashboard",
      interest: "Keuangan pribadi, UMKM, produktivitas",
      annoy: "Catatan bendahara organisasi selalu berantakan di akhir periode",
      complaints:
        "Ibu yang jualan katering tidak tahu untung bersihnya; bendahara organisasi pusing bikin laporan pertanggungjawaban; teman bingung mengatur uang saku bulanan",
      notfound:
        "Template laporan keuangan organisasi yang sederhana dan berbahasa Indonesia",
      buyer:
        "Bendahara organisasi dan kepanitiaan, pemilik usaha kecil di sekitar rumah, teman yang baru mulai jualan",
      buyerWhy:
        "Takut salah hitung, butuh laporan rapi dengan cepat, tidak paham rumus",
      contacts: "540",
      waGroups: "14",
      fIg: "910",
      fTt: "",
      fYt: "",
      fOther: "230",
      circles: [
        "Teman sekelas / angkatan",
        "Organisasi & kepanitiaan",
        "Tempat ibadah",
        "Alumni",
        "Usaha keluarga & pelanggannya",
      ],
      circleNote:
        "12 bendahara organisasi yang saling kenal; grup pengajian 60 orang; ibu punya katering dengan 50 pelanggan",
      budget: "Rp0, pakai yang sudah ada",
      hours: "3–7 jam",
      mix: "campur",
    },
  },
];
