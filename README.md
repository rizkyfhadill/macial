# Macial

Macial adalah dashboard personal untuk membuat, menjadwalkan, mengelola media, dan menghubungkan akun sosial melalui OAuth resmi.

## Akun Admin Development

Akun berikut sudah dibuat langsung di database lokal untuk mengelola pengguna melalui **Dashboard → Users**.

| Field | Value |
| --- | --- |
| Email | `admin@macial.local` |
| Password | `Admin@Macial2026!` |
| Role | `admin` |

> **Penting:** Kredensial di atas hanya untuk lingkungan development/sandbox. Sebelum deploy ke production, login dengan akun ini lalu segera ubah password melalui **Dashboard → Settings → Security**. Jangan gunakan password ini pada deployment publik.

## Role

- **admin**: Mengakses seluruh fitur dashboard dan halaman **Users** untuk melihat, mencari, mengubah role/profil, atau menghapus user.
- **user**: Mengakses dashboard personal tanpa akses manajemen user.

User baru dari Register atau OAuth otomatis memiliki role `user`.

## Menjalankan Aplikasi

1. Pastikan PostgreSQL lokal aktif dan `DATABASE_URL` tersedia di `.env`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Terapkan schema database bila diperlukan:

   ```bash
   npx drizzle-kit push
   ```

4. Jalankan development server:

   ```bash
   npm run dev
   ```

5. Buka `http://localhost:3000` lalu login menggunakan akun admin di atas.

## Social OAuth

Koneksi sosial menggunakan OAuth resmi. Anda **tidak** perlu memasukkan token user secara manual.

Tambahkan credential aplikasi provider ke environment server:

- Client ID / App ID
- Client Secret / App Secret
- `APP_URL`
- `SOCIAL_TOKEN_ENCRYPTION_KEY`

Template tersedia di `.env.example`, sementara petunjuk setup per platform tersedia di [`docs/social-oauth.md`](docs/social-oauth.md).

Token user diperoleh setelah user menyetujui consent screen provider dan kemudian dienkripsi sebelum disimpan di PostgreSQL.

## Validasi

```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
```
