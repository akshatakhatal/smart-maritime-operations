(function () {
  if (!window.SMOApi) return;
  if (!SMOApi.requireRole(['BROKER', 'ADMIN'])) return;

  let selectedMatch = null;
  let lastContracts = [];

  function currencySymbol() {
    const currencySelect = document.getElementById('currency');
    const option = currencySelect?.options[currencySelect.selectedIndex];
    return option?.dataset?.symbol || '$';
  }

  function toCsvCell(value) {
    const str = value === null || value === undefined ? '' : String(value);
    return `"${str.replace(/"/g, '""')}"`;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function checklistSatisfied() {
    return (
      byId('contractTermCheck')?.checked &&
      byId('contractInsuranceCheck')?.checked &&
      byId('contractDocCheck')?.checked
    );
  }

  function updateContractButtonsState() {
    const canProceed = !!selectedMatch;
    const confirmBtn = byId('confirmContractBtn');
    const draftBtn = byId('saveDraftBtn');
    if (confirmBtn) confirmBtn.disabled = !canProceed;
    if (draftBtn) draftBtn.disabled = !canProceed;
  }

  function renderContractPreview() {
    const routeEl = byId('contractRoute');
    const cargoEl = byId('contractCargo');
    const sailingEl = byId('contractSailing');
    const freightEl = byId('contractFreight');
    const paymentEl = byId('contractPayment');
    const arrivalEl = byId('contractArrival');
    const hintEl = byId('contractHint');

    if (!routeEl || !cargoEl || !sailingEl || !freightEl || !paymentEl || !arrivalEl) return;

    if (!selectedMatch) {
      routeEl.innerText = '-';
      cargoEl.innerText = '-';
      sailingEl.innerText = '-';
      freightEl.innerText = '-';
      paymentEl.innerText = '-';
      arrivalEl.innerText = '-';
      if (hintEl) {
        hintEl.innerText = 'Select a matched ship-cargo pair from Match Ship to prepare this contract.';
      }
      updateContractButtonsState();
      return;
    }

    const currencyCode = (byId('currency')?.value || 'USD').split(' ')[0];
    const freightAmountInput = Number(byId('amount')?.value || 0);
    const freightAmount =
      freightAmountInput > 0 ? freightAmountInput : Number(selectedMatch.cargo.weightTons || 0) * 10;
    const voyage = selectedMatch.cargo.voyage || selectedMatch.ship.voyage || null;

    routeEl.innerText = selectedMatch.route;
    cargoEl.innerText = `${selectedMatch.cargo.cargoCode} (${selectedMatch.cargo.description})`;
    sailingEl.innerText = selectedMatch.ship.name;
    freightEl.innerText = `${currencyCode} ${freightAmount.toLocaleString()}`;
    paymentEl.innerText = 'Net 15 days';
    arrivalEl.innerText = voyage?.arrivalDate
      ? new Date(voyage.arrivalDate).toLocaleDateString()
      : 'As per voyage plan';

    if (hintEl) {
      hintEl.innerText = 'Contract is ready. Complete checklist and click Confirm & Sign.';
    }

    updateContractButtonsState();
  }

  async function loadBrokerRecords() {
    try {
      const contracts = await SMOApi.apiJson('/api/contracts');
      lastContracts = contracts;
      const tbody = document.querySelector('#records tbody');
      if (!tbody) return;
      tbody.innerHTML = '';
      contracts.forEach((c) => {
        const status = (c.status || 'DRAFT').replaceAll('_', ' ');
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${c.contractNumber}</td>
          <td>${c.cargo ? c.cargo.description : 'N/A'}</td>
          <td>${c.currency} ${c.freightAmount}</td>
          <td>${new Date(c.createdAt).toLocaleDateString()}</td>
          <td><span class="badge confirmed">${status}</span></td>
        `;
        tbody.appendChild(row);
      });
    } catch (e) {
      console.error(e);
    }
  }

  window.findMatches = async function () {
    try {
      const shipType = (document.getElementById('shipType')?.value || '').trim();
      const minCapacity = Number(document.getElementById('minCapacity')?.value || 0);
      const originPort = (document.getElementById('originPort')?.value || '').trim().toLowerCase();
      const destinationPort = (document.getElementById('destinationPort')?.value || '').trim().toLowerCase();

      const [ships, cargo] = await Promise.all([
        SMOApi.apiJson('/api/ships'),
        SMOApi.apiJson('/api/cargo'),
      ]);

      const filteredShips = ships.filter((s) => {
        const byType = !shipType || shipType === 'All Types' || s.type === shipType;
        const byCapacity = !minCapacity || Number(s.capacityTons) >= minCapacity;
        return byType && byCapacity;
      });

      const filteredCargo = cargo.filter((c) => {
        const byOrigin = !originPort || (c.originPort?.name || '').toLowerCase().includes(originPort);
        const byDestination = !destinationPort || (c.destinationPort?.name || '').toLowerCase().includes(destinationPort);
        return byOrigin && byDestination;
      });

      const matches = [];
      filteredCargo.forEach((c) => {
        const ship = filteredShips.find((s) => !c.shipId || c.shipId === s.id);
        if (!ship) return;
        matches.push({
          ship,
          cargo: c,
          route: `${c.originPort?.name || '-'} -> ${c.destinationPort?.name || '-'}`,
          score: Math.min(100, Math.max(65, Math.round((Number(c.weightTons || 0) / Math.max(1, Number(ship.capacityTons))) * 100))),
          status: 'READY',
        });
      });

      const body = document.getElementById('resultsBody');
      const results = document.getElementById('matchResults');
      if (!body || !results) return;
      body.innerHTML = '';

      if (matches.length === 0) {
        body.innerHTML = '<tr><td colspan="6">No matches found for current filters.</td></tr>';
      } else {
        matches.forEach((m, idx) => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${m.ship.name}</td>
            <td>${m.cargo.description}</td>
            <td>${m.route}</td>
            <td>${m.score}%</td>
            <td><span class="badge matched">${m.status}</span></td>
            <td><button class="btn btn-secondary" onclick="selectMatch(${idx})">Select</button></td>
          `;
          body.appendChild(row);
        });
      }

      window.__brokerMatches = matches;
      results.style.display = 'block';
    } catch (e) {
      alert(e.message || 'Failed to find matches');
    }
  };

  window.selectMatch = function (idx) {
    const all = window.__brokerMatches || [];
    selectedMatch = all[idx] || null;
    if (!selectedMatch) return;
    renderContractPreview();
    alert(`Selected ${selectedMatch.ship.name} for cargo ${selectedMatch.cargo.cargoCode}`);
  };

  const oldCalc = window.calcBrokerage;
  window.calcBrokerage = async function () {
    if (typeof oldCalc === 'function') oldCalc();

    const amount = Number(document.getElementById('amount')?.value || 0);
    const percent = Number(document.getElementById('percent')?.value || 0);
    const fee = Number(document.getElementById('serviceFee')?.value || 0);
    const tax = ((amount * percent) / 100 + fee) * 0.18;
    const total = (amount * percent) / 100 + fee + tax;

    const contracts = await SMOApi.apiJson('/api/contracts');
    const contract = contracts[0];
    if (!contract) return;

    await SMOApi.apiJson('/api/brokerage', {
      method: 'POST',
      body: JSON.stringify({
        contractId: contract.id,
        brokerId: contract.brokerId,
        percentage: percent,
        serviceFee: fee,
        taxAmount: tax,
        totalAmount: total,
      }),
    });
  };

  window.generateBrokerageInvoice = async function () {
    try {
      const brokerage = await SMOApi.apiJson('/api/brokerage');
      if (!brokerage.length) {
        alert('No brokerage data found. Calculate brokerage first.');
        return;
      }
      const last = brokerage[0];
      alert(`Invoice prepared for contract ${last.contract?.contractNumber || last.contractId}`);
    } catch (e) {
      alert(e.message || 'Unable to generate invoice');
    }
  };

  window.downloadBrokeragePdf = async function () {
    try {
      const brokerage = await SMOApi.apiJson('/api/brokerage');
      if (!brokerage.length) {
        alert('No brokerage records to download.');
        return;
      }
      const latest = brokerage[0];
      const symbol = currencySymbol();
      const contents = [
        'SMART MARITIME - BROKERAGE INVOICE',
        `Contract: ${latest.contract?.contractNumber || latest.contractId}`,
        `Broker: ${latest.broker?.username || latest.brokerId}`,
        `Commission: ${latest.percentage}%`,
        `Service Fee: ${symbol}${latest.serviceFee}`,
        `Tax: ${symbol}${latest.taxAmount}`,
        `Total: ${symbol}${latest.totalAmount}`,
      ].join('\n');

      const blob = new Blob([contents], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `brokerage_invoice_${Date.now()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message || 'Unable to download invoice');
    }
  };

  async function createContractWithStatus(status) {
    if (!selectedMatch) {
      alert('Select a matched ship/cargo first.');
      return;
    }
    const brokerId = sessionStorage.getItem('userId');
    if (!brokerId) {
      alert('Missing logged-in broker id. Please log in again.');
      return;
    }
    if (!selectedMatch.ship.ownerId) {
      alert('Selected ship has no owner assigned. Please ask admin to assign an owner.');
      return;
    }
    if (!selectedMatch.cargo.clientId) {
      alert('Selected cargo has no client assigned. Please ask client/admin to link cargo to a client account.');
      return;
    }

    const amount = Number(document.getElementById('amount')?.value || 0);
    const payload = {
      contractNumber: `CTR-${Date.now().toString().slice(-8)}`,
      brokerId,
      clientId: selectedMatch.cargo.clientId,
      shipOwnerId: selectedMatch.ship.ownerId,
      cargoId: selectedMatch.cargo.id,
      freightAmount: amount > 0 ? amount : Number(selectedMatch.cargo.weightTons || 0) * 10,
      currency: (document.getElementById('currency')?.value || 'USD').split(' ')[0],
      status,
      signedAt: status === 'SIGNED' ? new Date().toISOString() : undefined,
    };

    await SMOApi.apiJson('/api/contracts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await loadBrokerRecords();
  }

  window.confirmContract = async function () {
    try {
      if (!checklistSatisfied()) {
        alert('Please complete all verification checklist items before confirming the contract.');
        return;
      }
      await createContractWithStatus('SIGNED');
      alert('Contract confirmed and signed.');
    } catch (e) {
      alert(e.message || 'Failed to confirm contract');
    }
  };

  window.saveContractDraft = async function () {
    try {
      await createContractWithStatus('DRAFT');
      alert('Contract draft saved.');
    } catch (e) {
      alert(e.message || 'Failed to save draft');
    }
  };

  window.exportBrokerRecords = function () {
    if (!lastContracts.length) {
      alert('No records to export.');
      return;
    }
    const headers = ['contractNumber', 'cargo', 'freight', 'currency', 'createdAt', 'status'];
    const lines = [headers.join(',')];
    lastContracts.forEach((c) => {
      lines.push(
        [
          toCsvCell(c.contractNumber),
          toCsvCell(c.cargo?.description || ''),
          toCsvCell(c.freightAmount),
          toCsvCell(c.currency),
          toCsvCell(c.createdAt),
          toCsvCell(c.status),
        ].join(','),
      );
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `broker_records_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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

  loadBrokerRecords();
  renderContractPreview();

  ['contractTermCheck', 'contractInsuranceCheck', 'contractDocCheck', 'amount', 'currency'].forEach((id) => {
    const el = byId(id);
    if (el) {
      el.addEventListener('change', () => {
        if (id === 'amount' || id === 'currency') renderContractPreview();
      });
      el.addEventListener('input', () => {
        if (id === 'amount') renderContractPreview();
      });
    }
  });
})();
