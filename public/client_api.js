(function () {
  if (!window.SMOApi) return;
  if (!SMOApi.requireRole(['CLIENT', 'ADMIN'])) return;

  let ships = [];
  let cargo = [];
  let voyages = [];
  let ports = [];

  function byId(id) {
    return document.getElementById(id);
  }

  function syncPortSelectors(sourceId, targetId) {
    const source = byId(sourceId);
    const target = byId(targetId);
    if (!source || !target) return;
    source.addEventListener('change', () => {
      target.value = source.value;
    });
  }

  function selectedRoutePorts() {
    const requestOrigin = byId('requestOriginPort')?.value || '';
    const requestDestination = byId('requestDestinationPort')?.value || '';
    const plannerOrigin = byId('originPort')?.value || '';
    const plannerDestination = byId('destinationPort')?.value || '';

    return {
      originId: requestOrigin || plannerOrigin,
      destinationId: requestDestination || plannerDestination,
    };
  }

  async function loadShipsForClient() {
    try {
      ships = await SMOApi.apiJson('/api/ships');
      const select = byId('clientShipSelect');
      if (select) {
        select.innerHTML = '<option value="">Select Ship</option>';
        ships.forEach((s) => {
          select.innerHTML += `<option value="${s.id}">${s.name}</option>`;
        });
      }

      const preferredShip = byId('preferredShip');
      if (preferredShip) {
        preferredShip.innerHTML = '<option value="">Auto Assign</option>';
        ships.forEach((s) => {
          preferredShip.innerHTML += `<option value="${s.id}">${s.name}</option>`;
        });
      }
    } catch (_e) {}
  }

  async function loadCargoForClient() {
    try {
      cargo = await SMOApi.apiJson('/api/cargo');
      const select = byId('cargoSelect');
      if (!select) return;
      select.innerHTML = '<option value="">Select Cargo ID</option>';
      cargo.forEach((c) => {
        select.innerHTML += `<option value="${c.id}">${c.cargoCode}</option>`;
      });
    } catch (_e) {}
  }

  async function loadVoyagesForClient() {
    try {
      voyages = await SMOApi.apiJson('/api/voyages');
    } catch (_e) {
      voyages = [];
    }
  }

  async function loadPortsForClient() {
    try {
      ports = await SMOApi.apiJson('/api/ports');
      const origin = byId('originPort');
      const destination = byId('destinationPort');
      const requestOrigin = byId('requestOriginPort');
      const requestDestination = byId('requestDestinationPort');
      if (origin) {
        origin.innerHTML = '<option value="">Select Origin</option>';
        ports.forEach((p) => {
          origin.innerHTML += `<option value="${p.id}">${p.name}</option>`;
        });
      }
      if (destination) {
        destination.innerHTML = '<option value="">Select Destination</option>';
        ports.forEach((p) => {
          destination.innerHTML += `<option value="${p.id}">${p.name}</option>`;
        });
      }
      if (requestOrigin) {
        requestOrigin.innerHTML = '<option value="">Select Origin</option>';
        ports.forEach((p) => {
          requestOrigin.innerHTML += `<option value="${p.id}">${p.name}</option>`;
        });
      }
      if (requestDestination) {
        requestDestination.innerHTML = '<option value="">Select Destination</option>';
        ports.forEach((p) => {
          requestDestination.innerHTML += `<option value="${p.id}">${p.name}</option>`;
        });
      }
    } catch (_e) {
      ports = [];
    }
  }

  window.loadShipStatus = function () {
    const id = byId('clientShipSelect')?.value;
    const card = byId('shipStatusCard');
    if (!id || !card) {
      if (card) card.style.display = 'none';
      return;
    }

    const ship = ships.find((s) => s.id === id);
    if (!ship) return;

    card.style.display = 'block';
    byId('shipNameTitle').innerText = 'Ship ' + ship.name;
    byId('shipStatus').innerText = String(ship.status || '').replaceAll('_', ' ');
    byId('shipLocation').innerText = ship.currentPort || 'Unknown';
    byId('shipSpeed').innerText = '-';

    const latestVoyage = voyages.find((v) => v.shipId === ship.id);
    byId('shipETA').innerText = latestVoyage?.arrivalDate ? new Date(latestVoyage.arrivalDate).toLocaleDateString() : '-';

    const tbody = document.querySelector('#shipStatusCard tbody');
    if (tbody) {
      if (latestVoyage) {
        tbody.innerHTML = `<tr>
          <td>${latestVoyage.departurePort?.name || '-'}</td>
          <td>${latestVoyage.arrivalPort?.name || '-'}</td>
          <td>${new Date(latestVoyage.departureDate).toLocaleDateString()}</td>
          <td>${latestVoyage.arrivalDate ? new Date(latestVoyage.arrivalDate).toLocaleDateString() : '-'}</td>
        </tr>`;
      } else {
        tbody.innerHTML = '<tr><td colspan="4">No voyage route found</td></tr>';
      }
    }
  };

  window.loadCargoProgress = function () {
    const id = byId('cargoSelect')?.value;
    const card = byId('cargoCard');
    if (!id || !card) {
      if (card) card.style.display = 'none';
      return;
    }

    const item = cargo.find((c) => c.id === id);
    if (!item) return;

    card.style.display = 'block';
    byId('cargoId').innerText = item.cargoCode;

    let progress = 10;
    if (item.status === 'PENDING') progress = 25;
    if (item.status === 'IN_TRANSIT') progress = 70;
    if (item.status === 'DELIVERED') progress = 100;

    byId('progressFill').style.width = progress + '%';
    byId('progressText').innerText = progress + '% Completed';
  };

  window.loadReports = async function () {
    const fromDate = byId('fromDate')?.value || '';
    const toDate = byId('toDate')?.value || '';
    const isoDate = /^\d{4}-\d{2}-\d{2}$/;
    if (fromDate && !isoDate.test(fromDate)) {
      alert('Please select a valid From date using calendar.');
      return;
    }
    if (toDate && !isoDate.test(toDate)) {
      alert('Please select a valid To date using calendar.');
      return;
    }
    if (fromDate && toDate && fromDate > toDate) {
      alert('From date cannot be after To date.');
      return;
    }

    const reportType = byId('reportType')?.value || '';
    const entityMap = {
      'Shipment Report': 'ships',
      'Cargo Report': 'cargo',
      Invoice: 'ports',
      'Compliance Report': 'users',
    };
    const selectedEntity = entityMap[reportType] || 'cargo';

    const tbody = byId('reportTableBody');
    if (!tbody) return;
    tbody.innerHTML = `
      <tr>
        <td>RPT-${Date.now().toString().slice(-6)}</td>
        <td>${reportType || 'Cargo Report'}</td>
        <td>${fromDate || '-'} to ${toDate || '-'}</td>
        <td><span class="status ready">Ready</span></td>
        <td><button class="download-btn" onclick="downloadReport('${selectedEntity}')">Download</button></td>
      </tr>
    `;
  };

  window.downloadReport = async function (entity) {
    const res = await SMOApi.apiFetch(`/api/reports/${entity}/csv`);
    const csv = await res.text();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entity}_report.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  window.loadShips = async function () {
    const type = byId('shipType')?.value || '';
    const minCapacityLabel = byId('capacity')?.value || '';
    const minCapacity = Number(String(minCapacityLabel).replace(/[^\d]/g, '')) || 0;
    const grid = byId('shipGrid');
    if (!grid) return;

    grid.innerHTML = '';

    const filtered = ships.filter((s) => {
      const byType = !type || s.type === type;
      const byCapacity = !minCapacity || Number(s.capacityTons) >= minCapacity;
      return byType && byCapacity;
    });

    if (!filtered.length) {
      grid.innerHTML = '<div class="summary-card">No ships found for selected filters.</div>';
      return;
    }

    filtered.forEach((s) => {
      const card = document.createElement('div');
      card.className = 'ship-card';
      card.innerHTML = `
        <h3>${s.name}</h3>
        <p class="ship-meta">${s.type} • IMO ${s.imoNumber}</p>
        <div class="ship-stats">
          <div><span>Capacity</span><b>${s.capacityTons}</b></div>
          <div><span>Status</span><b>${String(s.status || '').replaceAll('_', ' ')}</b></div>
        </div>
        <button class="select-btn" onclick="selectShipForRequest('${s.id}')">Select Ship</button>
      `;
      grid.appendChild(card);
    });
  };

  window.selectShipForRequest = function (shipId) {
    const preferred = byId('preferredShip');
    if (preferred) preferred.value = shipId;
    alert('Ship selected for cargo request.');
  };

  window.confirmRoute = function () {
    const { originId, destinationId } = selectedRoutePorts();
    if (!originId || !destinationId) {
      alert('Please select both ports');
      return;
    }
    if (originId === destinationId) {
      alert('Origin and destination cannot be the same');
      return;
    }

    const origin = ports.find((p) => p.id === originId);
    const destination = ports.find((p) => p.id === destinationId);
    const seed = (origin?.name.length || 5) + (destination?.name.length || 5);
    const distance = 600 + seed * 40;
    const etaDays = Math.max(2, Math.round(distance / 300));

    byId('distance').innerText = `${distance} NM`;
    byId('eta').innerText = `${etaDays} days`;
    byId('routeStatus').innerText = 'Confirmed';
  };

  window.submitCargoRequest = async function () {
    const type = byId('cargoType').value;
    const weight = Number(byId('cargoWeight').value || 0);
    const departureDate = byId('departureDate')?.value || '';
    const compliance = byId('compliance').checked;

    if (!type || !weight) {
      alert('Please fill required cargo details');
      return;
    }
    if (!compliance) {
      alert('Please confirm regulatory compliance');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(departureDate)) {
      alert('Please select expected departure date from calendar.');
      return;
    }

    if (ports.length < 2) {
      alert('Ports are not configured yet. Ask admin to add ports.');
      return;
    }

    const preferredShipId = byId('preferredShip')?.value || undefined;
    const { originId, destinationId } = selectedRoutePorts();
    const selectedOriginId = originId || ports[0].id;
    const selectedDestinationId = destinationId || ports[1].id;

    await SMOApi.apiJson('/api/cargo', {
      method: 'POST',
      body: JSON.stringify({
        cargoCode: `C-REQ-${Date.now().toString().slice(-6)}`,
        description: `${type} cargo request`,
        weightTons: weight,
        shipId: preferredShipId,
        originPortId: selectedOriginId,
        destinationPortId: selectedDestinationId,
        status: 'PENDING',
      }),
    });

    alert('Cargo Transport Request Submitted Successfully! Status: Pending');
    await loadCargoForClient();
  };

  const oldLogout = window.logout;
  window.logout = async function () {
    try {
      await SMOApi.apiJson('/api/auth/logout', { method: 'POST' });
    } catch (_e) {}
    SMOApi.clearAuth();
    if (typeof oldLogout === 'function') oldLogout();
    window.location.href = '/login';
  };

  function bindLogoutButton() {
    const logoutBtn = document.querySelector('.logout');
    if (logoutBtn) logoutBtn.addEventListener('click', () => window.logout());
  }

  bindLogoutButton();
  document.addEventListener('DOMContentLoaded', bindLogoutButton);
  syncPortSelectors('originPort', 'requestOriginPort');
  syncPortSelectors('destinationPort', 'requestDestinationPort');
  syncPortSelectors('requestOriginPort', 'originPort');
  syncPortSelectors('requestDestinationPort', 'destinationPort');

  Promise.all([loadShipsForClient(), loadCargoForClient(), loadVoyagesForClient(), loadPortsForClient()]).catch(() => {});
})();
