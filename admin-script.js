// --- Logika Admin ---

const ADMIN_PASS = 'admin123'; // Password Simulasi

function adminLogin() {
    const password = document.getElementById('admin-password').value;
    const message = document.getElementById('login-message');
    
    if (password === ADMIN_PASS) {
        localStorage.setItem('isAdminLoggedIn', 'true');
        document.getElementById('login-area').style.display = 'none';
        document.getElementById('dashboard-area').style.display = 'block';
        loadJadwalAdmin();
    } else {
        message.textContent = 'Password salah.';
    }
}

function checkAdminStatus() {
    if (localStorage.getItem('isAdminLoggedIn') === 'true') {
        document.getElementById('login-area').style.display = 'none';
        document.getElementById('dashboard-area').style.display = 'block';
        loadJadwalAdmin();
    }
}

// Panggil saat halaman admin dimuat
document.addEventListener('DOMContentLoaded', checkAdminStatus);

// Fungsi untuk mendapatkan data dari localStorage (sama seperti di script.js)
function getJadwalBusAdmin() {
    let data = localStorage.getItem('jadwalBus');
    if (!data) return [];
    return JSON.parse(data);
}

// --- CRUD Operations ---

function loadJadwalAdmin() {
    const jadwalBusData = getJadwalBusAdmin();
    const container = document.getElementById('jadwal-tabel-container');
    
    if (jadwalBusData.length === 0) {
        container.innerHTML = '<p>Belum ada jadwal bus.</p>';
        return;
    }

    // Bangun Tabel
    let html = `
        <table border="1" style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nama Bus</th>
                    <th>Rute</th>
                    <th>Waktu</th>
                    <th>Kelas (Harga/Kursi)</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    jadwalBusData.forEach(bus => {
        const kelasDetail = bus.kelas.map(k => `${k.nama} (Rp ${k.harga.toLocaleString('id-ID')}/${k.kursi})`).join('<br>');
        
        html += `
            <tr>
                <td>${bus.id}</td>
                <td>${bus.nama}</td>
                <td>${bus.asal} &rarr; ${bus.tujuan}</td>
                <td>${bus.keberangkatan}</td>
                <td>${kelasDetail}</td>
                <td>
                    <button class="edit-button" onclick="editJadwal(${bus.id})">Edit</button>
                    <button class="delete-button" onclick="hapusJadwal(${bus.id})">Hapus</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

function tampilkanFormJadwal(mode, busId = null) {
    document.getElementById('form-jadwal').style.display = 'block';
    
    if (mode === 'tambah') {
        document.getElementById('form-title').textContent = 'Tambah';
        document.getElementById('jadwal-id').value = '';
        document.getElementById('nama').value = '';
        document.getElementById('asal').value = '';
        document.getElementById('tujuan').value = '';
        document.getElementById('keberangkatan').value = '08:00';
        document.getElementById('kelas').value = 'VIP:350000:40,Business:250000:50';
        document.getElementById('gambarUrl').value = '';
    } else if (mode === 'edit' && busId) {
        document.getElementById('form-title').textContent = 'Edit';
        const jadwalBusData = getJadwalBusAdmin();
        const bus = jadwalBusData.find(b => b.id === busId);
        if (!bus) return;

        document.getElementById('jadwal-id').value = bus.id;
        document.getElementById('nama').value = bus.nama;
        document.getElementById('asal').value = bus.asal;
        document.getElementById('tujuan').value = bus.tujuan;
        document.getElementById('keberangkatan').value = bus.keberangkatan;
        
        // Konversi data kelas objek ke string format input
        const kelasString = bus.kelas.map(k => `${k.nama}:${k.harga}:${k.kursi}`).join(',');
        document.getElementById('kelas').value = kelasString;
        
        document.getElementById('gambarUrl').value = bus.gambarUrl;
    }
}

function tutupFormJadwal() {
    document.getElementById('form-jadwal').style.display = 'none';
}

function simpanJadwal() {
    const id = document.getElementById('jadwal-id').value;
    const nama = document.getElementById('nama').value;
    const asal = document.getElementById('asal').value;
    const tujuan = document.getElementById('tujuan').value;
    const keberangkatan = document.getElementById('keberangkatan').value;
    const kelasString = document.getElementById('kelas').value;
    const gambarUrl = document.getElementById('gambarUrl').value;
    
    if (!nama || !asal || !tujuan || !keberangkatan || !kelasString || !gambarUrl) {
        alert("Semua field harus diisi.");
        return;
    }

    // Parsing Kelas
    const kelasArray = kelasString.split(',').map(item => {
        const parts = item.trim().split(':');
        if (parts.length === 3) {
            return {
                nama: parts[0].trim(),
                harga: parseInt(parts[1].trim()),
                kursi: parseInt(parts[2].trim()),
                kursiTerisi: [] // Selalu kosongkan saat membuat/mengedit jadwal baru
            };
        }
        return null;
    }).filter(k => k !== null);

    if (kelasArray.length === 0) {
        alert("Format Detail Kelas salah. Gunakan: NamaKelas:Harga:Kursi,NamaKelas2:Harga2:Kursi2");
        return;
    }

    let jadwalBusData = getJadwalBusAdmin();
    
    if (id) {
        // Edit
        const index = jadwalBusData.findIndex(bus => bus.id == id);
        if (index !== -1) {
            // Pertahankan data kursiTerisi jika ada, hanya update metadata
            const existingBus = jadwalBusData[index];
            const updatedKelas = kelasArray.map(newK => {
                const existingK = existingBus.kelas.find(k => k.nama === newK.nama);
                return {
                    ...newK,
                    kursiTerisi: existingK ? existingK.kursiTerisi : []
                };
            });
            
            jadwalBusData[index] = { id: parseInt(id), nama, asal, tujuan, keberangkatan, kelas: updatedKelas, gambarUrl };
        }
    } else {
        // Tambah Baru
        const newId = jadwalBusData.length > 0 ? Math.max(...jadwalBusData.map(b => b.id)) + 1 : 1;
        jadwalBusData.push({ id: newId, nama, asal, tujuan, keberangkatan, kelas: kelasArray, gambarUrl });
    }

    localStorage.setItem('jadwalBus', JSON.stringify(jadwalBusData));
    tutupFormJadwal();
    loadJadwalAdmin();
    alert('Jadwal berhasil disimpan!');
}

function editJadwal(busId) {
    tampilkanFormJadwal('edit', busId);
}

function hapusJadwal(busId) {
    if (confirm("Apakah Anda yakin ingin menghapus jadwal ini?")) {
        let jadwalBusData = getJadwalBusAdmin();
        jadwalBusData = jadwalBusData.filter(bus => bus.id !== busId);
        
        localStorage.setItem('jadwalBus', JSON.stringify(jadwalBusData));
        loadJadwalAdmin();
        alert('Jadwal berhasil dihapus.');
    }
}