let tahunAktifMaster = "2026/2027";

// 1. Muat Data Master dari data.json
async function muatDataMaster() {
    try {
        const res = await fetch('data.json');
        const data = await res.json();
        tahunAktifMaster = data.tahun_aktif || "2026/2027";

        // Update badge tahun di layar login
        const badge = document.getElementById('badge_tahun_login');
        if (badge) badge.innerText = `TAHUN AJARAN ${tahunAktifMaster}`;

        // Isi pilihan Mapel di form daftar
        const selectMapel = document.getElementById('reg_mapel');
        if (selectMapel) {
            selectMapel.innerHTML = '';
            data.mata_pelajaran.forEach(m => {
                selectMapel.innerHTML += `<option value="${m}">${m}</option>`;
            });
        }

        // Isi riwayat Tahun Ajaran di layar Pilih Role
        const selectTahun = document.getElementById('pilih_tahun_masuk');
        if (selectTahun) {
            selectTahun.innerHTML = '';
            const daftarTahun = data.riwayat_tahun_ajaran || [tahunAktifMaster];
            daftarTahun.forEach(ta => {
                selectTahun.innerHTML += `<option value="${ta}">${ta}</option>`;
            });
            selectTahun.value = tahunAktifMaster;
        }
    } catch (e) {
        console.error('Gagal memuat data.json:', e);
    }
}

// 2. Pindah Form Login <-> Form Daftar
function bukaDaftar(tampil) {
    document.getElementById('box_login').style.display = tampil ? 'none' : 'block';
    document.getElementById('box_daftar').style.display = tampil ? 'block' : 'none';
}

// 3. Simpan Pendaftaran Guru Baru
function aksiDaftar() {
    const nama = document.getElementById('reg_nama').value.trim();
    const user = document.getElementById('reg_user').value.trim();
    const mapel = document.getElementById('reg_mapel').value;
    const pass = document.getElementById('reg_pass').value;

    if (!nama || !user) return alert('Nama Lengkap dan NIP/Email wajib diisi!');
    if (pass.length < 6) return alert('Password minimal 6 karakter!');

    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    if (daftarAkun.some(a => a.user === user)) {
        return alert('NIP atau Email ini sudah terdaftar! Silakan langsung Login.');
    }

    daftarAkun.push({ nama, user, mapel, pass });
    localStorage.setItem('nh_akun_guru', JSON.stringify(daftarAkun));

    alert('Pendaftaran berhasil! Silakan login menggunakan akun Anda.');
    document.getElementById('in_user').value = user;
    document.getElementById('in_pass').value = '';
    bukaDaftar(false);
}

// 4. Validasi Login -> Buka Layar Pilih Role
function aksiLogin() {
    const user = document.getElementById('in_user').value.trim();
    const pass = document.getElementById('in_pass').value;
    const kotakPass = document.getElementById('in_pass');

    document.getElementById('err_user').style.display = user ? 'none' : 'block';
    document.getElementById('err_pass').style.display = pass ? 'none' : 'block';
    document.getElementById('err_min').style.display = (pass.length > 0 && pass.length < 6) ? 'block' : 'none';
    kotakPass.style.borderColor = (!pass || pass.length < 6) ? '#dc2626' : '#cbd5e1';

    if (!user || pass.length < 6) return;

    // Login Admin Bawaan
    if (user === 'admin' && pass === 'admin123') {
        const admin = { nama: 'Administrator Madrasah', user: 'admin', mapel: 'Semua Mapel', isAdmin: true };
        localStorage.setItem('nh_sesi_sementara', JSON.stringify(admin));
        bukaLayarRole(admin);
        return;
    }

    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    const cocok = daftarAkun.find(a => a.user === user && a.pass === pass);
    if (!cocok) return alert('Akun tidak ditemukan atau Password salah!');

    localStorage.setItem('nh_sesi_sementara', JSON.stringify(cocok));
    bukaLayarRole(cocok);
}

// 5. Layar Pilih Role & Tahun Ajaran
function bukaLayarRole(akun) {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_role').style.display = 'block';
    const roleSelect = document.getElementById('pilih_role_masuk');
    roleSelect.innerHTML = `
        <option value="Guru Mata Pelajaran">Guru Mata Pelajaran</option>
        <option value="Wali Kelas">Wali Kelas</option>
        ${akun.isAdmin ? '<option value="Kepala Madrasah / Admin">Kepala Madrasah / Admin</option>' : ''}
    `;
    if (akun.isAdmin) roleSelect.value = 'Kepala Madrasah / Admin';
}

function konfirmasiRoleMasuk() {
    const akun = JSON.parse(localStorage.getItem('nh_sesi_sementara'));
    const role = document.getElementById('pilih_role_masuk').value;
    const tapel = document.getElementById('pilih_tahun_masuk').value;

    const sesi = { ...akun, role, tapel };
    localStorage.setItem('nh_sesi_guru', JSON.stringify(sesi));
    document.getElementById('layar_role').style.display = 'none';

    if (role === 'Kepala Madrasah / Admin') tampilkanAdmin();
    else tampilkanDasbor(sesi);
}

// 6. Dasbor Guru & Panel Admin
function tampilkanDasbor(guru) {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_role').style.display = 'none';
    document.getElementById('layar_aplikasi').style.display = 'block';
    document.getElementById('info_guru_login').innerText = `${guru.nama} | Role: ${guru.role} | Mapel: ${guru.mapel} | TA: ${guru.tapel}`;
    muatDaftarKelas();
    muatTabelJurnal();
    muatTabelNilai();
    muatTabelAbsen();
}

function tampilkanAdmin() {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_role').style.display = 'none';
    document.getElementById('layar_admin').style.display = 'block';
    muatTabelAdmin();
}

function muatTabelAdmin() {
    const tbody = document.getElementById('tabel_akun_admin');
    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    if (!daftarAkun.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#64748b;">Belum ada guru yang mendaftar.</td></tr>';
        return;
    }
    tbody.innerHTML = '';
    daftarAkun.forEach((g, i) => {
        tbody.innerHTML += `<tr>
            <td>${i + 1}</td><td><strong>${g.nama}</strong></td><td>${g.user}</td>
            <td>${g.mapel}</td><td style="font-family:monospace;">${g.pass}</td>
            <td><button class="btn-merah" style="padding:4px 10px; font-size:0.78rem;" onclick="hapusAkunGuru(${i})">Hapus</button></td>
        </tr>`;
    });
}

function hapusAkunGuru(i) {
    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    if (confirm(`Hapus pendaftaran guru "${daftarAkun[i].nama}"?`)) {
        daftarAkun.splice(i, 1);
        localStorage.setItem('nh_akun_guru', JSON.stringify(daftarAkun));
        muatTabelAdmin();
    }
}

function aksiLogout() {
    localStorage.removeItem('nh_sesi_guru');
    localStorage.removeItem('nh_sesi_sementara');
    location.reload();
}

window.onload = async function() {
    await muatDataMaster();
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    if (sesi) {
        if (sesi.role === 'Kepala Madrasah / Admin') tampilkanAdmin();
        else tampilkanDasbor(sesi);
    }
};

// --- 7. NAVIGASI TAB & KELOLA KELAS MANDIRI ---
function bukaTab(idTab, tombol) {
    document.querySelectorAll('.tab-isi').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(idTab).classList.add('active');
    tombol.classList.add('active');
}

function getKunciKelasGuru() {
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    return sesi ? `nh_kelas_${sesi.user}` : 'nh_kelas_default';
}

async function muatDaftarKelas() {
    const kunci = getKunciKelasGuru();
    let daftarKelas = JSON.parse(localStorage.getItem(kunci));
    
    // Jika guru baru pertama kali masuk, ambil kelas bawaan dari data.json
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
    if (daftarKelas.includes(nama)) return alert('Kelas tersebut sudah ada di daftar Anda.');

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

    if (confirm(`Yakin ingin menghapus Kelas ${kelasDipilih} dari daftar Anda?`)) {
        daftarKelas = daftarKelas.filter(kls => kls !== kelasDipilih);
        localStorage.setItem(kunci, JSON.stringify(daftarKelas));
        muatDaftarKelas();
    }
}

// --- 8. LOGIKA JURNAL MENGAJAR ---
function getKunciJurnal() {
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    return sesi ? `nh_jurnal_${sesi.user}_${sesi.tapel}` : 'nh_jurnal_default';
}

function muatTabelJurnal() {
    const tbody = document.getElementById('tabel_jurnal');
    if (!tbody) return;
    const data = JSON.parse(localStorage.getItem(getKunciJurnal())) || [];
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#64748b; padding:15px;">Belum ada catatan jurnal mengajar pada tahun ajaran ini.</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    data.forEach((item, i) => {
        tbody.innerHTML += `<tr>
            <td>${i + 1}</td>
            <td>${item.tanggal}</td>
            <td>${item.jam}</td>
            <td><strong>Kelas ${item.kelas}</strong></td>
            <td>${item.materi}</td>
            <td>${item.catatan || '-'}</td>
            <td><button type="button" class="btn-merah" style="padding:4px 9px; font-size:0.75rem;" onclick="hapusJurnal(${i})">Hapus</button></td>
        </tr>`;
    });
}

function simpanJurnal(e) {
    e.preventDefault();
    const kunci = getKunciJurnal();
    const data = JSON.parse(localStorage.getItem(kunci)) || [];

    data.push({
        tanggal: document.getElementById('j_tanggal').value,
        jam: document.getElementById('j_jam').value.trim(),
        kelas: document.getElementById('j_kelas').value,
        materi: document.getElementById('j_materi').value.trim(),
        catatan: document.getElementById('j_catatan').value.trim()
    });

    localStorage.setItem(kunci, JSON.stringify(data));
    document.getElementById('form_jurnal').reset();
    muatDaftarKelas();
    muatTabelJurnal();
}

function hapusJurnal(index) {
    if (confirm('Yakin ingin menghapus catatan jurnal ini?')) {
        const kunci = getKunciJurnal();
        const data = JSON.parse(localStorage.getItem(kunci)) || [];
        data.splice(index, 1);
        localStorage.setItem(kunci, JSON.stringify(data));
        muatTabelJurnal();
    }
}

function unduhJurnalCSV() {
    const data = JSON.parse(localStorage.getItem(getKunciJurnal())) || [];
    if (data.length === 0) return alert('Belum ada data jurnal untuk diunduh.');

    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru')) || {};
    let csv = [
        `JURNAL MENGAJAR GURU - MTS. NURUL HUDA NW GONDANG`,
        `Nama Guru:,"${sesi.nama || '-'}",Mata Pelajaran:,"${sesi.mapel || '-'}",Tahun Ajaran:,"${sesi.tapel || '-'}"`,
        ``,
        `No,Tanggal,Jam Ke,Kelas,Materi / Kegiatan,Catatan`
    ];

    data.forEach((d, i) => {
        csv.push(`${i + 1},"${d.tanggal}","${d.jam}","Kelas ${d.kelas}","${d.materi.replace(/"/g, '""')}","${(d.catatan || '-').replace(/"/g, '""')}"`);
    });

    // --- 9. LOGIKA DAFTAR NILAI SISWA ---
function getKunciNilai() {
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    return sesi ? `nh_nilai_${sesi.user}_${sesi.tapel}` : 'nh_nilai_default';
}

function hitungPredikat(nilai) {
    if (nilai >= 90) return 'A (Sangat Baik)';
    if (nilai >= 80) return 'B (Baik)';
    if (nilai >= 70) return 'C (Cukup)';
    return 'D (Perlu Bimbingan)';
}

function muatTabelNilai() {
    const tbody = document.getElementById('tabel_nilai');
    if (!tbody) return;
    const data = JSON.parse(localStorage.getItem(getKunciNilai())) || [];
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; color:#64748b; padding:15px;">Belum ada data nilai siswa pada tahun ajaran ini.</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    data.forEach((item, i) => {
        const akhir = ((parseFloat(item.tugas) + parseFloat(item.uh) + parseFloat(item.ujian)) / 3).toFixed(1);
        const predikat = hitungPredikat(parseFloat(akhir));

        tbody.innerHTML += `<tr>
            <td>${i + 1}</td>
            <td><strong>${item.siswa}</strong></td>
            <td>Kelas ${item.kelas}</td>
            <td>${item.tugas}</td>
            <td>${item.uh}</td>
            <td>${item.ujian}</td>
            <td><strong>${akhir}</strong></td>
            <td>${predikat}</td>
            <td><button type="button" class="btn-merah" style="padding:4px 9px; font-size:0.75rem;" onclick="hapusNilai(${i})">Hapus</button></td>
        </tr>`;
    });
}

function simpanNilai(e) {
    e.preventDefault();
    const kunci = getKunciNilai();
    const data = JSON.parse(localStorage.getItem(kunci)) || [];

    data.push({
        siswa: document.getElementById('n_siswa').value.trim(),
        kelas: document.getElementById('n_kelas').value,
        tugas: document.getElementById('n_tugas').value,
        uh: document.getElementById('n_uh').value,
        ujian: document.getElementById('n_ujian').value
    });

    localStorage.setItem(kunci, JSON.stringify(data));
    document.getElementById('form_nilai').reset();
    muatDaftarKelas();
    muatTabelNilai();
}

function hapusNilai(index) {
    if (confirm('Yakin ingin menghapus nilai siswa ini?')) {
        const kunci = getKunciNilai();
        const data = JSON.parse(localStorage.getItem(kunci)) || [];
        data.splice(index, 1);
        localStorage.setItem(kunci, JSON.stringify(data));
        muatTabelNilai();
    }
}

function unduhNilaiCSV() {
    const data = JSON.parse(localStorage.getItem(getKunciNilai())) || [];
    if (data.length === 0) return alert('Belum ada data nilai untuk diunduh.');

    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru')) || {};
    let csv = [
        `DAFTAR NILAI SISWA - MTS. NURUL HUDA NW GONDANG`,
        `Nama Guru:,"${sesi.nama || '-'}",Mata Pelajaran:,"${sesi.mapel || '-'}",Tahun Ajaran:,"${sesi.tapel || '-'}"`,
        ``,
        `No,Nama Siswa,Kelas,Nilai Tugas,Ulangan Harian,Ujian STS/SAS,Nilai Akhir,Predikat`
    ];

    data.forEach((d, i) => {
        const akhir = ((parseFloat(d.tugas) + parseFloat(d.uh) + parseFloat(d.ujian)) / 3).toFixed(1);
        const predikat = hitungPredikat(parseFloat(akhir));
        csv.push(`${i + 1},"${d.siswa.replace(/"/g, '""')}","Kelas ${d.kelas}",${d.tugas},${d.uh},${d.ujian},${akhir},"${predikat}"`);
    });

    const blob = new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Nilai_${(sesi.nama || 'Guru').replace(/\s+/g, '_')}_${(sesi.tapel || '').replace('/', '-')}.csv`;
    a.click();
}


    const blob = new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Jurnal_${(sesi.nama || 'Guru').replace(/\s+/g, '_')}_${(sesi.tapel || '').replace('/', '-')}.csv`;
    a.click();
}

// --- 10. LOGIKA PRESENSI SISWA ---
function getKunciAbsen() {
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    return sesi ? `nh_absen_${sesi.user}_${sesi.tapel}` : 'nh_absen_default';
}

function muatTabelAbsen() {
    const tbody = document.getElementById('tabel_absen');
    if (!tbody) return;
    const data = JSON.parse(localStorage.getItem(getKunciAbsen())) || [];
    
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#64748b; padding:15px;">Belum ada catatan ketidakhadiran siswa pada tahun ajaran ini.</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    data.forEach((item, i) => {
        tbody.innerHTML += `<tr>
            <td>${i + 1}</td>
            <td>${item.tanggal}</td>
            <td><strong>${item.siswa}</strong></td>
            <td>Kelas ${item.kelas}</td>
            <td>${item.status}</td>
            <td>${item.ket || '-'}</td>
            <td><button type="button" class="btn-merah" style="padding:4px 9px; font-size:0.75rem;" onclick="hapusAbsen(${i})">Hapus</button></td>
        </tr>`;
    });
}

function simpanAbsen(e) {
    e.preventDefault();
    const kunci = getKunciAbsen();
    const data = JSON.parse(localStorage.getItem(kunci)) || [];

    data.push({
        tanggal: document.getElementById('a_tanggal').value,
        siswa: document.getElementById('a_siswa').value.trim(),
        kelas: document.getElementById('a_kelas').value,
        status: document.getElementById('a_status').value,
        ket: document.getElementById('a_ket').value.trim()
    });

    localStorage.setItem(kunci, JSON.stringify(data));
    document.getElementById('form_absen').reset();
    muatDaftarKelas();
    muatTabelAbsen();
}

function hapusAbsen(index) {
    if (confirm('Yakin ingin menghapus catatan presensi ini?')) {
        const kunci = getKunciAbsen();
        const data = JSON.parse(localStorage.getItem(kunci)) || [];
        data.splice(index, 1);
        localStorage.setItem(kunci, JSON.stringify(data));
        muatTabelAbsen();
    }
}

function unduhAbsenCSV() {
    const data = JSON.parse(localStorage.getItem(getKunciAbsen())) || [];
    if (data.length === 0) return alert('Belum ada data presensi untuk diunduh.');

    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru')) || {};
    let csv = [
        `REKAP KETIDAKHADIRAN SISWA - MTS. NURUL HUDA NW GONDANG`,
        `Nama Guru:,"${sesi.nama || '-'}",Mata Pelajaran:,"${sesi.mapel || '-'}",Tahun Ajaran:,"${sesi.tapel || '-'}"`,
        ``,
        `No,Tanggal,Nama Siswa,Kelas,Status Kehadiran,Keterangan`
    ];

    data.forEach((d, i) => {
        csv.push(`${i + 1},"${d.tanggal}","${d.siswa.replace(/"/g, '""')}","Kelas ${d.kelas}","${d.status}","${(d.ket || '-').replace(/"/g, '""')}"`);
    });

    const blob = new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Presensi_${(sesi.nama || 'Guru').replace(/\s+/g, '_')}_${(sesi.tapel || '').replace('/', '-')}.csv`;
    a.click();
}

