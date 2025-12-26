// Load saved data when popup opens
document.addEventListener('DOMContentLoaded', function () {
  loadSavedData();
  setupEventListeners();
});

// Setup all event listeners
function setupEventListeners() {
  // Tab switching
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const tabName = this.getAttribute('data-tab');
      switchTab(tabName);
    });
  });

  // Collapsible sections
  const collapsibleHeaders = document.querySelectorAll('.section-header.clickable');
  collapsibleHeaders.forEach(header => {
    header.addEventListener('click', function () {
      const targetId = this.getAttribute('data-target');
      toggleSection(targetId, this);
    });
  });

  // Save buttons
  document.getElementById('saveBtn').addEventListener('click', saveDataAtasan);
  document.getElementById('saveJabatanBtn').addEventListener('click', saveDataJabatan);

  // Fill buttons
  document.getElementById('fillAtasanBtn').addEventListener('click', fillFormAtasan);
  document.getElementById('fillJabatanBtn').addEventListener('click', fillFormJabatan);
}

// Switch between tabs
function switchTab(tabName) {
  // Update tab buttons
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    if (btn.getAttribute('data-tab') === tabName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update tab content
  const tabContents = document.querySelectorAll('.tab-content');
  tabContents.forEach(content => {
    if (content.id === 'tab-' + tabName) {
      content.classList.add('active');
    } else {
      content.classList.remove('active');
    }
  });
}

// Toggle collapsible section
function toggleSection(targetId, header) {
  const content = document.getElementById(targetId);

  if (content.classList.contains('collapsed')) {
    content.classList.remove('collapsed');
    header.classList.remove('collapsed');
  } else {
    content.classList.add('collapsed');
    header.classList.add('collapsed');
  }
}

// Load data from Chrome storage
function loadSavedData() {
  chrome.storage.local.get([
    'nip', 'jabatan', 'unitKerja',
    'nipPenilai', 'jabatanPenilai', 'unitKerjaPenilai',
    'unitKerjaJabatan'
  ], function (result) {
    // Atasan Form (Target & Realisasi)
    if (result.nip) document.getElementById('nip').value = result.nip;
    if (result.jabatan) document.getElementById('jabatan').value = result.jabatan;
    if (result.unitKerja) document.getElementById('unitKerja').value = result.unitKerja;

    // Atasan Penilai
    if (result.nipPenilai) document.getElementById('nipPenilai').value = result.nipPenilai;
    if (result.jabatanPenilai) document.getElementById('jabatanPenilai').value = result.jabatanPenilai;
    if (result.unitKerjaPenilai) document.getElementById('unitKerjaPenilai').value = result.unitKerjaPenilai;

    // Edit Jabatan
    if (result.unitKerjaJabatan) document.getElementById('unitKerjaJabatan').value = result.unitKerjaJabatan;
  });
}

// Save data for Edit Atasan tab
function saveDataAtasan() {
  const nip = document.getElementById('nip').value;
  const jabatan = document.getElementById('jabatan').value;
  const unitKerja = document.getElementById('unitKerja').value;

  const nipPenilai = document.getElementById('nipPenilai').value;
  const jabatanPenilai = document.getElementById('jabatanPenilai').value;
  const unitKerjaPenilai = document.getElementById('unitKerjaPenilai').value;

  // Validate at least first set is filled
  if (!nip || !jabatan || !unitKerja) {
    showStatus('statusAtasan', '⚠️ Harap isi minimal data Atasan Form!', 'error');
    return;
  }

  chrome.storage.local.set({
    nip: nip,
    jabatan: jabatan,
    unitKerja: unitKerja,
    nipPenilai: nipPenilai,
    jabatanPenilai: jabatanPenilai,
    unitKerjaPenilai: unitKerjaPenilai
  }, function () {
    showStatus('statusAtasan', '✅ Data Atasan berhasil disimpan!', 'success');
  });
}

// Save data for Edit Jabatan tab
function saveDataJabatan() {
  const unitKerjaJabatan = document.getElementById('unitKerjaJabatan').value;

  if (!unitKerjaJabatan) {
    showStatus('statusJabatan', '⚠️ Harap isi Unit Kerja!', 'error');
    return;
  }

  chrome.storage.local.set({
    unitKerjaJabatan: unitKerjaJabatan
  }, function () {
    showStatus('statusJabatan', '✅ Data Unit Kerja berhasil disimpan!', 'success');
  });
}

// Fill form for Edit Atasan
function fillFormAtasan() {
  chrome.storage.local.get([
    'nip', 'jabatan', 'unitKerja',
    'nipPenilai', 'jabatanPenilai', 'unitKerjaPenilai'
  ], function (result) {
    if (!result.nip || !result.jabatan || !result.unitKerja) {
      showStatus('statusAtasan', '⚠️ Harap simpan data Atasan Form terlebih dahulu!', 'error');
      return;
    }

    // Get active tab
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      // Send message to content script with both data sets
      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'fillFormAtasan',
        data: {
          // Atasan Form (Target & Realisasi)
          nip: result.nip,
          jabatan: result.jabatan,
          unitKerja: result.unitKerja,
          // Atasan Penilai
          nipPenilai: result.nipPenilai || result.nip,
          jabatanPenilai: result.jabatanPenilai || result.jabatan,
          unitKerjaPenilai: result.unitKerjaPenilai || result.unitKerja
        }
      }, function (response) {
        if (chrome.runtime.lastError) {
          showStatus('statusAtasan', '❌ Gagal mengisi form. Pastikan halaman sudah dimuat.', 'error');
        } else if (response && response.success) {
          showStatus('statusAtasan', '✨ Form berhasil diisi!', 'success');
        } else {
          showStatus('statusAtasan', '⚠️ Form tidak ditemukan di halaman ini.', 'info');
        }
      });
    });
  });
}

// Fill form for Edit Jabatan
function fillFormJabatan() {
  chrome.storage.local.get(['unitKerjaJabatan'], function (result) {
    if (!result.unitKerjaJabatan) {
      showStatus('statusJabatan', '⚠️ Harap simpan data Unit Kerja terlebih dahulu!', 'error');
      return;
    }

    // Get active tab
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'fillFormJabatan',
        data: {
          unitKerja: result.unitKerjaJabatan
        }
      }, function (response) {
        if (chrome.runtime.lastError) {
          showStatus('statusJabatan', '❌ Gagal mengisi form. Pastikan modal Edit Jabatan sudah terbuka.', 'error');
        } else if (response && response.success) {
          showStatus('statusJabatan', '✨ Unit Kerja berhasil diisi!', 'success');
        } else {
          showStatus('statusJabatan', '⚠️ Field Unit Kerja tidak ditemukan. Pastikan modal Edit Jabatan sudah terbuka.', 'info');
        }
      });
    });
  });
}

// Show status message
function showStatus(statusId, message, type) {
  const statusDiv = document.getElementById(statusId);
  statusDiv.textContent = message;
  statusDiv.className = 'status ' + type;
  statusDiv.classList.remove('hidden');

  // Hide after 3 seconds
  setTimeout(function () {
    statusDiv.classList.add('hidden');
  }, 3000);
}
