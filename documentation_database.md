# Dokumentasi Database Jawara CBT Online

Dokumentasi ini menjelaskan struktur database untuk sistem Ujian Berbasis Komputer (CBT).

---

## 1. Manajemen Pengguna (User Management)

Bagian ini menangani data siapa saja yang bisa masuk ke dalam sistem (Siswa, Guru, Manager).

### Tabel: `auth.users`

_Tabel Sistem (Supabase)_

- **Deskripsi**: Ini adalah tabel inti dari sistem keamanan. Menyimpan data login rahasia.
- **Fungsi**: Menyimpan email, password (yang diacak/dienkripsi), dan ID unik pengguna.
- **Analogi**: Seperti data kependudukan (KTP) di server pusat yang mencatat siapa warga yang sah.

### Tabel: `profiles`

_Biodata Pengguna_

- **Deskripsi**: Menyimpan informasi pribadi yang bisa dilihat atau diedit pengguna.
- **Kolom Penting**:
  - `name`: Nama lengkap (Contoh: "Budi Santoso").
  - `gender`: Jenis kelamin.
  - `photo_url`: Link foto profil.
- **Hubungan**: Terhubung langsung ke `auth.users`. Setiap satu akun login pasti punya satu profil data diri.
- **Contoh Penggunaan**: Saat Budi mendaftar aplikasi, sistem membuat akun login di `auth.users` dan secara otomatis membuat biodata kosong di `profiles` untuk diisi Budi.

---

## 2. Hak Akses & Peran (Roles & Permission)

Sistem ini menggunakan konsep **RBAC (Role-Based Access Control)**. Artinya, apa yang boleh dilakukan seseorang bergantung pada "Jabatan" (Role) mereka.

### Tabel Utama

1. **`roles`**: Daftar jabatan yang tersedia.
   - _Contoh_: "Manager", "Teacher" (Guru), "Student" (Siswa).
2. **`permissions`**: Daftar izin spesifik/tindakan yang boleh dilakukan.
   - _Contoh_: `create_exam` (Bikin Ujian), `view_score` (Lihat Nilai), `join_class` (Masuk Kelas).

### Tabel Penghubung (Assignment)

- **`user_roles`**: Surat Keputusan Jabatan. Tabel ini mencatat user mana menjabat sebagai apa.
  - _Contoh_: "User Ahmad" ditetapkan sebagai "Teacher".
- **`role_permissions`**: Deskripsi Pekerjaan (Jobdesk). Tabel ini mencatat jabatan X boleh melakukan apa saja.
  - _Contoh_: Jabatan "Teacher" diberikan izin `create_exam` dan `grade_student`.
- **`user_permissions`**: Izin Khusus. Memberikan izin spesial ke satu orang tanpa mengubah jabatannya (Jarang dipakai, tapi ada untuk fleksibilitas).

**Skenario**:
Pak Ahmad login. Sistem mengecek di `user_roles`, ternyata dia "Teacher". Sistem mengecek `role_permissions`, ternyata "Teacher" boleh `create_exam`. Maka tombol "Buat Ujian Baru" akan muncul di layar Pak Ahmad.

---

## 3. Struktur Sekolah (Academic Structure)

Mengatur bagaimana pelajaran dan kelas diorganisir.

### Tabel: `class_rooms`

_Ruang Kelas Virtual_

- **Deskripsi**: Mewakili satu rombongan belajar.
- **Kolom Penting**: `name` (Misal: "XII IPA 1"), `grade` (Tingkat: 12).
- **Contoh**: Admin membuat kelas baru di awal tahun ajaran.

### Tabel: `topics`

_Kelompok Mapel / Jurusan_

- **Deskripsi**: Kategori besar untuk mengelompokkan mata pelajaran.
- **Contoh**: "Saintek", "Bahasa", atau "Muatan Lokal".

### Tabel: `subjects`

_Mata Pelajaran_

- **Deskripsi**: Pelajaran spesifik yang diajarkan.
- **Kolom Penting**:
  - `name`: Nama pelajaran (Misal: "Fisika Dasar").
  - `teacher_id`: Siapa guru penanggung jawabnya.
  - `topic_id`: Masuk ke kategori apa (Misal: Saintek).
- **Contoh**: Bu Susi membuat mata pelajaran "Biologi" untuk semester ini.

---

## 4. Pendaftaran & Jadwal (Enrollment)

Bagian ini menghubungkan Siswa, Kelas, dan Pelajaran.

### Tabel: `class_students`

_Daftar Siswa di Kelas_

- **Fungsi**: Mencatat siswa siapa saja yang masuk ke kelas mana.
- **Contoh**: Budi (Student) didaftarkan masuk ke kelas "XII IPA 1".
- **Fitur Tambahan**: Ada kolom `rapport` untuk menyimpan ringkasan nilai komulatif siswa di kelas tersebut.

### Tabel: `class_subjects`

_Jadwal Pelajaran Kelas_

- **Fungsi**: Menentukan pelajaran apa saja yang diajarkan di suatu kelas.
- **Contoh**: Kelas "XII IPA 1" dihubungkan dengan pelajaran "Fisika" dan "Biologi". Ini memastikan siswa IPA 1 tidak melihat soal ujian Ekonomi (jika tidak dihubungkan).

---

## 5. Pelaksanaan Ujian (Examination System)

Inti fungsionalitas aplikasi CBT.

### Tabel: `subject_exams`

_Lembar Ujian_

- **Deskripsi**: Satu sesi ujian untuk satu mata pelajaran.
- **Kolom Penting**:
  - `started_at`: Kapan ujian mulai bisa diakses.
  - `ended_at`: Kapan ujian ditutup.
- **Contoh**: Bu Susi membuat ujian "Ulangan Harian Bab Sel" yang dijadwalkan besok jam 08.00 - 10.00.

### Tabel: `exam_questions`

_Butir Soal_

- **Deskripsi**: Pertanyaan-pertanyaan yang ada di dalam ujian.
- **Kolom Penting**:
  - `type`: Jenis soal (Pilihan Ganda, Essay, dsb).
  - `points`: Berapa nilai yang didapat jika benar.
- **Contoh**: Soal No 1: "Bagian sel yang berfungsi sebagai respirasi adalah...", Bobot: 10 poin.

### Tabel: `question_options`

_Pilihan Jawaban (PG)_

- **Deskripsi**: Opsi A, B, C, D, E untuk soal pilihan ganda.
- **Kolom Penting**: `is_correct` (True/False). Hanya satu opsi yang boleh bernilai True.
- **Contoh**:
  - Opsi A: Mitokondria (is_correct: True)
  - Opsi B: Ribosom
  - Opsi C: Inti Sel

---

## 6. Penilaian & Riwayat (Grading & History)

Mencatat hasil kerja siswa.

### Tabel: `exam_attempts`

_Sesi Pengerjaan Siswa_

- **Deskripsi**: Saat siswa mengklik "Mulai Ujian", data ini dibuat.
- **Fungsi**: Melacak status (sedang mengerjakan/selesai), jumlah soal yang sudah dijawab, dan skor akhir.
- **Kolom Penting**: `is_completed` (Menandakan siswa sudah klik tombol Selesai/Submit).

### Tabel: `question_answers`

_Lembar Jawaban Siswa_

- **Deskripsi**: Menyimpan jawaban siswa untuk setiap nomor soal.
- **Fungsi**: Sistem mencocokkan jawaban siswa di sini dengan kunci jawaban, lalu menyimpan poin yang didapat.
- **Contoh**:
  - Budi menjawab Soal No 1 dengan memilih "Mitokondria".
  - Sistem mengecek kunci -> Benar.
  - Sistem menyimpan: `points_earned: 10`.

---

## Rangkuman Alur Kerja (Summary Workflow)

1. **Admin/Manager** membuat **Class** (Kelas) dan **User** (Siswa/Guru).
2. **Guru** membuat **Subject** (Mapel) dan **Exam** (Ujian) berisi **Questions** (Soal).
3. **Admin** mendaftarkan **Student** (Siswa) ke **Class**.
4. **Student** login, melihat daftar ujian yang tersedia untuk kelasnya.
5. **Student** mengerjakan ujian -> Terbentuk **Exam Attempt**.
6. Setiap jawaban disimpan di **Question Answers**.
7. Saat selesai, skor dihitung dan bisa dilihat oleh Guru maupun Siswa.
