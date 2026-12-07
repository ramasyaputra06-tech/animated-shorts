# Segel Naga (lanjutan "Hadiah Kotak Kayu"): paket untuk Eps 2 dan seterusnya

Zip ini berisi proyek Eps 1 "Hadiah Kotak Kayu" lengkap (mesin, set rumah keluarga Lin, karakter, naskah dan kamera) **plus semua perbaikan terbaru**. Dengan ini Eps 2 memakai **karakter dan set yang sama persis**.
Pasang juga skill **stickman-3d-shorts** (file `stickman-3d-shorts-ringan.skill`) di akun ini.

## Cara mulai di sesi baru
1. Unggah zip ini ke sesi baru.
2. Tempel pesan berikut:

```
/stickman-3d-shorts Lanjutkan serial "Segel Naga" (lanjutan Hadiah Kotak Kayu). Ekstrak zip yang saya unggah, lalu baca LANJUTKAN-DI-AKUN-LAIN.md, Segel-Naga-Alur-Cerita.md dan Referensi-Karakter-Segel-Naga.jpg dulu.
Buat Eps 2 di proyek yang sama (project/). Pakai karakter, baju, wajah dan set yang sudah ada, jangan buat ulang dan jangan diubah. Tokoh baru (Bibi Rong, Perdana Menteri Gao, Kaisar) dibuat dengan gaya yang sama.
Aturan: balas dalam bahasa Indonesia, zona waktu WITA. Semua karakter original, tidak ada yang tembus atau melayang (jalankan QA ground & reach). Jangan render tanpa izin saya, tunjukkan gambar diam/naskah dulu. Kalau saya minta naskah, sertakan juga perintah render GPU laptop dalam satu blok copy. Subtitle gaya B, ukuran sedang, di tengah. Suara: suara ElevenLabs saya, file saya unggah terpisah.
```

## Isi zip
| file/folder | isi |
|---|---|
| `project/` | Proyek three.js Eps 1 lengkap. |
| `project/characters/stickmanCanvas.js` | **Tampilan semua karakter** (`OUTFIT`: chenyu, linxue, nenek, linhao, general, soldier, plus tamu/ipar lewat `guestOutfit`). Jangan diubah, supaya karakternya tetap sama. |
| `project/characters/stickman3d.js` | Rig 3D: jalan, bicara, anggukan, memegang tangan. |
| `project/world/mansion.js` | Set rumah keluarga Lin: halaman, aula, meja hadiah, meja bundar, gerbang, lampion, spanduk ulang tahun Nenek. |
| `project/story/build.py` | Naskah kamera dan gerak Eps 1, untuk contoh posisi dan tempat. Membuat `shots.json`. |
| `vo/script.txt`, `vo/words.json` | Naskah Eps 1 dan waktu tiap kata. Hanya teks, tanpa rekaman suara. |
| `Segel-Naga-Alur-Cerita.md` | **Rencana 10 episode**: tokoh, benang merah petunjuk, dan akhir menggantung tiap episode. |
| `hook.json`, `Cover-Hadiah-Kotak-Kayu.jpg`, `Judul-Caption-Upload.txt` | Hook, cover, judul dan caption Eps 1, sebagai acuan gaya. |
| `Referensi-Karakter-Segel-Naga.jpg` | Lembar referensi wajah dan baju semua tokoh. |

Rekaman suara dan video Eps 1 **tidak disertakan** (suara pribadi Anda, file besar).

## Tokoh (nama di kode → tokoh)
- `chenyu`: **Chen Yu**, menantu "miskin" yang sebenarnya pangeran menyamar. Jubah biru keabuan bertambal, sanggul.
- `linxue`: **Lin Xue**, istrinya, lembut tapi berani. Baju putih-pink bermotif bunga.
- `nenek`: **Nenek Lin**, kepala keluarga yang menyimpan rahasia besar. Jubah merah, rambut putih, duduk di kursi kehormatan.
- `linhao`: **Lin Hao**, sepupu yang iri. Jubah ungu dan emas, mahkota kecil. Di Eps 1 cangkirnya jatuh.
- `general`: **Jenderal Wei**, panglima kerajaan yang setia pada Chen Yu. Zirah perak, helm berjambul merah, kumis.
- `s0–s5`: prajurit Jenderal Wei. `g0–g9`: tamu dan ipar yang pamer hadiah (giok, emas batangan, sutra).
- **Belum ada di proyek, dibuat nanti:** Bibi Rong (juru masak, sebenarnya pengkhianat), Perdana Menteri Gao (dalang), Kaisar. Set baru: aula istana, penjara, lapangan eksekusi.

## Cerita sampai Eps 1 (sudah tayang)
Chen Yu sudah tiga tahun tinggal di rumah keluarga istrinya, Lin Xue: mencuci, memasak, dan diam saat dihina. Di pesta ulang tahun Nenek, para ipar pamer hadiah mahal, sementara Chen Yu membawa kotak kayu tua. Lin Hao menertawakannya dan Nenek bahkan tak mau menyentuhnya. Hanya Lin Xue yang tetap menggenggam tangannya. Lalu Jenderal Wei datang bersama pasukannya, berjalan melewati semua orang, dan membuka kotak itu. Di dalamnya ada **Segel Naga** milik keluarga Kaisar. Jenderal berlutut: *"Hamba menghadap, Pangeran."* Cangkir Lin Hao jatuh, dan Nenek gemetar. Chen Yu berkata: *"Aku cuma ingin tahu, siapa yang menyayangiku tanpa gelar."*

## Catatan penting untuk Eps 2
- Eps 1 yang sudah tayang **belum memuat** panah hitam dari atap dan Bibi Rong, yang ada di rencana alur. Jadi Eps 2 sebaiknya dibuka dengan rangkuman "Sebelumnya…" selama 3 detik, lalu **panah hitam melesat dari atap dan menancap di kotak kayu**, lalu lanjut sesuai alur Eps 2 di `Segel-Naga-Alur-Cerita.md`.
- **Bibi Rong** perlu diperkenalkan di Eps 2 (misalnya sedang menuang teh di latar belakang), karena di alur ia harus selalu terlihat di latar sejak awal.
- Tanda lahir bulan sabit di pergelangan Lin Xue ditanam di Eps 2, terlihat saat Chen Yu menggenggam tangannya.

## Gaya serial (pertahankan)
- 1080×1920, 60 fps, sekitar 75–90 detik, drama kerajaan China, narator bahasa Indonesia (suara ElevenLabs pemilik).
- Subtitle gaya B, ukuran sedang, di tengah, kata kunci berwarna. Hook frame-0 dan cover memakai label "EPS n".
- Tiap episode diakhiri dengan akhir menggantung dan pertanyaan ("Tulis tebakanmu 👇"), plus ajakan follow.
- Tidak ada yang tembus atau melayang. QA `ground`/`reach`/`cam`/`occl` dan motion QA harus bersih sebelum render.
- Tidak render tanpa izin: naskah, lalu gambar diam, lalu izin, baru render.

## Catatan teknis
- Ubah cerita di `project/story/build.py`, lalu jalankan `cd project/story && python3 build.py`. Untuk Eps 2, ganti `vo/script.txt` dan `vo/words.json` dengan milik Eps 2.
- Gambar diam, QA dan render memakai skrip di skill (`scripts/stills.sh`, `scripts/qa.sh`, `scripts/motion.sh`, `scripts/render.sh`, `scripts/make_laptop_pack.py`).
- Pembaruan terbaru sudah terpasang dan dicek:
  - anggukan halus hanya di kata penting;
  - pegangan tangan benar-benar menempel (badan ikut condong, telapak menggenggam);
  - tanah dan jalan tidak tembus;
  - kotak kayu dipegang di sisinya dan diletakkan tanpa berputar;
  - tutup kotak dibuka lalu jatuh terbuka sendiri;
  - tangan tidak "terbang" setelah pergantian adegan;
  - QA `ground` dan `reach`.

  Hasil QA Eps 1: semua bersih.
