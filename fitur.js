// Navigasi Tab
function bukaTab(idTab, tombol) {
    document.querySelectorAll('.tab-isi').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(idTab).classList.add('active');
    tombol.classList.add('active');
}

// Kelola Kelas Mandiri
function getKunciKelasGuru() {
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    return sesi ? `nh_kelas_${sesi.user}` : 'nh_kelas_default';
}

async function muatDaftarKelas() {
    const kunci = getKunciKelasGuru();
    let daftarKelas = JSON.parse(localStorage.getItem(kunci));
    if (!daftarKelas) {
        try {
            const res = await fetch('data.json');
            const data = await res.json();
            daftarKelas = data.kelas_default || ['VII', 'VIII', 'IX'];
        } catch (e) {
            daftarKelas = ['VII', 'VIII', 'IX'];
        }
        localStorage.setItem(kunci, JSON.stringify(daftarKelas));
    }
    document.querySelectorAll('.pilih-kelas').forEach(select => {
        const nilaiLama = select.value;
        select.innerHTML = '';
        daftarKelas.forEach(kls => {
            select.innerHTML += `<option value="${kls}">Kelas ${kls}</option>`;
        });
        if (daftarKelas.includes(nilaiLama)) select.value = nilaiLama;
    });
}

function tambahKelas() {
    const input = document.getElementById('input_kelas_baru');
    const nama = input.value.trim().toUpperCase();
    if (!nama) return alert('Ketik nama kelas terlebih dahulu (contoh: VII A)');
    const kunci = getKunciKelasGuru();
    let daftarKelas = JSON.parse(localStorage.getItem(kunci)) || ['VII', 'VIII', 'IX'];
    if (daftarKelas.includes(nama)) return alert('Kelas tersebut sudah ada.');
    daftarKelas.push(nama);
    localStorage.setItem(kunci, JSON.stringify(daftarKelas));
    input.value = '';
    muatDaftarKelas();
    alert(`Kelas ${nama} berhasil ditambahkan!`);
}

function hapusKelasTerpilih(idSelect) {
    const kunci = getKunciKelasGuru();
    let daftarKelas = JSON.parse(localStorage.getItem(kunci)) || [];
    if (daftarKelas.length <= 1) return alert('Minimal harus menyisakan 1 kelas.');
    const select = document.getElementById(idSelect);
    if (!select) return;
    const kelasDipilih = select.value;
    if (confirm(`Yakin ingin menghapus Kelas ${kelasDipilih}?`)) {
        daftarKelas = daftarKelas.filter(kls => kls !== kelasDipilih);
        localStorage.setItem(kunci, JSON.stringify(daftarKelas));
        muatDaftarKelas();
    }
}

// Fungsi Umum Simpan, Tampil, Hapus, & Ekspor CSV (Jurnal, Nilai, Absen)
function getKunciData(jenis) {
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    return sesi ? `nh_${jenis}_${sesi.user}_${sesi.tapel}` : `nh_${jenis}_default`;
}

function muatTabelUmum(jenis, idTbody) {
    const tbody = document.getElementById(idTbody);
    if (!tbody) return;
    const data = JSON.parse(localStorage.getItem(getKunciData(jenis))) || [];
    if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#64748b; padding:15px;">Belum ada data tersimpan.</td></tr>';
        return;
    }
    tbody.innerHTML = '';
    data.forEach((item, i) => {
        tbody.innerHTML += `<tr>
            <td>${i + 1}</td><td>${item.tanggal}</td><td>${item.info}</td><td><strong>Kelas ${item.kelas}</strong></td>
            <td>${item.materi}</td><td>${item.catatan || '-'}</td>
            <td><button type="button" class="btn-merah" style="padding:4px 9px; font-size:0.75rem;" onclick="hapusDataUmum('${jenis}','${idTbody}',${i})">Hapus</button></td>
        </tr>`;
    });
}

function hapusDataUmum(jenis, idTbody, i) {
    if (confirm('Yakin ingin menghapus data ini?')) {
        const kunci = getKunciData(jenis);
        const data = JSON.parse(localStorage.getItem(kunci)) || [];
        data.splice(i, 1);
        localStorage.setItem(kunci, JSON.stringify(data));
        muatTabelUmum(jenis, idTbody);
    }
}

function unduhCSVUmum(jenis, judul, labelInfo) {
    const data = JSON.parse(localStorage.getItem(getKunciData(jenis))) || [];
    if (!data.length) return alert('Belum ada data untuk diunduh.');
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru')) || {};
    let csv = [`${judul} - MTS. NURUL HUDA NW GONDANG`, `Guru:,"${sesi.nama || '-'}",Mapel:,"${sesi.mapel || '-'}",TA:,"${sesi.tapel || '-'}"`, ``, `No,Tanggal,${labelInfo},Kelas,Keterangan & Link,Catatan`];
    data.forEach((d, i) => csv.push(`${i + 1},"${d.tanggal}","${d.info}","Kelas ${d.kelas}","${d.materi.replace(/"/g, '""')}","${(d.catatan || '-').replace(/"/g, '""')}"`));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = `${jenis.toUpperCase()}_${(sesi.nama || 'Guru').replace(/\s+/g, '_')}.csv`;
    a.click();
}

// Form Submit Handlers
function simpanJurnal(e) {
    e.preventDefault();
    const kunci = getKunciData('jurnal');
    const data = JSON.parse(localStorage.getItem(kunci)) || [];
    data.push({ tanggal: document.getElementById('j_tanggal').value, info: document.getElementById('j_jam').value.trim(), kelas: document.getElementById('j_kelas').value, materi: document.getElementById('j_materi').value.trim(), catatan: document.getElementById('j_catatan').value.trim() });
    localStorage.setItem(kunci, JSON.stringify(data));
    document.getElementById('form_jurnal').reset();
    muatSemuaFitur();
}

function simpanNilai(e) {
    e.preventDefault();
    const kunci = getKunciData('nilai');
    const data = JSON.parse(localStorage.getItem(kunci)) || [];
    data.push({ tanggal: document.getElementById('n_tanggal').value, info: document.getElementById('n_jenis').value.trim(), kelas: document.getElementById('n_kelas').value, materi: document.getElementById('n_materi').value.trim(), catatan: document.getElementById('n_catatan').value.trim() });
    localStorage.setItem(kunci, JSON.stringify(data));
    document.getElementById('form_nilai').reset();
    muatSemuaFitur();
}

function simpanAbsen(e) {
    e.preventDefault();
    const kunci = getKunciData('absen');
    const data = JSON.parse(localStorage.getItem(kunci)) || [];
    data.push({ tanggal: document.getElementById('a_tanggal').value, info: document.getElementById('a_pertemuan').value.trim(), kelas: document.getElementById('a_kelas').value, materi: document.getElementById('a_materi').value.trim(), catatan: document.getElementById('a_catatan').value.trim() });
    localStorage.setItem(kunci, JSON.stringify(data));
    document.getElementById('form_absen').reset();
    muatSemuaFitur();
}

function unduhJurnalCSV() { unduhCSVUmum('jurnal', 'JURNAL MENGAJAR', 'Jam Ke'); }
function unduhNilaiCSV() { unduhCSVUmum('nilai', 'DAFTAR NILAI', 'Jenis Penilaian'); }
function unduhAbsenCSV() { unduhCSVUmum('absen', 'PRESENSI SISWA', 'Pertemuan'); }

function muatSemuaFitur() {
    muatDaftarKelas();
    muatTabelUmum('jurnal', 'tabel_jurnal');
    muatTabelUmum('nilai', 'tabel_nilai');
    muatTabelUmum('absen', 'tabel_absen');
}
