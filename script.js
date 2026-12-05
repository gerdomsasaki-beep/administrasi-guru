// 1. Muat daftar Mata Pelajaran & Tahun Ajaran dari data.json
async function muatDataMaster() {
    try {
                const selectTahunMasuk = document.getElementById('pilih_tahun_masuk');
        if (selectTahunMasuk) {
            selectTahunMasuk.innerHTML = '';
            data.tahun_ajaran.forEach(ta => {
                selectTahunMasuk.innerHTML += `<option value="${ta}">${ta}</option>`;
            });

        const res = await fetch('data.json');
        const data = await res.json();

        const selectMapel = document.getElementById('reg_mapel');
        selectMapel.innerHTML = '';
        data.mata_pelajaran.forEach(mapel => {
            selectMapel.innerHTML += `<option value="${mapel}">${mapel}</option>`;
        });

        const selectTapel = document.getElementById('reg_tapel');
        selectTapel.innerHTML = '';
        data.tahun_ajaran.forEach(ta => {
            selectTapel.innerHTML += `<option value="${ta}">${ta}</option>`;
        });
    } catch (e) {
        console.error('Gagal memuat data.json:', e);
    }
}

// 2. Pindah tampilan antara Form Login dan Form Daftar
function bukaDaftar(tampil) {
    document.getElementById('box_login').style.display = tampil ? 'none' : 'block';
    document.getElementById('box_daftar').style.display = tampil ? 'block' : 'none';
}

// 3. Simpan pendaftaran guru baru
function aksiDaftar() {
    const nama = document.getElementById('reg_nama').value.trim();
    const user = document.getElementById('reg_user').value.trim();
    const mapel = document.getElementById('reg_mapel').value;
    const tapel = document.getElementById('reg_tapel').value;
    const pass = document.getElementById('reg_pass').value;

    if (!nama || !user) return alert('Nama Lengkap dan NIP/Email wajib diisi!');
    if (pass.length < 6) return alert('Password minimal 6 karakter!');

    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    if (daftarAkun.some(akun => akun.user === user)) {
        return alert('NIP atau Email ini sudah terdaftar! Silakan langsung Login.');
    }

    daftarAkun.push({ nama, user, mapel, tapel, pass });
    localStorage.setItem('nh_akun_guru', JSON.stringify(daftarAkun));

    alert('Pendaftaran berhasil! Silakan login menggunakan NIP/Email dan Password Anda.');
    document.getElementById('in_user').value = user;
    document.getElementById('in_pass').value = '';
    bukaDaftar(false);
}

// 4. Validasi Login -> Arahkan ke Layar Pilih Role
function aksiLogin() {
    const user = document.getElementById('in_user').value.trim();
    const pass = document.getElementById('in_pass').value;
    const kotakPass = document.getElementById('in_pass');

    document.getElementById('err_user').style.display = user ? 'none' : 'block';
    document.getElementById('err_pass').style.display = pass ? 'none' : 'block';
    document.getElementById('err_min').style.display = (pass.length > 0 && pass.length < 6) ? 'block' : 'none';
    kotakPass.style.borderColor = (!pass || pass.length < 6) ? '#dc2626' : '#cbd5e1';

    if (!user || pass.length < 6) return;

    // Jika login memakai akun admin bawaan
    if (user === 'admin' && pass === 'admin123') {
        const akunAdmin = { nama: 'Administrator Madrasah', user: 'admin', mapel: 'Semua Mapel', tapel: '2026/2027', isAdmin: true };
        localStorage.setItem('nh_sesi_sementara', JSON.stringify(akunAdmin));
        bukaLayarRole(akunAdmin);
        return;
    }

    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    const akunCocok = daftarAkun.find(a => a.user === user && a.pass === pass);

    if (!akunCocok) {
        return alert('Akun tidak ditemukan atau Password salah! Klik tulisan "Daftar" jika belum punya akun.');
    }

    localStorage.setItem('nh_sesi_sementara', JSON.stringify(akunCocok));
    bukaLayarRole(akunCocok);
}

// 5. Tampilkan Layar Pilih Role & Tahun (Seperti e-RKAM)
function bukaLayarRole(akun) {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_role').style.display = 'block';
    
    const roleSelect = document.getElementById('pilih_role_masuk');
    // Jika bukan admin bawaan, sembunyikan opsi Kepala Madrasah / Admin
    roleSelect.innerHTML = `
        <option value="Guru Mata Pelajaran">Guru Mata Pelajaran</option>
        <option value="Wali Kelas">Wali Kelas</option>
        ${akun.isAdmin ? '<option value="Kepala Madrasah / Admin">Kepala Madrasah / Admin</option>' : ''}
    `;
    if (akun.isAdmin) roleSelect.value = 'Kepala Madrasah / Admin';
}

// 6. Konfirmasi Role & Masuk ke Dasbor yang Sesuai
function konfirmasiRoleMasuk() {
    const akun = JSON.parse(localStorage.getItem('nh_sesi_sementara'));
    const roleDipilih = document.getElementById('pilih_role_masuk').value;
    const tahunDipilih = document.getElementById('pilih_tahun_masuk').value;

    const sesiLengkap = { ...akun, role: roleDipilih, tapel: tahunDipilih };
    localStorage.setItem('nh_sesi_guru', JSON.stringify(sesiLengkap));

    document.getElementById('layar_role').style.display = 'none';

    if (roleDipilih === 'Kepala Madrasah / Admin') {
        tampilkanAdmin();
    } else {
        tampilkanDasbor(sesiLengkap);
    }
}

// 7. Tampilkan Dasbor Guru
function tampilkanDasbor(guru) {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_role').style.display = 'none';
    document.getElementById('layar_aplikasi').style.display = 'block';
    document.getElementById('info_guru_login').innerText = `${guru.nama} | Role: ${guru.role || 'Guru'} | Mapel: ${guru.mapel} | TA: ${guru.tapel}`;
}

// 8. Panel Admin Kelola Akun Guru
function tampilkanAdmin() {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_role').style.display = 'none';
    document.getElementById('layar_admin').style.display = 'block';
    muatTabelAdmin();
}

function muatTabelAdmin() {
    const tbody = document.getElementById('tabel_akun_admin');
    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    
    if (daftarAkun.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="padding:15px; text-align:center; color:#64748b;">Belum ada guru yang mendaftar.</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    daftarAkun.forEach((g, i) => {
        tbody.innerHTML += `
            <tr>
                <td style="padding:8px; border:1px solid #a7f3d0;">${i + 1}</td>
                <td style="padding:8px; border:1px solid #a7f3d0;"><strong>${g.nama}</strong></td>
                <td style="padding:8px; border:1px solid #a7f3d0;">${g.user}</td>
                <td style="padding:8px; border:1px solid #a7f3d0;">${g.mapel} (${g.tapel})</td>
                <td style="padding:8px; border:1px solid #a7f3d0; font-family:monospace;">${g.pass}</td>
                <td style="padding:8px; border:1px solid #a7f3d0;">
                    <button class="btn-merah" style="padding:5px 10px; font-size:0.78rem;" onclick="hapusAkunGuru(${i})">Hapus</button>
                </td>
            </tr>
        `;
    });
}

function hapusAkunGuru(index) {
    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    if (confirm(`Yakin ingin menghapus pendaftaran guru "${daftarAkun[index].nama}"?`)) {
        daftarAkun.splice(index, 1);
        localStorage.setItem('nh_akun_guru', JSON.stringify(daftarAkun));
        muatTabelAdmin();
    }
}

function aksiLogout() {
    localStorage.removeItem('nh_sesi_guru');
    localStorage.removeItem('nh_sesi_sementara');
    location.reload();
}

window.onload = function() {
    muatDataMaster();
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    if (sesi) {
        if (sesi.role === 'Kepala Madrasah / Admin') tampilkanAdmin();
        else tampilkanDasbor(sesi);
    }
};

