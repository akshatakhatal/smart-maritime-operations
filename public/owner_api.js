(function () {
  if (!window.SMOApi) return;
  if (!SMOApi.requireRole(['SHIP_OWNER', 'ADMIN'])) return;

  let shipsCache = [];
  let voyagesCache = [];

  function byId(id) {
    return document.getElementById(id);
  }

  function statusToApi(value) {
    return (value || 'Available').toUpperCase().replaceAll(' ', '_');
  }

  function currentYear() {
    return new Date().getFullYear();
  }

  function isValidYear(value) {
    if (!/^\d{4}$/.test(String(value || ''))) return false;
    const year = Number(value);
    return year >= 1900 && year <= currentYear();
  }

  function enforceYearInput(id) {
    const input = byId(id);
    if (!input) return;
    input.max = String(currentYear());
    input.min = '1900';
    input.step = '1';
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 4);
    });
  }

  function setupDateInputs() {
    document.querySelectorAll('input[type="date"]').forEach((input) => {
      input.removeAttribute('readonly');
      const openPicker = () => {
        if (typeof input.showPicker === 'function') input.showPicker();
      };
      input.addEventListener('focus', openPicker, { passive: true });
      input.addEventListener('click', openPicker);
    });
  }

  async function reloadShips() {
    shipsCache = await SMOApi.apiJson('/api/ships');
    if (typeof ships !== 'undefined') ships = shipsCache;
    if (typeof displayShips === 'function') displayShips();
    if (typeof displayAvailability === 'function') displayAvailability();
    if (typeof updateVoyageShipDropdown === 'function') updateVoyageShipDropdown();
  }

  async function reloadVoyages() {
    voyagesCache = await SMOApi.apiJson('/api/voyages');
    if (typeof voyages !== 'undefined') voyages = voyagesCache.map((v) => ({
      id: v.id,
      shipId: v.shipId,
      earnings: Number(v.earningsAmount || 0),
      from: v.departurePort?.name || '',
      to: v.arrivalPort?.name || '',
      date: String(v.departureDate).slice(0, 10),
      raw: v,
    }));
    if (typeof displayVoyages === 'function') displayVoyages();
  }

  const originalDisplayShips = window.displayShips;
  window.displayShips = function () {
    if (typeof ships !== 'undefined') ships = shipsCache;
    return originalDisplayShips && originalDisplayShips();
  };

  const originalDisplayAvailability = window.displayAvailability;
  window.displayAvailability = function () {
    if (typeof ships !== 'undefined') ships = shipsCache;
    return originalDisplayAvailability && originalDisplayAvailability();
  };

  const originalDisplayVoyages = window.displayVoyages;
  window.displayVoyages = function () {
    if (typeof ships !== 'undefined') ships = shipsCache;
    if (typeof voyages !== 'undefined') voyages = voyagesCache.map((v) => ({
      id: v.id,
      shipId: v.shipId,
      earnings: Number(v.earningsAmount || 0),
      from: v.departurePort?.name || '',
      to: v.arrivalPort?.name || '',
      date: String(v.departureDate).slice(0, 10),
    }));
    return originalDisplayVoyages && originalDisplayVoyages();
  };

  window.deleteShip = async function (id) {
    if (!confirm('Are you sure?')) return;
    try {
      await SMOApi.apiJson(`/api/ships/${id}`, { method: 'DELETE' });
      await reloadShips();
      if (typeof showAlert === 'function') showAlert('Ship deleted successfully!');
    } catch (e) {
      alert(e.message);
    }
  };

  window.updateAvailability = async function (id) {
    const statusEl = byId(`status-${id}`);
    const portEl = byId(`port-${id}`);
    if (!statusEl || !portEl) return;
    try {
      await SMOApi.apiJson(`/api/ships/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: statusToApi(statusEl.value),
          currentPort: portEl.value || null,
        }),
      });
      await reloadShips();
      if (typeof showAlert === 'function') showAlert('Availability updated!');
    } catch (e) {
      alert(e.message);
    }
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

  document.addEventListener(
    'submit',
    async (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;

      if (form.id === 'registerShipForm') {
        event.preventDefault();
        event.stopImmediatePropagation();
        try {
          const yearBuilt = byId('yearBuilt')?.value || '';
          if (!isValidYear(yearBuilt)) {
            alert(`Year Built must be 4 digits between 1900 and ${currentYear()}.`);
            return;
          }
          const payload = {
            shipCode: `S-${Date.now().toString().slice(-6)}`,
            name: byId('shipName').value,
            imoNumber: byId('imoNumber').value,
            type: byId('shipType').value,
            capacityTons: Number(byId('capacity').value || 0),
            status: statusToApi(byId('status').value),
            currentPort: byId('currentPort').value || null,
          };
          await SMOApi.apiJson('/api/ships', { method: 'POST', body: JSON.stringify(payload) });
          form.reset();
          await reloadShips();
          if (typeof showAlert === 'function') showAlert('Ship registered successfully!');
        } catch (e) {
          alert(e.message);
        }
      }

      if (form.id === 'editShipForm') {
        event.preventDefault();
        event.stopImmediatePropagation();
        try {
          const yearBuilt = byId('editYearBuilt')?.value || '';
          if (!isValidYear(yearBuilt)) {
            alert(`Year Built must be 4 digits between 1900 and ${currentYear()}.`);
            return;
          }
          const id = byId('editShipId').value;
          const payload = {
            name: byId('editShipName').value,
            imoNumber: byId('editImoNumber').value,
            type: byId('editShipType').value,
            capacityTons: Number(byId('editCapacity').value || 0),
            currentPort: byId('editCurrentPort').value || null,
          };
          await SMOApi.apiJson(`/api/ships/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
          if (typeof closeEditModal === 'function') closeEditModal();
          await reloadShips();
          if (typeof showAlert === 'function') showAlert('Ship updated successfully!');
        } catch (e) {
          alert(e.message);
        }
      }

      if (form.id === 'voyageForm') {
        event.preventDefault();
        event.stopImmediatePropagation();
        try {
          const shipId = byId('voyageShip').value;
          const from = byId('voyageFrom').value.trim();
          const to = byId('voyageTo').value.trim();
          const date = byId('voyageDate').value;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            alert('Please select voyage date from calendar.');
            return;
          }
          const earnings = Number(byId('voyageEarnings').value || 0);

          const ports = await SMOApi.apiJson('/api/ports');
          const departurePort = ports.find((p) => p.name.toLowerCase() === from.toLowerCase()) || ports[0];
          const arrivalPort = ports.find((p) => p.name.toLowerCase() === to.toLowerCase()) || ports[0];
          if (!departurePort || !arrivalPort) {
            alert('Please create ports first from Admin Dashboard.');
            return;
          }

          await SMOApi.apiJson('/api/voyages', {
            method: 'POST',
            body: JSON.stringify({
              voyageCode: `V-${Date.now().toString().slice(-6)}`,
              shipId,
              departurePortId: departurePort.id,
              arrivalPortId: arrivalPort.id,
              departureDate: date,
              arrivalDate: date,
              earningsAmount: earnings,
              status: 'PLANNED',
            }),
          });

          form.reset();
          await reloadVoyages();
          if (typeof showAlert === 'function') showAlert('Voyage added successfully!');
        } catch (e) {
          alert(e.message);
        }
      }
    },
    true,
  );

  async function bootstrapOwner() {
    await reloadShips();
    await reloadVoyages();
    enforceYearInput('yearBuilt');
    enforceYearInput('editYearBuilt');
    const voyageDate = byId('voyageDate');
    if (voyageDate) voyageDate.min = new Date().toISOString().slice(0, 10);
    setupDateInputs();
  }

  bootstrapOwner().catch((e) => {
    alert('Failed to load owner data: ' + e.message);
  });
})();
