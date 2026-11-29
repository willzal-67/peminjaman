// 1. Fungsi memuat daftar produk ke dalam tabel
async function loadProducts() {
    try {
        const response = await fetch('http://localhost:3000/api/alat');
        const result = await response.json();
        console.log(result);
        const productList = document.getElementById('product-list');
        if (!productList) return;
        productList.innerHTML = '';

        if (result && result.length > 0) {
            let no = 1;
            result.forEach(alat => {
                const row = `
                <tr class="hover:bg-gray-50 transition-colors text-center grid-cols-8">
                <td class="py-4 px-6 text-gray-900">${no++}</td>
                <td class="py-4 px-6 font-medium text-gray-900">${alat.nama_alat}</td>
                <td class="py-4 px-6 font-medium text-gray-900">${alat.nama_kategori}</td>
                <td class="py-4 px-6 text-gray-600">${alat.kondisi}</td>
                <td class="py-4 px-6 text-gray-600">${alat.stok}</td>
                <td class="py-4 px-6 text-gray-600">${alat.lokasi}</td>
                <td class="flex flex-1">
                <a href="tmbh-alat.html?id=${alat.id_alat}"
                    class="min-w-6/12 p-1 border-8 font-bold text-white border-none cursor-pointer bg-green-700 hover:bg-green-600 justify-center items-center gap-2 mt-1 rounded">
                    Edit
                </a>
                <button onclick ="deleteProduct(${alat.id_alat})"
                    class="min-w-6/12 p-1 border-8 font-bold text-white border-none cursor-pointer bg-red-700 hover:bg-red-600 justify-center items-center gap-2 mt-1 rounded">
                    X
                </button>
                </td>
                </tr>
                `;
                productList.innerHTML += row;
            });
        } else {
            productList.innerHTML = `
            <tr>
            <td colspan="4" class="py-4 px-6 text-center text-gray-500">Belum ada produk yang ditambahkan.</td>
            </tr>
            `;
        }
    } catch (error) {
        console.error('Gagal mengambil data produk:', error);
        document.getElementById('product-list').innerHTML = `
        <tr>
        <td colspan="4" class="py-4 px-6 text-center text-red-500">Gagal memuat data produk. Pastikan server aktif.</td>
        </tr>
        `;
    }
}

// 1. Fungsi memuat daftar KATEGORI ke dalam tabel
async function loadCategories() {
    try {
        const response = await fetch('http://localhost:3000/api/kategori');
        const result = await response.json();
        console.log(result);
        const categoriesList = document.getElementById('kategori-list');
        if (!categoriesList) return;
        categoriesList.innerHTML = '';

        if (result && result.length > 0) {
            let no = 1;
            result.forEach(kategori => {
                const row = `
                <tr class="hover:bg-gray-50 transition-colors text-center">
                <td class="py-4 px-6 text-gray-900">${no++}</td>
                <td class="py-4 px-6 font-medium text-gray-900">${kategori.nama_kategori}</td>
                <td class="py-4 px-6 text-gray-600">${kategori.deskripsi}</td>
                </tr>
                `;
                categoriesList.innerHTML += row;
            });
        } else {
            categoriesList.innerHTML = `
            <tr>
            <td colspan="4" class="py-4 px-6 text-center text-gray-500">Belum ada produk yang ditambahkan.</td>
            </tr>
            `;
        }
    } catch (error) {
        console.error('Gagal mengambil data produk:', error);
        document.getElementById('kategori-list').innerHTML = `
        <tr>
        <td colspan="4" class="py-4 px-6 text-center text-red-500">Gagal memuat data produk. Pastikan server aktif.</td>
        </tr>
        `;
    }
}

// 1. Fungsi memuat daftar PINJAMAN ke dalam tabel
async function loadPinjaman() {
    try {
        const response = await fetch('http://localhost:3000/api/pinjam');
        const result = await response.json();
        console.log(result);
        const pinjamtList = document.getElementById('pinjam-list');
        if (!pinjamtList) return;
        pinjamtList.innerHTML = '';

        if (result && result.length > 0) {
            let no = 1;
            const hariIni = new Date();
            hariIni.setHours(0, 0, 0, 0);
            result.forEach(pinjam => {
                let statusTampil = pinjam.status;

                if ((statusTampil === 'Dipinjam') && pinjam.tanggal_pinjam) {
                    const tglPinjam = new Date(pinjam.tanggal_pinjam);
                    tglPinjam.setHours(0, 0, 0, 0);

                    const selisihWaktu = hariIni - tglPinjam;
                    const selisihHari = Math.floor(selisihWaktu / (1000 * 60 * 60 * 24));

                    if (selisihHari > 7) {
                        statusTampil = 'Terlambat';
                    }
                }

                const warnaStatus = statusTampil === 'Terlambat' 
                    ? 'text-red-600 font-bold' 
                    : 'text-gray-600';

                const row = `
                <tr class="hover:bg-gray-50 transition-colors text-center">
                <td class="py-4 px-6 text-gray-900">${no++}</td>
                <td class="py-4 px-6 font-medium text-gray-900">${pinjam.nama_peminjam}</td>
                <td class="py-4 px-6 text-gray-600">${pinjam.nama_alat}</td>
                <td class="py-4 px-6 text-gray-600">${pinjam.kelas}</td>
                <td class="py-4 px-6 text-gray-600">${pinjam.tanggal_pinjam ? pinjam.tanggal_pinjam.split('T')[0] : '-'}</td>
                <td class="py-4 px-6 text-gray-600">${pinjam.tanggal_kembali ? pinjam.tanggal_kembali.split('T')[0] : '-'}</td>
                <td class="py-4 px-6 text-gray-600">${pinjam.jumlah}</td>
                <td class="py-4 px-6 ${warnaStatus}">${pinjam.status}</td>
                <td class="flex flex-1">
                <button onclick="editPinjam(${pinjam.id_peminjaman})"
                    class="min-w-6/12 p-1 border-8 font-bold text-white border-none cursor-pointer bg-green-700 hover:bg-green-600 justify-center items-center gap-2 mt-1 rounded">
                    Kembali
                </button>
                </td>
                </tr>
                `;
                pinjamtList.innerHTML += row;
            });
        } else {
            pinjamtList.innerHTML = `
            <tr>
            <td colspan="4" class="py-4 px-6 text-center text-gray-500">Belum ada peminjam yang ditambahkan.</td>
            </tr>
            `;
        }
    } catch (error) {
        console.error('Gagal mengambil data peminjam:', error);
        document.getElementById('pinjam-list').innerHTML = `
        <tr>
        <td colspan="4" class="py-4 px-6 text-center text-red-500">Gagal memuat data peminjam. Pastikan server aktif.</td>
        </tr>
        `;
    }
}

// 2. Fungsi memuat dropdown status dari database
async function getStatus() {
    try {
        const statusSelect = document.getElementById('status_id');
        if (!statusSelect) return;
        const daftarStatus = ['Dipinjam', 'Dikembalikan', 'Terlambat'];
        statusSelect.innerHTML = '<option value="" disabled selected>--Pilih Status--</option > ';

        daftarStatus.forEach(status => {
            const option = document.createElement('option');
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        });
    } catch (error) {
        document.getElementById('status_id').innerHTML = '<option value="" disabled > Gagal memuat kategori</option > ';
    }
}

// 2. Fungsi memuat dropdown kategori dari database
async function getCategories() {
    try {
        const response = await fetch('http://localhost:3000/api/kategori');
        const result = await response.json();
        const categorySelect = document.getElementById('category_id');
        if (!categorySelect) return;
        categorySelect.innerHTML = '<option value="" disabled selected>--Pilih Kategori--</option > ';

        result.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id_kategori;
            option.textContent = category.nama_kategori;
            categorySelect.appendChild(option);
        });
    } catch (error) {
        document.getElementById('category_id').innerHTML = '<option value="" disabled > Gagal memuat kategori</option > ';
    }
}

// 2. Fungsi memuat dropdown alat dari database
async function getAlat() {
    try {
        const response = await fetch('http://localhost:3000/api/alat');
        const result = await response.json();
        const barangSelect = document.getElementById('barang_id');
        if (!barangSelect) return;
        barangSelect.innerHTML = '<option value="" disabled selected>--Pilih Barang--</option > ';

        result.forEach(barang => {
            const option = document.createElement('option');
            option.value = barang.id_alat;
            option.textContent = barang.nama_alat;
            barangSelect.appendChild(option);
        });
    } catch (error) {
        document.getElementById('barang_id').innerHTML = '<option value="" disabled > Gagal memuat data alat</option > ';
    }
}

/** 4. Logika Simpan Data Alat Form
const formProduct = document.getElementById('form-product');
if (formProduct) {
    formProduct.addEventListener("submit", async function (event) {
        event.preventDefault(); // Mencegah browser reload halaman
        const productData = {
            nama_alat: document.getElementById('alat-nama').value,
            kondisi: document.getElementById('kond-alat').value,
            stok: Number(document.getElementById('stok-alat').value),
            lokasi: document.getElementById('lokasi-alat').value,
            id_kategori: Number(document.getElementById('category_id').value)
        };
        if (!productData.id_kategori) {
            alert("Pilih kategori terlebih dahulu!");
            return;
        }
        try {
            const response = await fetch('http://localhost:3000/api/alat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            if (response.status === 201) {
                alert("Berhasil Tambah Produk/Alat");
                formProduct.reset(); // Kosongkan input form

                loadProducts(); // PERBARUI TABEL OTOMATIS TANPA F5!

            } else {
                alert('Gagal menambahkan produk')
            }
        } catch (error) {
            alert("Koneksi gagal. Pastikan server backend aktif");
        }
    });
} */

// 4. Logika Simpan Data Peminjaman Form
const formPinjam = document.getElementById('form-pinjam');
if (formPinjam) {
    formPinjam.addEventListener("submit", async function (event) {
        event.preventDefault(); // Mencegah browser reload halaman
        const pinjamData = {
            nama_peminjam: document.getElementById('pinjam-nama').value,
            kelas: document.getElementById('kelas-pinj').value,
            tanggal_pinjam: document.getElementById('tgl-pinj').value,
            tanggal_kembali: document.getElementById('tgl-kembali').value || null,
            jumlah: Number(document.getElementById('jmlh-pinj').value),
            status: document.getElementById('status-pinj').value,
            id_alat: Number(document.getElementById('barang_id').value)
        };

        if (!pinjamData.id_alat) {
            alert("Pilih alat terlebih dahulu!");
            return;
        }
        try {
            const response = await fetch('http://localhost:3000/api/pinjam', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pinjamData)
            });
            await response.json();
            if (response.status === 201) {
                alert('Berhasil menambahkan data Peminjaman')
                formPinjam.reset(); // Kosongkan input form

                loadPinjaman(); // PERBARUI TABEL OTOMATIS TANPA F5!

            } else {
                alert('Gagal menambahkan data')
            }
        } catch (error) {
            alert('Pastikan server backend aktif')
        }
    });
}

// Edit Alat
const editId = new URLSearchParams(window.location.search).get('id');

const formProduct = document.getElementById('form-product');

if (formProduct) {

    if (editId) {
        fetch(`http://localhost:3000/api/alat/${editId}`)
            .then(res => res.json())
            .then(alat => {
                document.getElementById('alat-nama').value = alat.nama_alat;
                document.getElementById('kond-alat').value = alat.kondisi;
                document.getElementById('stok-alat').value = alat.stok;
                document.getElementById('lokasi-alat').value = alat.lokasi;
                setTimeout(() => {
                    document.getElementById('category_id').value = alat.id_kategori;
                }, 300);
            });
    }

    formProduct.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = {
            nama_alat: document.getElementById('alat-nama').value,
            kondisi: document.getElementById('kond-alat').value,
            stok: Number(document.getElementById('stok-alat').value),
            lokasi: document.getElementById('lokasi-alat').value,
            id_kategori: Number(document.getElementById('category_id').value)
        };

        const response = await fetch(
            editId ? `http://localhost:3000/api/alat/${editId}` : `http://localhost:3000/api/alat`,
            {
                method: editId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            }
        );

        if (response.ok) {
            alert(editId ? 'Berhasil Update!' : 'Berhasil Tambah!');
            window.location.href = 'data-alat.html';
        } else {
            alert('Gagal menyimpan');
        }
    });
}

// Tes Kembali
async function editPinjam(id_peminjaman) {
    if (!confirm('Ambil kembali alat ini?')) return;
    try {
        const tanggal_kembali = new Date().toISOString().slice(0, 10);
        const status = 'Dikembalikan';
        const response = await fetch(`http://localhost:3000/api/pinjam/${id_peminjaman}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                status: status,
                tanggal_kembali: tanggal_kembali
            })
        });

        if (response.ok) {
            alert('Barang dikembalikan!');
            loadPinjaman();
            loadProducts();
        } else {
            alert('Gagal mengembalikan barang')
        }
    } catch (error) {
        alert('Gagal terhubung ke server')
    }
}

// Hapus Produk
async function deleteProduct(id_alat) {
    if (!confirm('Hapus alat ini?')) return;
    try {
        const response = await fetch(`http://localhost:3000/api/alat/${id_alat}`, {
            method: "DELETE"
        });
        if (response.ok) {
            alert('Berhasil hapus data');
            loadProducts();
        } else {
            alert('Produk masih dipinjam');
        }
    } catch (error) {
        alert('Gagal hapus produk');
        return { success: false, message: "Koneksi ke server gagal." };
    }
}

// 3. Jalankan kedua fungsi otomatis saat web pertama kali dibuka
document.addEventListener('DOMContentLoaded', () => {
    getAlat();
    getCategories();
    getStatus();
    loadCategories();
    loadProducts();
    loadPinjaman();
});