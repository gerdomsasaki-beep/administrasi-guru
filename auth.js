let tahunAktifMaster = "2026/2027";

async function muatDataMaster() {
    try {
        const res = await fetch('data.json');
        const data = await res.json();
        tahunAktifMaster = data.tahun_aktif || "2026/2027";

        const badge = document.getElementById('badge_tahun_login');
        if (badge) badge.innerText = `TAHUN AJARAN ${tahunAktifMaster}`;

        const selectMapel = document.getElementById('reg_mapel');
        if (selectMapel) {
            selectMapel.innerHTML = '';
            data.mata_pelajaran.forEach(m => {
                selectMapel.innerHTML += `<option value="${m}">${m}</option>`;
            });
        }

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

function bukaDaftar(tampil) {
    document.getElementById('box_login').style.display = tampil ? 'none' : 'block';
    document.getElementById('box_daftar').style.display = tampil ? 'block' : 'none';
}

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

function aksiLogin() {
    const user = document.getElementById('in_user').value.trim();
    const pass = document.getElementById('in_pass').value;
    const kotakPass = document.getElementById('in_pass');

    document.getElementById('err_user').style.display = user ? 'none' : 'block';
    document.getElementById('err_pass').style.display = pass ? 'none' : 'block';
    document.getElementById('err_min').style.display = (pass.length > 0 && pass.length < 6) ? 'block' : 'none';
    kotakPass.style.borderColor = (!pass || pass.length < 6) ? '#dc2626' : '#cbd5e1';

    if (!user || pass.length < 6) return;

    if (user === 'Admin' && pass === 'admin2576') {
        const admin = { nama: 'Administrator Madrasah', user: 'Admin', mapel: 'Semua Mapel', isAdmin: true };
        localStorage.setItem('nh_sesi_sementara', JSON.stringify(admin));
        bukaLayarRole(admin);
        return;
    }

    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    const cocok = daftarAkun.find(a => a.user === user && a.pass === pass);
    if (!cocok) return alert('Akun tidak ditemukan atau Password salah! Silakan klik "Daftar" terlebih dahulu.');

    localStorage.setItem('nh_sesi_sementara', JSON.stringify(cocok));
    bukaLayarRole(cocok);
}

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

function tampilkanDasbor(guru) {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_role').style.display = 'none';
    document.getElementById('layar_aplikasi').style.display = 'block';
    document.getElementById('info_guru_login').innerText = `${guru.nama} | Role: ${guru.role} | Mapel: ${guru.mapel} | TA: ${guru.tapel}`;
    if (typeof muatSemuaFitur === 'function') muatSemuaFitur();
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
