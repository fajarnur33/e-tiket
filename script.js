// --- Data Dummy / Simulasi Database (Menggunakan localStorage) ---
function getJadwalBus() {
    // Ambil data dari localStorage atau gunakan data default jika kosong
    let data = localStorage.getItem('jadwalBus');
    if (!data) {
        // Data default jika belum ada di localStorage
        const defaultData = [
            { id: 1, nama: "PO. Harapan Jaya", asal: "Jakarta", tujuan: "Surabaya", keberangkatan: "07:00", 
              kelas: [{nama: "VIP", harga: 350000, kursi: 40, kursiTerisi: ["A1", "B2"]}, {nama: "Eksekutif", harga: 250000, kursi: 50, kursiTerisi: ["C3"]}], 
              gambarUrl: "https://tse3.mm.bing.net/th?id=OIP.Jm7VzF4M5w2-T20WJ_p-XAHaEK&pid=Api&P=0" },
            { id: 2, nama: "PO. Rosalia Indah", asal: "Bandung", tujuan: "Yogyakarta", keberangkatan: "09:30", 
              kelas: [{nama: "Super Executive", harga: 400000, kursi: 30, kursiTerisi: ["A10"]}, {nama: "Business", harga: 200000, kursi: 40, kursiTerisi: []}], 
              gambarUrl: "https://tse2.mm.bing.net/th?id=OIP.rE8pE_G-3YQn4xJ97P3hQAHaE9&pid=Api&P=0" }
        ];
        localStorage.setItem('jadwalBus', JSON.stringify(defaultData));
        return defaultData;
    }
    return JSON.parse(data);
}

// --- Fungsi Tampilan Katalog ---
function tampilkanJadwal() {
    const jadwalBusData = getJadwalBus();
    const asal = document.getElementById('filter-asal').value;
    const tujuan = document.getElementById('filter-tujuan').value;
    const tanggal = document.getElementById('filter-tanggal').value;
    const busListDiv = document.getElementById('bus-list');

    // Filter data
    const jadwalTersedia = jadwalBusData.filter(bus => 
        (asal === '' || bus.asal === asal) &&
        (tujuan === '' || bus.tujuan === tujuan)
        // Tanggal hanya untuk simulasi, tidak benar-benar memfilter data yang berubah
    );

    if (jadwalTersedia.length === 0) {
        busListDiv.innerHTML = "<p>Tidak ada jadwal bus untuk rute tersebut.</p>";
        return;
    }

    // Render HTML Katalog
    busListDiv.innerHTML = jadwalTersedia.map(bus => `
        <div class="bus-card" data-bus-id="${bus.id}">
            <div class="bus-image">
                <img src="${bus.gambarUrl}" alt="Gambar Bus ${bus.nama}" onerror="this.src='https://via.placeholder.com/250x180?text=BUS';">
            </div>
            <div class="bus-details">
                <h3>${bus.nama}</h3>
                <p><strong>Rute:</strong> ${bus.asal} &rarr; ${bus.tujuan}</p>
                <p><strong>Keberangkatan:</strong> ${bus.keberangkatan} ${tanggal ? `(${tanggal})` : ''}</p>
                <p><strong>Pilihan Kelas:</strong> ${bus.kelas.map(k => `${k.nama} (Rp ${k.harga.toLocaleString('id-ID')})`).join(' | ')}</p>
                <button onclick="bukaModalPemesanan(${bus.id})">Pesan Tiket</button>
            </div>
        </div>
    `).join('');
}

// Panggil saat halaman dimuat
document.addEventListener('DOMContentLoaded', tampilkanJadwal);


// --- Logika Pemesanan (Modal) ---
let busDipilih = null;
let kelasDipilih = null;
let kursiDipilih = null;

function bukaModalPemesanan(busId) {
    const jadwalBusData = getJadwalBus();
    busDipilih = jadwalBusData.find(b => b.id === busId);
    
    if (!busDipilih) return;
    
    const modalContent = document.getElementById('modal-content-detail');
    
    // Tampilan Form Pemilihan Kelas
    modalContent.innerHTML = `
        <p>Bus: <strong>${busDipilih.nama}</strong> (${busDipilih.asal} &rarr; ${busDipilih.tujuan})</p>
        <p>Waktu Berangkat: <strong>${busDipilih.keberangkatan}</strong></p>
        
        <label for="pilih-kelas">Pilih Kelas:</label>
        <select id="pilih-kelas" onchange="renderPemilihanKursi()">
            <option value="">-- Pilih Kelas --</option>
            ${busDipilih.kelas.map((k, index) => `<option value="${index}">${k.nama} (Rp ${k.harga.toLocaleString('id-ID')})</option>`).join('')}
        </select>
        
        <div id="seat-selection-area" style="margin-top: 20px;">
            </div>
    `;

    document.getElementById('modal-pemesanan').style.display = 'block';
}

function tutupModal() {
    document.getElementById('modal-pemesanan').style.display = 'none';
    busDipilih = null;
    kelasDipilih = null;
    kursiDipilih = null;
}

function renderPemilihanKursi() {
    const selectedIndex = document.getElementById('pilih-kelas').value;
    const seatArea = document.getElementById('seat-selection-area');
    
    if (selectedIndex === "") {
        seatArea.innerHTML = "";
        return;
    }

    kelasDipilih = busDipilih.kelas[parseInt(selectedIndex)];
    kursiDipilih = null; // Reset kursi
    
    // Asumsi layout 2-2. Total kursi adalah 4 baris * 10 = 40 kursi (atau disesuaikan dengan data)
    // Kita buat simulasi 4 baris untuk contoh
    const totalKursi = kelasDipilih.kursi;
    const numRows = Math.ceil(totalKursi / 4); // Misal 4 kursi per baris (2-2)
    
    let html = `<p>Kelas: <strong>${kelasDipilih.nama}</strong> | Harga: <strong>Rp ${kelasDipilih.harga.toLocaleString('id-ID')}</strong></p>`;
    html += '<p>Pilih salah satu kursi:</p>';
    html += '<div class="seat-map">';
    
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let seatCounter = 1;
    let seatHtml = '';

    for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < 5; c++) { // 4 kursi + 1 lorong
            if (c === 2) { // Lorong di kolom ke-3
                seatHtml += '<div class="seat aisle"></div>';
                continue;
            }
            
            if (seatCounter <= totalKursi) {
                const seatName = alphabet[c > 2 ? c - 1 : c] + (r + 1); // Penamaan Kursi A1, B1, C1, D1 dst...
                const isReserved = kelasDipilih.kursiTerisi.includes(seatName);
                
                seatHtml += `<div 
                    class="seat ${isReserved ? 'reserved' : ''}" 
                    data-seat="${seatName}" 
                    onclick="pilihKursi(this, '${seatName}', ${isReserved})">
                    ${seatName}
                </div>`;
                seatCounter++;
            }
        }
    }

    html += seatHtml + '</div>';
    html += '<button id="confirm-booking-button" disabled onclick="konfirmasiPemesanan()" style="margin-top: 15px; padding: 10px; background-color: #007bff; color: white; border: none; border-radius: 4px;">Konfirmasi Pemesanan</button>';
    seatArea.innerHTML = html;
}

function pilihKursi(element, seatName, isReserved) {
    if (isReserved) return;

    // Hapus pilihan sebelumnya
    document.querySelectorAll('.seat.selected').forEach(seat => {
        seat.classList.remove('selected');
    });

    // Pilih kursi baru
    element.classList.add('selected');
    kursiDipilih = seatName;
    document.getElementById('confirm-booking-button').disabled = false;
}

// --- Konfirmasi & Tiket ---
function konfirmasiPemesanan() {
    if (!busDipilih || !kelasDipilih || !kursiDipilih) {
        alert("Mohon lengkapi pilihan Anda.");
        return;
    }
    
    const tanggal = document.getElementById('filter-tanggal').value;
    if (!tanggal) {
        alert("Mohon pilih tanggal keberangkatan di halaman katalog.");
        return;
    }

    // SIMULASI: Tambahkan kursi ke daftar terisi (persisten di localStorage)
    const jadwalBusData = getJadwalBus();
    const busIndex = jadwalBusData.findIndex(b => b.id === busDipilih.id);
    if (busIndex !== -1) {
        const kelasIndex = jadwalBusData[busIndex].kelas.findIndex(k => k.nama === kelasDipilih.nama);
        if (kelasIndex !== -1) {
            jadwalBusData[busIndex].kelas[kelasIndex].kursiTerisi.push(kursiDipilih);
            localStorage.setItem('jadwalBus', JSON.stringify(jadwalBusData));
        }
    }

    // Tampilkan Modal Tiket
    tutupModal();
    const tiketDetailDiv = document.getElementById('tiket-detail');
    
    tiketDetailDiv.innerHTML = `
        <p><strong>Nama PO:</strong> ${busDipilih.nama}</p>
        <p><strong>Rute:</strong> ${busDipilih.asal} &rarr; ${busDipilih.tujuan}</p>
        <p><strong>Tanggal:</strong> ${tanggal}</p>
        <p><strong>Waktu Berangkat:</strong> ${busDipilih.keberangkatan}</p>
        <hr>
        <p><strong>Kelas:</strong> ${kelasDipilih.nama}</p>
        <p><strong>Nomor Kursi:</strong> <span style="font-size: 1.5em; color: #dc3545;">${kursiDipilih}</span></p>
        <p><strong>Harga:</strong> Rp ${kelasDipilih.harga.toLocaleString('id-ID')}</p>
        <hr>
        <p style="text-align: center; font-size: 0.9em;">*Tiket ini berlaku sebagai bukti pemesanan. Mohon tunjukkan saat *check-in*.</p>
    `;
    
    document.getElementById('modal-tiket').style.display = 'block';
    // Setelah pesan, refresh katalog agar kursi yang terisi terlihat
    tampilkanJadwal();
}

function tutupModalTiket() {
    document.getElementById('modal-tiket').style.display = 'none';
}

function cetakTiket() {
    // Menggunakan fungsi bawaan browser untuk mencetak (yang juga bisa disimpan sebagai PDF)
    window.print();
}