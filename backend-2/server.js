import express from 'express';
import cors from 'cors';
import pool from './db.js';

const app = express();
const port = 3000;
//const host = 'localhost';

app.use(cors());
app.use(express.json());

// ===== ALAT ===== //

//Get Alat
app.get('/api/alat', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.id_alat,
                    a.nama_alat,
                    k.nama_kategori,
                    k.deskripsi,
                    a.kondisi,
                    a.stok,
                    a.lokasi
            FROM alat a
            JOIN kategori_alat k ON a.id_kategori = k.id_kategori
            ORDER BY id_alat`
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal Mengambil Seluruh Alat: ', error.message);

        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Mengambil Data Alat'
        });
    }
});

//Get Alat By id
app.get('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID Alat Harus Bilangan Positif'
        })
    }

    try {
        const result = await pool.query(
            `SELECT a.id_alat,
                    a.nama_alat,
                    a.id_kategori,
                    k.nama_kategori,
                    k.deskripsi,
                    a.kondisi,
                    a.stok,
                    a.lokasi
            FROM alat a
            JOIN kategori_alat k ON a.id_kategori = k.id_kategori
            WHERE id_alat = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat Tidak Ditemukan'
            })
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal Mengambil Seluruh Alat: ', error.message);

        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Mengambil Data Alat'
        });
    }
});

//Create Alat
app.post('/api/alat', async (req, res) => {
    const { nama_alat, kondisi, stok, lokasi, id_kategori } = req.body;
    if (!nama_alat || stok < 0 || !id_kategori) {
        return res.status(400).json({
            message: 'Data produk tidak valid'
        });
    }
    try {
        const result = await pool.query(
            `INSERT INTO alat
            (nama_alat, kondisi, stok, lokasi, id_kategori)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                nama_alat.trim(),
                (kondisi || '').trim(),
                Number(stok),
                (lokasi || "").trim(),
                Number(id_kategori)
            ]
        );
        res.status(201).json({
            message: 'Produk berhasil ditambahkan',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal menambahkan produk:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat menambahkan produk'
        });
    }
});

//Update Alat
app.put('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { nama_alat, kondisi, stok, lokasi, id_kategori } = req.body;
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID Alat Tidak Valid'
        });
    }
    if (Number(stok) < 0) {
        return res.status(400).json({
            message: 'Stok Alat Tidak Mencukupi (tidak boleh kurang dari 0)'
        });
    }
    try {
        const result = await pool.query(
            `UPDATE alat
            SET nama_alat = COALESCE($1, nama_alat),
                kondisi = COALESCE($2, kondisi),
                stok = COALESCE($3, stok),
                lokasi = COALESCE($4, lokasi),
                id_kategori = COALESCE($5, id_kategori)
            WHERE id_alat = $6
            RETURNING *`,
            [
                nama_alat.trim(),
                (kondisi || '').trim(),
                Number(stok),
                (lokasi || "").trim(),
                Number(id_kategori),
                id
            ]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan'
            });
        }
        res.status(200).json({
            message: 'Alat berhasil diperbarui',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal Memperbarui Alat:', error.message);
        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Memperbarui Alat'
        });
    }
});

//Delete Alat
app.delete('/api/alat/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid'
        });
    }
    pool.query(
        'DELETE FROM alat WHERE id_alat = $1 RETURNING *',
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Terjadi error saat menghapus alat'
                });
            }
            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: 'Alat tidak ditemukan'
                });
            }
            return res.status(200).json({
                message: 'Berhasil hapus data',
                data: result.rows[0]
            });
        }
    );
});

// ===== KATEGORI ALAT ===== //

//Get All Kategori
app.get('/api/kategori', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat ORDER BY id_kategori'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal Mengambil Seluruh Kategori: ', error.message);

        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Mengambil Data Kategori'
        });
    }
});

//Get Kategori By id
app.get('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID Kategori Harus Berupa Bilangan Bulat Positif'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat WHERE id_kategori = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori Tidak Ditemukan'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal Mengambil Kategori:', error.message);

        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Mengambil Data Kategori'
        });
    }
});

// ===== PEMINJAMAN ===== //

//Get All Pinjam
app.get('/api/pinjam', async (req, res) => {
    try {
        await pool.query(
            `UPDATE peminjaman 
             SET status = 'Terlambat' 
             WHERE status IN ('Dipinjam') 
             AND CURRENT_DATE - tanggal_pinjam::date > 7`
        );

        const result = await pool.query(
            `SELECT * FROM peminjaman p
            JOIN alat a ON p.id_alat = a.id_alat
            ORDER BY id_peminjaman`
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal Mengambil Seluruh Data: ', error.message);

        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Mengambil Data Peminjaman'
        });
    }
});

//Get Pinjam By id
app.get('/api/pinjam/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID Peminjaman Harus Berupa Bilangan Bulat Positif'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM peminjaman WHERE id_peminjaman = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Data Tidak Ditemukan'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Gagal Mengambil Data:', error.message);

        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Mengambil Data Peminjaman'
        });
    }
});

//Create Peminjaman
app.post('/api/pinjam', async (req, res) => {
    const { nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status, id_alat } = req.body;
    if (!nama_peminjam || jumlah < 0 || !id_alat) {
        return res.status(400).json({
            message: 'Data peminjaman tidak valid'
        });
    }
    try {
        const result = await pool.query(
            `INSERT INTO peminjaman
            (nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status, id_alat)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                nama_peminjam.trim(),
                kelas.trim(),
                tanggal_pinjam,
                tanggal_kembali,
                Number(jumlah),
                status.trim(),
                Number(id_alat)
            ]
        );
        res.status(201).json({
            message: 'Data peminjaman berhasil ditambahkan',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal menambahkan data peminjaman:', error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat menambahkan data peminjaman'
        });
    }
});

//Update Peminjaman
app.put('/api/pinjam/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status, id_alat } = req.body;
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID Alat Tidak Valid'
        });
    }
    if (Number(jumlah) < 0) {
        return res.status(400).json({
            message: 'Stok Alat Tidak Mencukupi (tidak boleh kurang dari 0)'
        });
    }
    try {
        const olddata = await pool.query(
            'SELECT * FROM peminjaman WHERE id_peminjaman = $1',
            [id]
        );

        if(olddata.rows.length === 0) {
            return res.status(404).json ({
                message: 'Data tidak ditemukan'
            });
        }

        const result = await pool.query(
            `UPDATE peminjaman
            SET nama_peminjam = COALESCE($1, nama_peminjam),
                kelas = COALESCE($2, kelas),
                tanggal_pinjam = COALESCE($3, tanggal_pinjam),
                tanggal_kembali = COALESCE($4, tanggal_kembali),
                jumlah = COALESCE($5, jumlah),
                status = COALESCE($6, status),
                id_alat = COALESCE($7, id_alat)
            WHERE id_peminjaman = $8
            RETURNING *`,
            [
                nama_peminjam ? nama_peminjam.trim() : null,
                kelas ? kelas.trim() : null,
                tanggal_pinjam || null,
                tanggal_kembali || null,
                jumlah ? Number(jumlah) : null,
                status ? status.trim() : null,
                id_alat ? Number(id_alat) : null,
                id
            ]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan'
            });
        }
        res.status(200).json({
            message: 'Alat berhasil diperbarui',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Gagal Memperbarui Alat:', error.message);
        res.status(500).json({
            message: 'Terjadi Kesalahan Saat Memperbarui Alat'
        });
    }
});

app.listen(port, () => {
    console.log(`Server running at port ${port}`)
});