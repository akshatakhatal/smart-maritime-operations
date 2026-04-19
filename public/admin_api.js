(function () {
  if (!window.SMOApi) return;
  if (!SMOApi.requireRole(['ADMIN'])) return;

  let users = [];
  let ships = [];
  let ports = [];
  let cargoRecords = [];
  let editingShipId = null;
  let editingPortId = null;
  let editingCargoId = null;

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    const el = byId(id);
    if (el) el.innerText = String(value);
  }

  function statusClass(status) {
    const normalized = String(status || '').toUpperCase();
    if (normalized === 'ACTIVE' || normalized === 'AVAILABLE') return 'status-active';
    if (normalized === 'MAINTENANCE' || normalized === 'IN_VOYAGE') return 'status-maintenance';
    return 'status-inactive';
  }

  function statusLabel(status) {
    if (!status) return '';
    return status.replaceAll('_', ' ').replace(/\b\w/g, (m) => m.toUpperCase());
  }

  function shipStatusToApi(value) {
    const normalized = String(value || '').trim().toUpperCase().replaceAll(' ', '_');
    if (normalized === 'AVAILABLE') return 'AVAILABLE';
    if (normalized === 'IN_VOYAGE') return 'IN_VOYAGE';
    if (normalized === 'MAINTENANCE') return 'MAINTENANCE';
    if (normalized === 'INACTIVE') return 'INACTIVE';
    return 'AVAILABLE';
  }

  async function loadUsers() {
    users = await SMOApi.apiJson('/api/users');
    renderUsers(users);
  }

  function renderUsers(data) {
    const table = byId('userTable');
    if (!table) return;
    table.innerHTML = '';

    let pending = 0;
    let active = 0;
    let blocked = 0;

    data.forEach((u) => {
      const status = statusLabel(u.status);
      if (u.status === 'PENDING') pending++;
      if (u.status === 'ACTIVE') active++;
      if (u.status === 'BLOCKED') blocked++;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.id.slice(0, 8)}</td>
        <td>${u.fullName}</td>
        <td>${SMOApi.displayRole(u.role)}</td>
        <td>${u.email}</td>
        <td>${status}</td>
        <td></td>
      `;
      const actionsTd = tr.querySelector('td:last-child');

      if (u.role === 'ADMIN') {
        actionsTd.innerHTML = `<span style="color:#7fbcd2;">Protected</span>`;
      } else if (u.status === 'PENDING') {
        actionsTd.innerHTML = `<button class="approve" onclick="approveUser('${u.id}')">Approve</button>
          <button class="delete" onclick="blockUser('${u.id}')">Block</button>`;
      } else if (u.status === 'ACTIVE') {
        actionsTd.innerHTML = `<button class="block" onclick="blockUser('${u.id}')">Block</button>`;
      } else {
        actionsTd.innerHTML = `<button class="activate" onclick="activateUser('${u.id}')">Activate</button>`;
      }

      table.appendChild(tr);
    });

    setText('totalUsers', data.length);
    setText('pendingUsers', pending);
    setText('activeUsers', active);
    setText('blockedUsers', blocked);
  }

  async function updateUserStatus(userId, status) {
    await SMOApi.apiJson(`/api/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadUsers();
  }

  window.approveUser = async function (userId) {
    try {
      await updateUserStatus(userId, 'ACTIVE');
    } catch (e) {
      alert(e.message);
    }
  };

  window.blockUser = async function (userId) {
    try {
      await updateUserStatus(userId, 'BLOCKED');
    } catch (e) {
      alert(e.message);
    }
  };

  window.activateUser = async function (userId) {
    try {
      await updateUserStatus(userId, 'ACTIVE');
    } catch (e) {
      alert(e.message);
    }
  };

  window.deleteUser = function () {
    alert('Delete user endpoint is not enabled. Use Block instead.');
  };

  window.filterUsers = function () {
    const searchValue = (byId('searchUser')?.value || '').toLowerCase();
    const roleValue = byId('filterRole')?.value || '';
    const statusValue = byId('filterStatus')?.value || '';
    const rows = Array.from((byId('userTable') || document.createElement('tbody')).querySelectorAll('tr'));

    rows.forEach((row) => {
      const id = row.cells[0].innerText.toLowerCase();
      const name = row.cells[1].innerText.toLowerCase();
      const role = row.cells[2].innerText;
      const email = row.cells[3].innerText.toLowerCase();
      const status = row.cells[4].innerText;
      const matchesSearch = id.includes(searchValue) || name.includes(searchValue) || email.includes(searchValue);
      const matchesRole = !roleValue || role === roleValue;
      const matchesStatus = !statusValue || status === statusValue;
      row.style.display = matchesSearch && matchesRole && matchesStatus ? '' : 'none';
    });
  };

  async function loadShips() {
    ships = await SMOApi.apiJson('/api/ships');
    const table = byId('shipTable');
    if (!table) return;
    table.innerHTML = '';

    ships.forEach((s) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${s.shipCode}</td>
        <td>${s.name}</td>
        <td>${s.type}</td>
        <td>${s.capacityTons}</td>
        <td><span class="status-badge ${statusClass(s.status)}">${statusLabel(s.status)}</span></td>
        <td>
          <button class="approve" onclick="editShip('${s.id}')">Edit</button>
          <button class="delete" onclick="deleteShip('${s.id}')">Delete</button>
        </td>
      `;
      table.appendChild(tr);
    });

    populateCargoDropdowns();
    refreshReports();
  }

  window.openShipForm = function () {
    byId('shipForm').style.display = 'block';
  };

  window.closeShipForm = function () {
    byId('shipForm').style.display = 'none';
    editingShipId = null;
    ['shipId', 'shipName', 'imoNumber', 'ownerCompany', 'capacity', 'length', 'width'].forEach((id) => {
      const el = byId(id);
      if (el) el.value = '';
    });
    if (byId('shipType')) byId('shipType').value = '';
    if (byId('shipStatus')) byId('shipStatus').value = 'Available';
  };

  window.editShip = function (shipId) {
    const s = ships.find((x) => x.id === shipId);
    if (!s) return;
    editingShipId = shipId;
    byId('shipId').value = s.shipCode;
    byId('shipName').value = s.name;
    byId('imoNumber').value = s.imoNumber;
    byId('shipType').value = s.type;
    byId('capacity').value = s.capacityTons;
    byId('shipStatus').value = statusLabel(s.status);
    openShipForm();
  };

  window.saveShip = async function () {
    try {
      const payload = {
        shipCode: byId('shipId').value || `S-${Date.now().toString().slice(-6)}`,
        name: byId('shipName').value,
        imoNumber: byId('imoNumber').value || `IMO-${Date.now().toString().slice(-6)}`,
        type: byId('shipType').value,
        capacityTons: Number(byId('capacity').value || 0),
        status: shipStatusToApi(byId('shipStatus').value || 'Available'),
        currentPort: null,
      };

      if (editingShipId) {
        await SMOApi.apiJson(`/api/ships/${editingShipId}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await SMOApi.apiJson('/api/ships', { method: 'POST', body: JSON.stringify(payload) });
      }

      closeShipForm();
      await loadShips();
    } catch (e) {
      alert(e.message);
    }
  };

  window.deleteShip = async function (shipId) {
    if (!confirm('Delete this ship?')) return;
    try {
      await SMOApi.apiJson(`/api/ships/${shipId}`, { method: 'DELETE' });
      await loadShips();
    } catch (e) {
      alert(e.message);
    }
  };

  window.filterShips = function () {
    const search = (byId('searchShip')?.value || '').toLowerCase();
    const type = byId('filterShipType')?.value || '';
    const status = byId('filterShipStatus')?.value || '';

    const rows = Array.from((byId('shipTable') || document.createElement('tbody')).querySelectorAll('tr'));
    rows.forEach((row) => {
      const shipCode = row.cells[0].innerText.toLowerCase();
      const name = row.cells[1].innerText.toLowerCase();
      const shipType = row.cells[2].innerText;
      const rowStatus = row.cells[4].innerText;
      const ok = (shipCode.includes(search) || name.includes(search)) && (!type || shipType === type) && (!status || rowStatus === status);
      row.style.display = ok ? '' : 'none';
    });
  };

  async function loadPorts() {
    ports = await SMOApi.apiJson('/api/ports');
    renderPorts();
    populateCargoDropdowns();
    refreshReports();
  }

  window.renderPorts = function () {
    const table = byId('portTable');
    if (!table) return;
    table.innerHTML = '';

    ports.forEach((p) => {
      table.innerHTML += `
        <tr>
          <td>${p.portCode}</td>
          <td>${p.name}</td>
          <td>${p.country}</td>
          <td><span class="status-badge ${statusClass(p.status)}">${statusLabel(p.status)}</span></td>
          <td>
            <button class="approve" onclick="editPort('${p.id}')">Edit</button>
            <button class="delete" onclick="deletePort('${p.id}')">Delete</button>
          </td>
        </tr>
      `;
    });

    const emptyPorts = byId('emptyPorts');
    if (emptyPorts) emptyPorts.style.display = ports.length ? 'none' : 'block';
  };

  window.openPortForm = function () {
    byId('portForm').style.display = 'block';
  };

  window.closePortForm = function () {
    editingPortId = null;
    byId('portForm').style.display = 'none';
    ['portId', 'portName', 'portCountry'].forEach((id) => { if (byId(id)) byId(id).value = ''; });
    if (byId('portStatus')) byId('portStatus').value = 'Active';
  };

  window.editPort = function (portId) {
    const p = ports.find((x) => x.id === portId);
    if (!p) return;
    editingPortId = portId;
    byId('portId').value = p.portCode;
    byId('portName').value = p.name;
    byId('portCountry').value = p.country;
    byId('portStatus').value = statusLabel(p.status);
    openPortForm();
  };

  window.savePort = async function () {
    try {
      const payload = {
        portCode: byId('portId').value || `P-${Date.now().toString().slice(-5)}`,
        name: byId('portName').value,
        country: byId('portCountry').value,
        status: (byId('portStatus').value || 'Active').toUpperCase().replaceAll(' ', '_'),
      };

      if (editingPortId) {
        await SMOApi.apiJson(`/api/ports/${editingPortId}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await SMOApi.apiJson('/api/ports', { method: 'POST', body: JSON.stringify(payload) });
      }

      closePortForm();
      await loadPorts();
    } catch (e) {
      alert(e.message);
    }
  };

  window.deletePort = async function (portId) {
    if (!confirm('Delete this port?')) return;
    try {
      await SMOApi.apiJson(`/api/ports/${portId}`, { method: 'DELETE' });
      await loadPorts();
    } catch (e) {
      alert(e.message);
    }
  };

  window.filterPorts = function () {
    const search = (byId('searchPort')?.value || '').toLowerCase();
    const status = byId('filterPortStatus')?.value || '';
    const rows = Array.from((byId('portTable') || document.createElement('tbody')).querySelectorAll('tr'));
    rows.forEach((row) => {
      const id = row.cells[0].innerText.toLowerCase();
      const name = row.cells[1].innerText.toLowerCase();
      const rowStatus = row.cells[3].innerText;
      const ok = (id.includes(search) || name.includes(search)) && (!status || rowStatus === status);
      row.style.display = ok ? '' : 'none';
    });
  };

  async function loadCargo() {
    cargoRecords = await SMOApi.apiJson('/api/cargo');
    renderCargo();
    refreshReports();
  }

  window.populateCargoDropdowns = function () {
    const shipSelect = byId('cargoShip');
    const originSelect = byId('cargoOrigin');
    const destSelect = byId('cargoDestination');
    if (!shipSelect || !originSelect || !destSelect) return;

    shipSelect.innerHTML = '<option value="">Select Ship</option>';
    originSelect.innerHTML = '<option value="">Origin Port</option>';
    destSelect.innerHTML = '<option value="">Destination Port</option>';

    ships.forEach((s) => {
      shipSelect.innerHTML += `<option value="${s.id}">${s.name}</option>`;
    });

    ports.forEach((p) => {
      originSelect.innerHTML += `<option value="${p.id}">${p.name}</option>`;
      destSelect.innerHTML += `<option value="${p.id}">${p.name}</option>`;
    });
  };

  window.openCargoForm = function () {
    populateCargoDropdowns();
    byId('cargoForm').style.display = 'block';
  };

  window.closeCargoForm = function () {
    editingCargoId = null;
    byId('cargoForm').style.display = 'none';
    ['cargoId', 'cargoName', 'cargoWeight'].forEach((id) => { if (byId(id)) byId(id).value = ''; });
    if (byId('cargoShip')) byId('cargoShip').value = '';
    if (byId('cargoOrigin')) byId('cargoOrigin').value = '';
    if (byId('cargoDestination')) byId('cargoDestination').value = '';
    if (byId('cargoStatusForm')) byId('cargoStatusForm').value = 'Pending';
  };

  window.renderCargo = function () {
    const table = byId('cargoTable');
    if (!table) return;
    table.innerHTML = '';

    cargoRecords.forEach((c) => {
      const ship = ships.find((s) => s.id === c.shipId);
      const origin = ports.find((p) => p.id === c.originPortId);
      const dest = ports.find((p) => p.id === c.destinationPortId);

      table.innerHTML += `
        <tr>
          <td>${c.cargoCode}</td>
          <td>${c.description}</td>
          <td>${ship ? ship.name : '-'}</td>
          <td>${origin ? origin.name : '-'}</td>
          <td>${dest ? dest.name : '-'}</td>
          <td>${c.weightTons}</td>
          <td>${statusLabel(c.status)}</td>
          <td>
            <button class="approve" onclick="editCargo('${c.id}')">Edit</button>
            <button class="delete" onclick="deleteCargo('${c.id}')">Delete</button>
          </td>
        </tr>
      `;
    });

    const emptyCargo = byId('emptyCargo');
    if (emptyCargo) emptyCargo.style.display = cargoRecords.length ? 'none' : 'block';
    updateCargoSummary();
  };

  window.saveCargo = async function () {
    try {
      const payload = {
        cargoCode: byId('cargoId').value || `C-${Date.now().toString().slice(-6)}`,
        description: byId('cargoName').value,
        shipId: byId('cargoShip').value || undefined,
        originPortId: byId('cargoOrigin').value,
        destinationPortId: byId('cargoDestination').value,
        weightTons: Number(byId('cargoWeight').value || 0),
        status: (byId('cargoStatusForm').value || 'Pending').toUpperCase().replaceAll(' ', '_'),
      };

      if (!payload.description || !payload.originPortId || !payload.destinationPortId || !payload.weightTons) {
        alert('Please fill all fields!');
        return;
      }

      if (editingCargoId) {
        await SMOApi.apiJson(`/api/cargo/${editingCargoId}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await SMOApi.apiJson('/api/cargo', { method: 'POST', body: JSON.stringify(payload) });
      }

      closeCargoForm();
      await loadCargo();
    } catch (e) {
      alert(e.message);
    }
  };

  window.editCargo = function (cargoId) {
    const c = cargoRecords.find((x) => x.id === cargoId);
    if (!c) return;
    editingCargoId = cargoId;
    byId('cargoId').value = c.cargoCode;
    byId('cargoName').value = c.description;
    populateCargoDropdowns();
    if (byId('cargoShip')) byId('cargoShip').value = c.shipId || '';
    if (byId('cargoOrigin')) byId('cargoOrigin').value = c.originPortId;
    if (byId('cargoDestination')) byId('cargoDestination').value = c.destinationPortId;
    byId('cargoWeight').value = c.weightTons;
    byId('cargoStatusForm').value = statusLabel(c.status);
    openCargoForm();
  };

  window.deleteCargo = async function (cargoId) {
    if (!confirm('Are you sure you want to delete this cargo?')) return;
    try {
      await SMOApi.apiJson(`/api/cargo/${cargoId}`, { method: 'DELETE' });
      await loadCargo();
    } catch (e) {
      alert(e.message);
    }
  };

  window.filterCargo = function () {
    const search = (byId('searchCargo')?.value || '').toLowerCase();
    const status = byId('filterCargoStatus')?.value || '';

    const rows = Array.from((byId('cargoTable') || document.createElement('tbody')).querySelectorAll('tr'));
    rows.forEach((row) => {
      const id = row.cells[0].innerText.toLowerCase();
      const name = row.cells[1].innerText.toLowerCase();
      const ship = row.cells[2].innerText.toLowerCase();
      const rowStatus = row.cells[6].innerText;
      const ok = (id.includes(search) || name.includes(search) || ship.includes(search)) && (!status || rowStatus === status);
      row.style.display = ok ? '' : 'none';
    });
  };

  window.updateCargoSummary = function () {
    const total = cargoRecords.length;
    const pending = cargoRecords.filter((c) => c.status === 'PENDING').length;
    const inTransit = cargoRecords.filter((c) => c.status === 'IN_TRANSIT').length;
    const delivered = cargoRecords.filter((c) => c.status === 'DELIVERED').length;
    setText('totalCargo', total);
    setText('pendingCargo', pending);
    setText('inTransitCargo', inTransit);
    setText('deliveredCargo', delivered);
  };

  window.filterCargoStatus = function (status) {
    const select = byId('filterCargoStatus');
    if (select) select.value = status;
    filterCargo();
  };

  window.updateReportSummary = async function () {
    try {
      const summary = await SMOApi.apiJson('/api/reports/summary');
      setText('reportTotalUsers', summary.users);
      setText('reportTotalShips', summary.ships);
      setText('reportTotalPorts', summary.ports);
      setText('reportTotalCargo', summary.cargo);
    } catch (_e) {}
  };

  window.generateReport = function (type) {
    alert(`Report for ${type.toUpperCase()} can be exported below.`);
  };

  window.exportTableToCSV = async function (type) {
    try {
      const res = await SMOApi.apiFetch(`/api/reports/${type}/csv`);
      if (!res.ok) throw new Error('Export failed');
      const csv = await res.text();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_report.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message);
    }
  };

  window.refreshReports = function () {
    updateReportSummary();
  };

  const oldLogout = window.logout;
  window.logout = async function () {
    try {
      await SMOApi.apiJson('/api/auth/logout', { method: 'POST' });
    } catch (_e) {}
    SMOApi.clearAuth();
    if (typeof oldLogout === 'function') {
      window.location.href = '/login';
    } else {
      window.location.href = '/login';
    }
  };

  async function bootstrapAdminPage() {
    await Promise.all([loadUsers(), loadShips(), loadPorts(), loadCargo()]);
    await updateReportSummary();
  }

  bootstrapAdminPage().catch((e) => {
    alert('Failed to load admin data: ' + e.message);
  });
})();
