/* ============================================================
   DATA DIVISI PROGRAMMING — KSL UNG / SINERGI 2026
   ------------------------------------------------------------
   Semua data anggota dan quiz ada di file ini.
   Mau ganti nama, foto, batch, bio, link grup, atau menambah soal? Edit di sini.
   ============================================================ */

const SITE = {
  groupUrl: "https://chat.whatsapp.com/HIM2NyYCukfCs7pLT7WhAy?s=cl&p=a&iam=2",
  creator: "Gifar",
  instagram: "https://www.instagram.com/gyfrrr21?dmpr=bXRkcDQ0OTZ1aG4y",
  year: "2026",
};

/* ------------------------------------------------------------
   CARA MENAMBAH ANGGOTA
   ------------------------------------------------------------
   1. Copy salah satu object di bawah, lalu tempel di akhir daftar.
   2. Ganti id (huruf kecil, tanpa spasi), name, full, dan role.
   3. Simpan foto ke: assets/img/members/nama-file.webp
      Rasio foto yang paling pas: 4:5 (contoh 480 x 600 px).
   4. Kalau anggota itu pengurus, tambahkan: lead: true
   5. Isi batch dengan 14 atau 15 (opsional, muncul di popup profil).
   6. Ganti bio kalau mau kalimat popup profilnya beda.
   7. Jumlah anggota di hero, roster, dan halaman join otomatis ikut.
   ------------------------------------------------------------ */

const MEMBERS = [
  {
    id: "thyo",
    name: "Thyo",
    full: "Moh. Radithyo Surya",
    role: "Ketua Divisi",
    batch: "14",
    lead: true,
    photo: "assets/img/members/thyo-lead.webp",
    alt: "Thyo, Ketua Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "aan",
    name: "Aan",
    full: "Moh. Rahmansyah Tilolango",
    role: "Sekretaris Divisi",
    batch: "14",
    lead: true,
    photo: "assets/img/members/aan-lead.webp",
    alt: "Aan, Sekretaris Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  }, 
  {
    id: "ain",
    name: "Ain",
    full: "Nurain Pratiwi",
    role: "Anggota",
    batch: "14",
    photo: "assets/img/members/ain.webp",
    alt: "Ain, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "gifar",
    name: "Gifar",
    full: "Muhammad Ghazi Al-Ghifari Luneto",
    role: "Anggota dan Pembuat WEB INI😁",
    batch: "15",
    photo: "assets/img/members/gifar.webp",
    alt: "Gifar, anggota Divisi Programming KSL UNG.",
    bio: "Info mabar ml yang gacor gacor. 😁😁",
  },
  {
    id: "said",
    name: "Said",
    full: "Said Katili",
    role: "Anggota",
    batch: "14",
    photo: "assets/img/members/said.webp",
    alt: "Iman, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "ryan",
    name: "Ryan",
    full: "Moh. Adryansyah Hinta",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/ryan.webp",
    alt: "Ryan, anggota Divisi Programming KSL UNG.",
    bio: "Talk is cheap, Show me the code.",
  },
  {
    id: "nando",
    name: "Nando",
    full: "Fernando Saputra Katili",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/nando.webp",
    alt: "Nando, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "asriwati",
    name: "OU",
    full: "Asriwati Bahu",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/asriwati.webp",
    alt: "Asriwati, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "difta",
    name: "Dita",
    full: "Difta",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/difta.webp",
    alt: "Difta, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "rafli",
    name: "Rafli",
    full: "Rafli Massi",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/rafli.webp",
    alt: "Rafli, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "faiz",
    name: "Faiz",
    full: "Mohamad Faiz H. Ali",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/faiz.webp",
    alt: "Faiz, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "syafiq",
    name: "Syafiq",
    full: "Muh. Syafiq A.R Dillo",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/syafiq.webp",
    alt: "Syafiq, anggota Divisi Programming KSL UNG.",
    bio: "Bawang kok ngoding.",
  },
  {
    id: "andri",
    name: "Andri",
    full: "Andri Eno",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/andri.webp",
    alt: "Andri, anggota Divisi Programming KSL UNG.",
    bio: "Masih boleh mo ubah ini?😁.",
  },
  {
    id: "fathan",
    name: "Fathan",
    full: "Alifathan Ridho Kiayi",
    role: "Anggota",
    batch: "15",
    photo: "assets/img/members/fathan.webp",
    alt: "Fathan, anggota Divisi Programming KSL UNG.",
    bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  },
  {
    id: "alud",
    name: "Alud",
    full: "Muhamad Aludriyansyah Dunggio",
    role: "Anggota",
    batch: "16",
    photo: "assets/img/members/alud.webp",
    alt: "Alud, anggota Divisi Programming KSL UNG.",
    bio: "ordinary with backstories.",
  },
  {
    id: "akbar",
    name: "Akbar",
    full: "Moh. Akbar Kamah",
    role: "Anggota",
    batch: "16",
    photo: "assets/img/members/akbar.webp",
    alt: "Akbar, anggota Divisi Programming KSL UNG.",
    bio: "building things, one line at a time.",
  },
  {
    id: "kiraj",
    name: "Kiraj",
    full: "Mohamad Kiraj Lahabu",
    role: "Anggota",
    batch: "16",
    photo: "assets/img/members/kiraj.webp",
    alt: "Kiraj, anggota Divisi Programming KSL UNG.",
    bio: "Orang yang mungkin anda kenal 🤔",
  },

  /* --- CONTOH TAMBAH ANGGOTA BARU ---
     Hapus tanda // di bawah, lalu isi datanya.

  // {
  //   id: "nama-baru",
  //   name: "Nama Panggilan",
  //   full: "Nama Lengkap",
  //   role: "Anggota",
  //   batch: 14,
  //   photo: "assets/img/members/nama-baru.webp",
  //   alt: "Nama Panggilan, anggota Divisi Programming KSL UNG.",
  //   bio: "Kenalan langsung di grup WhatsApp divisi. Tanya apa saja — dari materi sampai error yang bikin pusing.",
  // },
  */
];

/* ------------------------------------------------------------
   CARA MENAMBAH SOAL QUIZ
   ------------------------------------------------------------
   Ada 3 jenis soal yang bisa dipakai:

   1. SOAL WAJAH ANGGOTA
      { type: "face", member: "id-anggota" }
      Foto diambil otomatis dari data MEMBERS.

   2. SOAL KODE / PROGRAMMING
      {
        type: "code",
        prompt: "Pertanyaan...",
        code: "kode atau terminal (opsional)",
        options: ["A", "B", "C", "D"],
        answer: 0, // 0 = pilihan pertama, 1 = pilihan kedua, dst.
        explain: "Pembahasan singkat."
      }

   3. SOAL TEKS BIASA (tanpa blok kode)
      {
        type: "text",
        prompt: "Siapa pembuat website ini?",
        note: "Petunjuk tambahan (opsional).",
        options: ["Gifar", "Thyo", "Aan", "Lainnya"],
        answer: 0,
        explain: "Pembahasan singkat."
      }

   Jumlah soal, skor, persentase, dan rank otomatis menyesuaikan.
   ------------------------------------------------------------ */
const QUIZ = [
  { type: "face", member: "asriwati" },
  {
    type: "code",
    prompt: "Perintah apa yang dipakai untuk melihat isi direktori di Linux?",
    code: "$ ___\nanggota/   kegiatan/   README.md",
    options: ["ls", "cd", "pwd", "rm"],
    answer: 0,
    explain: "`ls` menampilkan isi direktori. `cd` untuk pindah folder, `pwd` untuk melihat lokasi sekarang, dan `rm` untuk menghapus.",
  },
  { type: "face", member: "gifar" },
  { type: "face", member: "fathan" },
  {
    type: "code",
    prompt: "Berapa hasil yang dicetak program C++ ini?",
    code: "int hasil = 2 + 3 * 4;\ncout << hasil;",
    options: ["20", "14", "24", "9"],
    answer: 1,
    explain: "Perkalian dijalankan lebih dulu: 3 * 4 = 12, lalu 2 + 12 = 14.",
  },
  {
    type: "code",
    prompt: "KSL adalah singkatan dari...",
    options: ["Kelompok Studi Linux", "Komunitas Sistem Lokal", "Kelas Server Linux", "Kelompok Siswa Lanjutan"],
    answer: 0,
    explain: "KSL = Kelompok Studi Linux, organisasi tempat Divisi Programming bernaung.",
  },
  { type: "face", member: "syafiq" },
  {
    type: "code",
    prompt: "Perintah Git mana yang menyimpan perubahan beserta pesannya?",
    code: '$ git ___ -m "tambah halaman quiz"',
    options: ["commit", "push", "clone", "status"],
    answer: 0,
    explain: "`git commit -m` menyimpan perubahan ke riwayat repository. `git push` mengirimnya ke remote.",
  },
  { type: "face", member: "thyo" },
  { type: "face", member: "aan" },
  {
    type: "text",
    prompt: "Siapa yang membuat website ini?",
    note: "Website ini dibuat oleh salah satu anggota Divisi Programming KSL UNG. Cek bagian paling bawah halaman kalau belum tahu.",
    options: ["Gifar", "Thyo", "Aan", "Linus Torvalds"],
    answer: 0,
    explain: "Website ini dibuat oleh Gifar, anggota Divisi Programming KSL UNG. Instagram-nya: @gyfrrr21.",
  },
];

/* Rank memakai persentase, jadi tetap benar walaupun kamu menambah soal.
   ratio: 1 = harus sempurna, 0.8 = minimal 80% benar, dst. */
const RANKS = [
  {
    ratio: 1,
    title: "Sobat Linux Sejati",
    msg: "Sempurna. Kamu resmi jadi orang yang wajib ditanya kalau ada yang bingung.",
  },
  {
    ratio: 0.8,
    title: "Calon Maintainer",
    msg: "Keren. Tinggal satu-dua commit lagi buat naik level.",
  },
  {
    ratio: 0.5,
    title: "Masih Warming Up",
    msg: "Lumayan. Kenalan lagi sama roster, lalu coba sekali lagi.",
  },
  {
    ratio: 0,
    title: "Baru Install Linux",
    msg: "Nggak apa-apa, semua juga mulai dari `sudo apt update`. Coba lagi, ya.",
  },
];
