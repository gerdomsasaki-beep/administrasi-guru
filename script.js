// 1. Muat daftar Mata Pelajaran & Tahun Ajaran dari data.json
async function muatDataMaster() {
    try {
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

// 4. Validasi dan proses masuk (Login)
function aksiLogin() {
    const user = document.getElementById('in_user').value.trim();
    const pass = document.getElementById('in_pass').value;
    const kotakPass = document.getElementById('in_pass');

    document.getElementById('err_user').style.display = user ? 'none' : 'block';
    document.getElementById('err_pass').style.display = pass ? 'none' : 'block';
    document.getElementById('err_min').style.display = (pass.length > 0 && pass.length < 6) ? 'block' : 'none';
    kotakPass.style.borderColor = (!pass || pass.length < 6) ? '#dc2626' : '#cbd5e1';

    if (!user || pass.length < 6) return;

    let daftarAkun = JSON.parse(localStorage.getItem('nh_akun_guru')) || [];
    const akunCocok = daftarAkun.find(a => a.user === user && a.pass === pass);

    if (!akunCocok) {
        return alert('Akun tidak ditemukan atau Password salah! Klik tulisan "Daftar" jika belum punya akun.');
    }

    localStorage.setItem('nh_sesi_guru', JSON.stringify(akunCocok));
    tampilkanDasbor(akunCocok);
}

// 5. Tampilkan dasbor setelah login sukses
function tampilkanDasbor(guru) {
    document.getElementById('layar_login').style.display = 'none';
    document.getElementById('layar_aplikasi').style.display = 'block';
    document.getElementById('info_guru_login').innerText = `Guru Aktif: ${guru.nama} | Mapel: ${guru.mapel} | TA: ${guru.tapel}`;
}

function aksiLogout() {
    localStorage.removeItem('nh_sesi_guru');
    location.reload();
}

window.onload = function() {
    muatDataMaster();
    const sesi = JSON.parse(localStorage.getItem('nh_sesi_guru'));
    if (sesi) tampilkanDasbor(sesi);
};
