# Q-Learning Interactive

Sebuah halaman web interaktif yang menjelaskan dan mendemonstrasikan algoritma Q-Learning menggunakan simulasi GridWorld 5x5.

## Isi Proyek

- `index.html` - struktur halaman dan UI.
- `script.js` - logika Q-Learning, rendering grid, kontrol interaktif, dan pembaruan Q-Table.

## Fitur

- Tampilan interaktif dengan simulasi agent bergerak di GridWorld.
- Kontrol parameter: learning rate, discount factor, epsilon, dan kecepatan.
- Tombol untuk memulai/pause/reset pelatihan, reset Q-table, dan randomize obstacles.
- Menampilkan status episode dan langkah.

## Penjelasan Algoritma Q-Learning

Q-Learning adalah algoritma Reinforcement Learning yang mempelajari nilai tindakan terbaik tanpa memerlukan model environment.

- Agent mengamati state saat ini dan memilih tindakan (action) berdasarkan Q-Table.
- Setiap tindakan menghasilkan reward dan state baru.
- Q-Table diperbarui menggunakan persamaan Bellman:

  ```text
  Q(s,a) ← Q(s,a) + α [ r + γ max_{a'} Q(s',a') - Q(s,a) ]
  ```

  Di mana:
  - `α` adalah learning rate yang mengontrol seberapa cepat pembelajaran berlangsung.
  - `γ` adalah discount factor yang menghitung nilai reward masa depan.
  - `r` adalah reward yang diterima setelah melakukan tindakan.
  - `s` adalah state sebelum tindakan, `s'` adalah state setelah tindakan.

- Epsilon (`ε`) digunakan untuk eksplorasi: dengan probabilitas `ε`, agent memilih tindakan acak untuk menemukan jalur baru.
- Dengan bertambahnya episode, Q-Table konvergen ke nilai yang menunjukkan strategi terbaik untuk mencapai goal.

## Cara Menjalankan

1. Buka `index.html` di browser.
2. Gunakan kontrol di panel simulasi untuk memulai dan mengatur pelatihan.

## Catatan

- Proyek ini menggunakan Tailwind CSS melalui CDN untuk styling dasar.
- Rumus Bellman disajikan dalam halaman menggunakan KaTeX.
