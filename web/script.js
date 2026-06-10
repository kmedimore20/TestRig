const deviceTests = {
    "TDC-X": ["IO-Link test", "Modem test", "SD card test"],
    "TDC-E": ["Modem test", "SD card test"],
    "SIM2000": ["Modem test"]
};

let devices = JSON.parse(localStorage.getItem("devices") || "[]");
let selectedDeviceId = null;

function saveDevices() {
    localStorage.setItem("devices", JSON.stringify(devices));
}

function setActiveNav(view) {
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.toggle("active", item.dataset.view === view);
    });
}

function showView(view) {
    document.getElementById("devicesView").classList.toggle("hidden", view !== "devices");
    document.getElementById("deviceDetailView").classList.toggle("hidden", view !== "detail");
    document.getElementById("settingsView").classList.toggle("hidden", view !== "settings");
}

function showDevices() {
    selectedDeviceId = null;
    setActiveNav("devices");
    showView("devices");
    renderDevices();
}

function showSettings() {
    selectedDeviceId = null;
    setActiveNav("settings");
    showView("settings");
}

function showPlaceholder(title, message) {
    selectedDeviceId = null;
    setActiveNav(null);
    showView("settings");
    const container = document.getElementById("settingsView");
    container.innerHTML = `
        <div class="header">
            <div>
                <h2>${title}</h2>
                <p>${message}</p>
            </div>
        </div>
        <div class="section-card">
            <p>Coming soon.</p>
        </div>
    `;
}

function renderDevices() {
    const grid = document.getElementById("deviceGrid");
    const empty = document.getElementById("emptyState");

    grid.innerHTML = "";

    if (devices.length === 0) {
        empty.classList.remove("hidden");
        return;
    }

    empty.classList.add("hidden");

    devices.forEach(device => {
        const card = document.createElement("div");
        card.className = "device-card";

        card.innerHTML = `
            <div class="device-name">${device.nickname}</div>
            <div class="device-type">${device.type}</div>
            <div class="device-ip">${device.ip}</div>
            <div class="status">Online</div>
            <div class="card-actions">
                <button class="run-btn" onclick="openDevice(${device.id}, 'run')">Run Tests</button>
                <button class="cfg-btn" onclick="openDevice(${device.id})">⚙️</button>
                <button class="dlt-btn" onclick="removeDevice(${device.id})">🗑️</button>
            </div>
        `;

        grid.appendChild(card);
    });
}

function openDevice(deviceId, initialTab = "settings") {
    selectedDeviceId = deviceId;
    setActiveNav("devices");
    showView("detail");
    renderDeviceDetail(initialTab);
}

function renderDeviceDetail(activeTab = "settings") {
    const device = devices.find(d => d.id === selectedDeviceId);
    if (!device) {
        showDevices();
        return;
    }

    const detail = document.getElementById("deviceDetailView");
    const tests = deviceTests[device.type] || [];

    detail.innerHTML = `
        <div class="detail-header">
            <button class="back-btn" onclick="showDevices()">← Devices</button>
            <div>
                <h2>${device.nickname}</h2>
                <p>${device.type} · ${device.ip}</p>
            </div>
            <button class="add-btn" onclick="openModal()">+ Add Device</button>
        </div>

        <div class="detail-tabs">
            <button class="tab-btn ${activeTab === 'settings' ? 'active' : ''}" onclick="renderDeviceDetail('settings')">Settings</button>
            <button class="tab-btn ${activeTab === 'reports' ? 'active' : ''}" onclick="renderDeviceDetail('reports')">Reports</button>
            <button class="tab-btn ${activeTab === 'run' ? 'active' : ''}" onclick="renderDeviceDetail('run')">Run Tests</button>
        </div>

        <div class="detail-panel">
            ${renderDetailTabContent(device, activeTab, tests)}
        </div>
    `;
}

function renderDetailTabContent(device, tab, tests) {
    if (tab === "reports") {
        return `
            <div class="section-card">
                <h3>Reports</h3>
                <div class="report-item">
                    <strong>Daily health check</strong>
                    <p>Passed on 2026-06-01</p>
                </div>
                <div class="report-item">
                    <strong>Firmware status</strong>
                    <p>Firmware is up to date</p>
                </div>
                <div class="report-item">
                    <strong>Diagnostic log</strong>
                    <p>No issues detected.</p>
                </div>
            </div>
        `;
    }

    if (tab === "run") {
        const list = tests.length
            ? tests.map((test, index) => `
                <label class="form-check">
                    <input type="checkbox" name="deviceTest" value="${test}" id="test-${index}">
                    ${test}
                </label>
            `).join("")
            : `<p>No tests defined for this device type.</p>`;

        return `
            <div class="section-card">
                <h3>Run selected tests</h3>
                ${list}
                <button class="run-btn" onclick="runSelectedTests(${device.id})">Start simulation</button>
                <div id="runStatus" class="run-status"></div>
            </div>
        `;
    }

    return `
        <div class="section-card">
            <h3>Device settings</h3>
            <div class="field-row"><span>Nickname</span><strong>${device.nickname}</strong></div>
            <div class="field-row"><span>Type</span><strong>${device.type}</strong></div>
            <div class="field-row"><span>IP address</span><strong>${device.ip}</strong></div>
            <div class="field-row"><span>Username</span><strong>${device.username || '—'}</strong></div>
            <div class="field-row"><span>Password</span><strong>${device.password ? '••••••••' : '—'}</strong></div>
        </div>
    `;
}

function runSelectedTests(deviceId) {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;

    const checked = Array.from(document.querySelectorAll('input[name="deviceTest"]:checked')).map(input => input.value);
    const status = document.getElementById("runStatus");

    if (!checked.length) {
        status.textContent = "Please choose at least one test.";
        return;
    }

    status.textContent = `Simulating ${checked.length} tests on ${device.nickname}...`;
    setTimeout(() => {
        status.innerHTML = `Finished simulation: <strong>${checked.join(', ')}</strong>.`;
    }, 1000);
}

function removeDevice(deviceId) {
    devices = devices.filter(device => device.id !== deviceId);
    saveDevices();
    if (selectedDeviceId === deviceId) {
        showDevices();
    } else {
        renderDevices();
    }
}

function openModal() {
    document.getElementById("modalOverlay").style.display = "flex";
}

function closeModal() {
    document.getElementById("modalOverlay").style.display = "none";
}

function saveDevice() {
    const device = {
        id: Date.now(),
        type: document.getElementById("deviceType").value,
        nickname: document.getElementById("nickname").value,
        ip: document.getElementById("ip").value,
        username: document.getElementById("username").value,
        password: document.getElementById("password").value
    };

    devices.push(device);
    saveDevices();
    closeModal();
    showDevices();
}

function attachNavEvents() {
    document.querySelectorAll(".nav-item").forEach(item => {
        item.addEventListener("click", () => {
            const view = item.dataset.view;
            if (view === "devices") {
                showDevices();
            } else if (view === "settings") {
                showSettings();
            } else if (view === "testruns") {
                showPlaceholder("Test Runs", "This page will show test history and execution status.");
            } else if (view === "reports") {
                showPlaceholder("Reports", "This page will show platform reports and analytics.");
            }
        });
    });
}

function initApp() {
    attachNavEvents();
    showDevices();
}

initApp();
