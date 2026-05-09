// ============================================================
// TABLE CONFIGURATION (Titles, Descriptions, Limits, and Types)
// ============================================================

const tableConfig = {
    // CONCRETE TABLES
    'concrete-footing': {
        title: 'Concrete - Footing Details',
        description: 'Note: Column of footing in this estimation must be up to NGL only',
        min: 1,
        max: 10,
        type: 'paired'  // Special: F + C together
    },
    'concrete-column': {
        title: 'Concrete - Column Details',
        description: 'Note: Column estimation must be start from NGL',
        min: 1,
        max: 5,
        type: 'single'
    },
    'concrete-beam': {
        title: 'Concrete - Beam Details',
        description: '',
        min: 1,
        max: 8,
        type: 'single'
    },
    'concrete-slab': {
        title: 'Concrete - Slab Details',
        description: '',
        min: 4,
        max: 12,
        type: 'single'
    },

    // MASONRY TABLES
    'masonry-wall': {
        title: 'Masonry - Wall Details',
        description: 'Note:',
        note: `
        <ul>
            <li>Overall measurement is considered for walls.</li>
            <li>Doors and windows area will be subtracted.</li>
            <li>Height considered is from NGL only.</li>
            <li>16 mm plaster is utilized.</li>
            <li>12 mm mortar is used.</li>
        </ul>
    `,
        type: 'fixed'
    },

    // STEEL TABLES
    'steel-footing': {
        title: 'Steel - Footing Details',
        description: 'Enter the steel bar specifications for footings',
        min: 1,
        max: 6,
        type: 'single'
    },
    'steel-column': {
        title: 'Steel - Column Details',
        description: 'Enter the steel bar specifications for columns',
        min: 1,
        max: 5,
        type: 'single'
    },
    'steel-beam': {
        title: 'Steel - Beam Details',
        description: 'Note: Categorized based on type and length',
        min: 1,
        max: 8,
        type: 'single'
    },
    'steel-slab': {
        title: 'Steel - Slab Details',
        description: 'Enter the steel bar specifications for slabs (minimum 4 types)',
        min: 4,
        max: 10,
        type: 'single'
    },
    'steel-wall': {
        title: 'Steel - Wall Details',
        description: 'Note: ',
        note: `
                <ul style="display: inline-block; text-align: left; margin-top: 0.5rem; margin-left: 1.5rem; color: #38658f; font-size: 0.9rem;">
                    <li>Overall measurement is considered for walls.</li>
                    <li>Doors and windows area will be subtracted.</li>
                    <li>Height considered is from NGL only.</li>
                    <li>16 mm plaster is utilized.</li>
                    <li>12 mm mortar is used.</li>
                </ul>
        `,
        min: 4,
        max: 10,
        type: 'single'
    }
};

// Helper function to get table config
function getTableConfig(tableId) {
    return tableConfig[tableId] || {
        title: 'Details',
        description: 'Enter the required specifications',
        min: 1,
        max: 10,
        type: 'single'
    };
}

// ============================================================
// DATABASE FUNCTIONS
// ============================================================

async function fetchRegionPrices(regionId) {
    try {
        const response = await fetch(`/api/prices/${regionId}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const prices = await response.json();
        console.log(`Prices fetched for region ${regionId}:`, prices);
        return prices;
    } catch (error) {
        console.error('Error fetching prices:', error);
        return null;
    }
}

async function fetchRegionName(regionId) {
    try {
        const response = await fetch(`/api/region/${regionId}`);
        const data = await response.json();
        return data.name;
    } catch (error) {
        console.error('Error fetching region name:', error);
        return 'Unknown';
    }
}

function getRegionId(regionName) {
    const regionMap = { 'Luzon': 1, 'NCR': 2, 'Visayas': 3, 'Mindanao': 4 };
    return regionMap[regionName] || 1;
}

async function testDatabaseConnection() {
    try {
        const response = await fetch('/api/regions');
        if (response.ok) {
            const regions = await response.json();
            console.log('Database connected! Regions available:', regions);
            return true;
        }
        return false;
    } catch (error) {
        console.error('Database connection error:', error);
        return false;
    }
}

// ============================================================
// PAGE NAVIGATION
// ============================================================

let selectedRegion = '';
let selectedRegionId = null;
let selectedMaterial = '';
let selectedDetail = '';
let currentPrices = null;

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active-page');
    });
    document.getElementById(pageId).classList.add('active-page');
}

// ============================================================
// PAGE 1: WELCOME
// ============================================================

// No special functions - start button goes to page 2

// ============================================================
// PAGE 2: SELECT REGION
// ============================================================

async function selectRegion(region) {
    selectedRegion = region;
    selectedRegionId = getRegionId(region);
    console.log('Region selected:', selectedRegion, 'ID:', selectedRegionId);

    currentPrices = await fetchRegionPrices(selectedRegionId);

    if (currentPrices) {
        console.log('Prices loaded for', region);
        currentPrices.forEach(item => {
            console.log(`  ${item.material}: ₱${item.price}`);
        });
    }

    showPage('page3');
}

// ============================================================
// PAGE 3: SELECT MATERIAL
// ============================================================

function selectMaterial(material) {
    selectedMaterial = material;
    console.log('Material selected:', selectedMaterial);
    updateDetailCards(material);
    showPage('page4');
}

// ============================================================
// PAGE 4: SELECT DETAIL TYPE
// ============================================================

function updateDetailCards(material) {
    const container = document.getElementById('detail-cards-container');
    if (!container) {
        console.error('Detail cards container not found!');
        return;
    }

    container.className = 'cards-container';
    let cardsHTML = '';

    if (material === 'concrete') {
        container.classList.add('concrete-layout');
        cardsHTML = `
            <div class="selection-card" onclick="selectDetail('concrete-footing')">
                <h3>(A) FOOTING DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('concrete-column')">
                <h3>(B) COLUMN DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('concrete-beam')">
                <h3>(C) BEAM DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('concrete-slab')">
                <h3>(D) SLAB DETAILS</h3>
            </div>
        `;
    }
    else if (material === 'masonry') {
        container.classList.add('masonry-layout');
        cardsHTML = `
            <div class="selection-card" onclick="selectDetail('masonry-wall')">
                <h3>(M) WALL DETAILS</h3>
            </div>
        `;
    }
    else if (material === 'steel') {
        container.classList.add('steel-layout');
        cardsHTML = `
            <div class="selection-card" onclick="selectDetail('steel-footing')">
                <h3>(A) FOOTING DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('steel-column')">
                <h3>(B) COLUMN DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('steel-beam')">
                <h3>(C) BEAM DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('steel-slab')">
                <h3>(D) SLAB DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('steel-wall')">
                <h3>(E) WALL DETAILS</h3>
            </div>
        `;
    }

    container.innerHTML = cardsHTML;
}

// ============================================================
// PAGE 5: INPUT TABLES
// ============================================================

// ----- SHARED FUNCTIONS (can be used by all tables) -----

// Helper function to generate page header HTML
function generatePageHeader(tableId) {
    const config = getTableConfig(tableId);
    let html = `
        <div class="page-header">
            <h2>${config.title}</h2>
            <p>${config.description}</p>
        </div>
    `;

    // Add note as a separate section if it exists - centered without extra styling
    if (config.note) {
        html += `<div class="page-note">${config.note}</div>`;
    }

    return html;
}

// Generic function to calculate volume (L × W × H × Qty)
function calculateVolume(length, width, height, qty) {
    return (parseFloat(length) || 0) *
        (parseFloat(width) || 0) *
        (parseFloat(height) || 0) *
        (parseFloat(qty) || 0);
}

// Generic function to calculate area (L × H × Qty)
function calculateArea(length, height, qty) {
    return (parseFloat(length) || 0) *
        (parseFloat(height) || 0) *
        (parseFloat(qty) || 0);
}

// Generic function to sum values (for steel tables)
function sumValues(...values) {
    let total = 0;
    values.forEach(val => {
        total += parseFloat(val) || 0;
    });
    return total;
}

// Test function to 

// ----- SPECIFIC TABLE: CONCRETE FOOTING (Paired F + C) -----

// Data storage for concrete footing
let concreteFootingData = {
    count: 1,  // Number of PAIRS (F1/C1 = 1 pair)
    pairs: {
        1: {
            footing: { length: '', width: '', height: '', qty: '' },
            column: { length: '', width: '', height: '', qty: '' }
        }
    },
    mixtureClass: 'A'
};

// Render the concrete footing table on page 5
function renderConcreteFootingTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    const config = getTableConfig('concrete-footing');
    let html = generatePageHeader('concrete-footing');
    html += `
        <div class="material-card">
            <div class="subsection-header">
                <div class="mixture-class-selector">
                    <span class="mixture-label">Mixture Class:</span>
                    <select class="mixture-dropdown" id="mixture-class-select" onchange="updateConcreteFootingMixtureClass(this.value)">
                        <option value="AA" ${concreteFootingData.mixtureClass === 'AA' ? 'selected' : ''}>AA (12 bags/m³)</option>
                        <option value="A" ${concreteFootingData.mixtureClass === 'A' ? 'selected' : ''}>A (9 bags/m³)</option>
                        <option value="B" ${concreteFootingData.mixtureClass === 'B' ? 'selected' : ''}>B (7.5 bags/m³)</option>
                        <option value="C" ${concreteFootingData.mixtureClass === 'C' ? 'selected' : ''}>C (6 bags/m³)</option>
                    </select>
                </div>
                
                <div class="type-selector">
                    <span class="type-label">No. of Footing/Column Pairs</span>
                    <div class="type-number">
                        <span class="number-badge" id="pair-count">${concreteFootingData.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="addConcreteFootingPair()">▲</button>
                            <button class="arrow-btn" onclick="removeConcreteFootingPair()">▼</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>No.</th>
                            <th>Type</th>
                            <th>Length (M)</th>
                            <th>Width (M)</th>
                            <th>Height (M)</th>
                            <th>Qty</th>
                            <th>Total Volume</th>
                        </tr>
                    </thead>
                    <tbody id="concrete-footing-body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="calculateConcreteFootingResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    renderConcreteFootingRows();
}

// Render the actual rows for concrete footing
function renderConcreteFootingRows() {
    const tbody = document.getElementById('concrete-footing-body');
    if (!tbody) return;

    let html = '';

    for (let pairNum = 1; pairNum <= concreteFootingData.count; pairNum++) {
        const pair = concreteFootingData.pairs[pairNum];

        // Calculate footing volume
        const footingVolume = calculateVolume(
            pair.footing.length,
            pair.footing.width,
            pair.footing.height,
            pair.footing.qty
        );

        // Calculate column volume
        const columnVolume = calculateVolume(
            pair.column.length,
            pair.column.width,
            pair.column.height,
            pair.column.qty
        );

        // FOOTING ROW
        html += '<tr>';
        html += `<td rowspan="2" style="vertical-align: middle; text-align: center;">
                    <button class="delete-btn" onclick="deleteConcreteFootingPair(${pairNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        html += `<td >${pairNum}</td>`;
        html += `<td class="footing-type">F1</td>`;
        html += `<td><input type="text" class="placeholder-input" id="f-${pairNum}-len" value="${pair.footing.length}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'footing', 'length', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="f-${pairNum}-wid" value="${pair.footing.width}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'footing', 'width', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="f-${pairNum}-hei" value="${pair.footing.height}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'footing', 'height', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="f-${pairNum}-qty" value="${pair.footing.qty}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'footing', 'qty', this.value)"></td>`;
        html += `<td class="total-volume-cell" id="f-${pairNum}-vol">${footingVolume.toFixed(2)}</td>`;
        html += '</tr>';

        // COLUMN ROW
        html += '<tr>';
        html += `<td >${pairNum}</td>`;
        html += `<td class="footing-type">C${pairNum}</td>`;
        html += `<td><input type="text" class="placeholder-input" id="c-${pairNum}-len" value="${pair.column.length}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'column', 'length', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="c-${pairNum}-wid" value="${pair.column.width}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'column', 'width', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="c-${pairNum}-hei" value="${pair.column.height}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'column', 'height', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="c-${pairNum}-qty" value="${pair.column.qty}" placeholder="..." oninput="updateConcreteFootingValue(${pairNum}, 'column', 'qty', this.value)"></td>`;
        html += `<td class="total-volume-cell" id="c-${pairNum}-vol">${columnVolume.toFixed(2)}</td>`;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update a value in concrete footing data
function updateConcreteFootingValue(pairNum, type, field, value) {
    if (!concreteFootingData.pairs[pairNum]) {
        concreteFootingData.pairs[pairNum] = {
            footing: { length: '', width: '', height: '', qty: '' },
            column: { length: '', width: '', height: '', qty: '' }
        };
    }

    concreteFootingData.pairs[pairNum][type][field] = value;

    // Update the volume display
    const pair = concreteFootingData.pairs[pairNum];

    const footingVolume = calculateVolume(
        pair.footing.length, pair.footing.width, pair.footing.height, pair.footing.qty
    );
    const columnVolume = calculateVolume(
        pair.column.length, pair.column.width, pair.column.height, pair.column.qty
    );

    const footingVolCell = document.getElementById(`f-${pairNum}-vol`);
    const columnVolCell = document.getElementById(`c-${pairNum}-vol`);

    if (footingVolCell) footingVolCell.textContent = footingVolume.toFixed(2);
    if (columnVolCell) columnVolCell.textContent = columnVolume.toFixed(2);
}

// Add a new pair (F + C)
function addConcreteFootingPair() {
    const config = getTableConfig('concrete-footing');
    if (concreteFootingData.count >= config.max) {
        alert(`Maximum ${config.max} pairs allowed!`);
        return;
    }

    const newCount = concreteFootingData.count + 1;
    concreteFootingData.count = newCount;
    concreteFootingData.pairs[newCount] = {
        footing: { length: '', width: '', height: '', qty: '' },
        column: { length: '', width: '', height: '', qty: '' }
    };

    document.getElementById('pair-count').textContent = newCount;
    renderConcreteFootingRows();
}

// Remove the last pair
function removeConcreteFootingPair() {
    const config = getTableConfig('concrete-footing');
    if (concreteFootingData.count <= config.min) {
        alert(`Minimum ${config.min} pair required!`);
        return;
    }

    delete concreteFootingData.pairs[concreteFootingData.count];
    concreteFootingData.count--;

    document.getElementById('pair-count').textContent = concreteFootingData.count;
    renderConcreteFootingRows();
}

// Delete a specific pair
function deleteConcreteFootingPair(pairNum) {
    if (concreteFootingData.count <= 1) {
        alert('Cannot delete the last pair!');
        return;
    }

    const newPairs = {};
    let newIndex = 1;

    for (let i = 1; i <= concreteFootingData.count; i++) {
        if (i !== pairNum) {
            newPairs[newIndex] = concreteFootingData.pairs[i];
            newIndex++;
        }
    }

    concreteFootingData.pairs = newPairs;
    concreteFootingData.count--;

    document.getElementById('pair-count').textContent = concreteFootingData.count;
    renderConcreteFootingRows();
}

// Update mixture class
function updateConcreteFootingMixtureClass(value) {
    concreteFootingData.mixtureClass = value;
    console.log('Mixture class updated to:', value);
}

// Calculate and display results for concrete footing
function calculateConcreteFootingResults() {
    console.log('=== CALCULATING CONCRETE FOOTING RESULTS ===');

    let totalFootingVolume = 0;
    let totalColumnVolume = 0;
    let totalCementQty = 0;
    let totalSandQty = 0;
    let totalGravelQty = 0;
    let resultsHTML = '<div class="results-section"><span><h2 class="results-title">RESULTS</span>';

    resultsHTML += `<div class="region-display"><strong>Region:</strong> <span>${selectedRegion}</span></div>`;
    resultsHTML += `<div class="material-display"><strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span></div>`;

    //resultsHTML += '<div class="volume-summary"><h3>Volume Breakdown</h3><ul class="volume-list">';

    // Cement calculation based on mixture class
    let cementMultiplier = 9; // Default A
    switch (concreteFootingData.mixtureClass) {
        case 'AA': cementMultiplier = 12; break;
        case 'A': cementMultiplier = 9; break;
        case 'B': cementMultiplier = 7.5; break;
        case 'C': cementMultiplier = 6; break;
    }

    for (let pairNum = 1; pairNum <= concreteFootingData.count; pairNum++) {
        const pair = concreteFootingData.pairs[pairNum];

        const footingVol = calculateVolume(pair.footing.length, pair.footing.width, pair.footing.height, pair.footing.qty);
        const columnVol = calculateVolume(pair.column.length, pair.column.width, pair.column.height, pair.column.qty);

        const cementQty = Math.ceil((footingVol + columnVol) * cementMultiplier);
        const sandQty = Math.ceil((footingVol + columnVol) * 0.5);
        const gravelQty = Math.ceil((footingVol + columnVol) * 1);

        totalFootingVolume += footingVol;
        totalColumnVolume += columnVol;
        totalCementQty += cementQty;
        totalSandQty += sandQty;
        totalGravelQty += gravelQty;

        //resultsHTML += `<li><strong>Pair ${pairNum}:</strong> Footing = ${footingVol.toFixed(2)} m³, Column = ${columnVol.toFixed(2)} m³</li>`;
    }

    const grandTotalVolume = totalFootingVolume + totalColumnVolume;

    resultsHTML += `</div>`;
    resultsHTML += `<div class="grand-total-volume" style="font-size: 3rem;"><strong>Total Volume:</strong> ${grandTotalVolume.toFixed(2)} m³</div>`;


    //Needed item prices
    const cementPrice = currentPrices[0]?.price || 0;
    const sandPrice = currentPrices[1]?.price || 0;
    const gravelPrice = currentPrices[2]?.price || 0;

    //Calculate the total Cost
    const totalCost = (totalCementQty * cementPrice) + (totalSandQty * sandPrice) + (totalGravelQty * gravelPrice);

    resultsHTML += `<div class="materials-section"><h3>Materials Required</h3>`;
    resultsHTML += `<table class="materials-table"><thead><tr><th>Material</th><th>Type</th><th>Quantity</th><th>Unit</th><th>Total Cost</th></tr></thead><tbody>`;
    resultsHTML += `<tr><td>Cement</td><td>Portland (40kg)</td><td>${totalCementQty.toFixed(2)}</td><td>₱${cementPrice.toFixed(2)}</td><td>₱${(totalCementQty * cementPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Sand</td><td>Fine (m³)</td><td>${totalSandQty.toFixed(2)}</td><td>₱${sandPrice.toFixed(2)}</td><td>₱${(totalSandQty * sandPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Gravel</td><td>3/4" (m³)</td><td>${totalGravelQty.toFixed(2)}</td><td>₱${gravelPrice.toFixed(2)}</td><td>₱${(totalGravelQty * gravelPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `</tbody></table></div>`;
    resultsHTML += `<div class="overall-cost">
                    <strong>Overall Cost:</strong> 
                    <span>₱${totalCost.toFixed(2)}</span>
                </div>`;
    resultsHTML += `<div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
                        <button class="nav-btn" onclick="showPage('page3')">Back</button>
                        <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
                    </div>`;
    resultsHTML += `</div>`;

    // Display results on page 6
    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}


// ----- SPECIFIC TABLE: CONCRETE COLUMN (C) -----
// Data storage for concrete column
let concreteColumnData = {
    count: 1,  // Number of columns (C1, C2, etc.)
    rows: {
        1: { length: '', width: '', height: '', qty: '' }
    },
    mixtureClass: 'A'  // Reuse mixture class for concrete
};

// Render the concrete column table on page 5
function renderConcreteColumnTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    const config = getTableConfig('concrete-column');
    let html = generatePageHeader('concrete-column');
    html += `
        <div class="material-card">
            <div class="subsection-header">
                <div class="mixture-class-selector">
                    <span class="mixture-label">Mixture Class:</span>
                    <select class="mixture-dropdown" id="column-mixture-class-select" onchange="updateConcreteColumnMixtureClass(this.value)">
                        <option value="AA" ${concreteColumnData.mixtureClass === 'AA' ? 'selected' : ''}>AA (12 bags/m³)</option>
                        <option value="A" ${concreteColumnData.mixtureClass === 'A' ? 'selected' : ''}>A (9 bags/m³)</option>
                        <option value="B" ${concreteColumnData.mixtureClass === 'B' ? 'selected' : ''}>B (7.5 bags/m³)</option>
                        <option value="C" ${concreteColumnData.mixtureClass === 'C' ? 'selected' : ''}>C (6 bags/m³)</option>
                    </select>
                </div>
                
                <div class="type-selector">
                    <span class="type-label">No. of Column Types</span>
                    <div class="type-number">
                        <span class="number-badge" id="column-count">${concreteColumnData.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="addConcreteColumnRow()">▲</button>
                            <button class="arrow-btn" onclick="removeConcreteColumnRow()">▼</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>No.</th>
                            <th>Type</th>
                            <th>Length (M)</th>
                            <th>Width (M)</th>
                            <th>Height (M)</th>
                            <th>Qty</th>
                            <th>Total Volume</th>
                        </tr>
                    </thead>
                    <tbody id="concrete-column-body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="calculateConcreteColumnResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    renderConcreteColumnRows();
}

// Render the actual rows for concrete column
function renderConcreteColumnRows() {
    const tbody = document.getElementById('concrete-column-body');
    if (!tbody) return;

    let html = '';

    for (let rowNum = 1; rowNum <= concreteColumnData.count; rowNum++) {
        const row = concreteColumnData.rows[rowNum];

        // Calculate volume
        const volume = calculateVolume(
            row.length,
            row.width,
            row.height,
            row.qty
        );

        html += '<tr>';
        html += `<td style="text-align: center;">
                    <button class="delete-btn" onclick="deleteConcreteColumnRow(${rowNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        html += `<td>${rowNum}</td>`;
        html += `<td class="footing-type">C${rowNum}</td>`;
        html += `<td><input type="text" class="placeholder-input" id="col-${rowNum}-len" value="${row.length}" placeholder="..." oninput="updateConcreteColumnValue(${rowNum}, 'length', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="col-${rowNum}-wid" value="${row.width}" placeholder="..." oninput="updateConcreteColumnValue(${rowNum}, 'width', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="col-${rowNum}-hei" value="${row.height}" placeholder="..." oninput="updateConcreteColumnValue(${rowNum}, 'height', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="col-${rowNum}-qty" value="${row.qty}" placeholder="..." oninput="updateConcreteColumnValue(${rowNum}, 'qty', this.value)"></td>`;
        html += `<td class="total-volume-cell" id="col-${rowNum}-vol">${volume.toFixed(2)}</td>`;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update a value in concrete column data
function updateConcreteColumnValue(rowNum, field, value) {
    if (!concreteColumnData.rows[rowNum]) {
        concreteColumnData.rows[rowNum] = { length: '', width: '', height: '', qty: '' };
    }

    concreteColumnData.rows[rowNum][field] = value;

    // Update the volume display
    const row = concreteColumnData.rows[rowNum];
    const volume = calculateVolume(row.length, row.width, row.height, row.qty);

    const volumeCell = document.getElementById(`col-${rowNum}-vol`);
    if (volumeCell) volumeCell.textContent = volume.toFixed(2);
}

// Add a new row
function addConcreteColumnRow() {
    const config = getTableConfig('concrete-column');
    if (concreteColumnData.count >= config.max) {
        alert(`Maximum ${config.max} rows allowed!`);
        return;
    }

    const newCount = concreteColumnData.count + 1;
    concreteColumnData.count = newCount;
    concreteColumnData.rows[newCount] = { length: '', width: '', height: '', qty: '' };

    document.getElementById('column-count').textContent = newCount;
    renderConcreteColumnRows();
}

// Remove the last row
function removeConcreteColumnRow() {
    const config = getTableConfig('concrete-column');
    if (concreteColumnData.count <= config.min) {
        alert(`Minimum ${config.min} row required!`);
        return;
    }

    delete concreteColumnData.rows[concreteColumnData.count];
    concreteColumnData.count--;

    document.getElementById('column-count').textContent = concreteColumnData.count;
    renderConcreteColumnRows();
}

// Delete a specific row
function deleteConcreteColumnRow(rowNum) {
    if (concreteColumnData.count <= 1) {
        alert('Cannot delete the last row!');
        return;
    }

    const newRows = {};
    let newIndex = 1;

    for (let i = 1; i <= concreteColumnData.count; i++) {
        if (i !== rowNum) {
            newRows[newIndex] = concreteColumnData.rows[i];
            newIndex++;
        }
    }

    concreteColumnData.rows = newRows;
    concreteColumnData.count--;

    document.getElementById('column-count').textContent = concreteColumnData.count;
    renderConcreteColumnRows();
}

// Update mixture class for concrete column
function updateConcreteColumnMixtureClass(value) {
    concreteColumnData.mixtureClass = value;
    console.log('Column mixture class updated to:', value);
}

// Calculate and display results for concrete column
function calculateConcreteColumnResults() {
    console.log('=== CALCULATING CONCRETE COLUMN RESULTS ===');

    let totalVolume = 0;
    let totalCementQty = 0;
    let totalSandQty = 0;
    let totalGravelQty = 0;
    let resultsHTML = '<div class="results-section"><span><h2 class="results-title">RESULTS</span>';

    resultsHTML += `<div class="region-display"><strong>Region:</strong> <span>${selectedRegion}</span></div>`;
    resultsHTML += `<div class="material-display"><strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span></div>`;


    // Cement calculation based on mixture class
    let cementMultiplier = 9;
    switch (concreteColumnData.mixtureClass) {
        case 'AA': cementMultiplier = 12; break;
        case 'A': cementMultiplier = 9; break;
        case 'B': cementMultiplier = 7.5; break;
        case 'C': cementMultiplier = 6; break;
    }

    for (let rowNum = 1; rowNum <= concreteColumnData.count; rowNum++) {
        const row = concreteColumnData.rows[rowNum];
        const volume = calculateVolume(row.length, row.width, row.height, row.qty);

        const cementQty = Math.ceil(volume * cementMultiplier);
        const sandQty = Math.ceil(volume * 0.5);
        const gravelQty = Math.ceil(volume * 1);

        totalVolume += volume;
        totalCementQty += cementQty;
        totalSandQty += sandQty;
        totalGravelQty += gravelQty;
    }
    resultsHTML += `</div>`;
    resultsHTML += `<div class="grand-total-volume" style="font-size: 3rem;"><strong>Total Volume:</strong> ${totalVolume.toFixed(2)} m³</div>`;

    // Needed item prices
    const cementPrice = currentPrices[0]?.price || 0;
    const sandPrice = currentPrices[1]?.price || 0;
    const gravelPrice = currentPrices[2]?.price || 0;

    /*const cementQty = Math.ceil(totalVolume * cementMultiplier);
    const sandQty = Math.ceil(totalVolume * 0.5);
    const gravelQty = Math.ceil(totalVolume * 1);*/

    //Calculate the total Cost
    const totalCost = (totalCementQty * cementPrice) + (totalSandQty * sandPrice) + (totalGravelQty * gravelPrice);

    resultsHTML += `<div class="materials-section"><h3>Materials Required</h3>`;
    resultsHTML += `<table class="materials-table"><thead><tr><th>Material</th><th>Type</th><th>Quantity</th><th>Unit Price</th><th>Total Cost</th></tr></thead><tbody>`;
    resultsHTML += `<tr><td>Cement</td><td>Portland (40kg)</td><td>${totalCementQty.toFixed(2)}</td><td>₱${cementPrice.toFixed(2)}</td><td>₱${(totalCementQty * cementPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Sand</td><td>Fine (m³)</td><td>${totalSandQty.toFixed(2)}</td><td>₱${sandPrice.toFixed(2)}</td><td>₱${(totalSandQty * sandPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Gravel</td><td>3/4" (m³)</td><td>${totalGravelQty.toFixed(2)}</td><td>₱${gravelPrice.toFixed(2)}</td><td>₱${(totalGravelQty * gravelPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `</tbody></table></div>`;
    resultsHTML += `<div class="overall-cost">
                    <strong>Overall Cost:</strong> 
                    <span>₱${totalCost.toFixed(2)}</span>
                </div>`;
    resultsHTML += `<div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
                        <button class="nav-btn" onclick="showPage('page3')">Back</button>
                        <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
                    </div>`;
    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}

// ----- SPECIFIC TABLE: CONCRETE BEAM (B) -----
// Data storage for concrete beam
let concreteBeamData = {
    count: 1,  // Number of beams (B1, B2, etc.)
    rows: {
        1: { base: '', depth: '', length: '', qty: '' }
    },
    mixtureClass: 'A'  // Reuse mixture class for concrete
};

// Render the concrete beam table on page 5
function renderConcreteBeamTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    const config = getTableConfig('concrete-beam');
    let html = generatePageHeader('concrete-beam');
    html += `
        <div class="material-card">
            <div class="subsection-header">
                <div class="mixture-class-selector">
                    <span class="mixture-label">Mixture Class:</span>
                    <select class="mixture-dropdown" id="beam-mixture-class-select" onchange="updateConcreteBeamMixtureClass(this.value)">
                        <option value="AA" ${concreteBeamData.mixtureClass === 'AA' ? 'selected' : ''}>AA (12 bags/m³)</option>
                        <option value="A" ${concreteBeamData.mixtureClass === 'A' ? 'selected' : ''}>A (9 bags/m³)</option>
                        <option value="B" ${concreteBeamData.mixtureClass === 'B' ? 'selected' : ''}>B (7.5 bags/m³)</option>
                        <option value="C" ${concreteBeamData.mixtureClass === 'C' ? 'selected' : ''}>C (6 bags/m³)</option>
                    </select>
                </div>
                
                <div class="type-selector">
                    <span class="type-label">No. of Beam Types</span>
                    <div class="type-number">
                        <span class="number-badge" id="beam-count">${concreteBeamData.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="addConcreteBeamRow()">▲</button>
                            <button class="arrow-btn" onclick="removeConcreteBeamRow()">▼</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>Type</th>
                            <th>Base (M)</th>
                            <th>Depth (M)</th>
                            <th>Length (M)</th>
                            <th>Qty</th>
                            <th>Total Volume</th>
                        </tr>
                    </thead>
                    <tbody id="concrete-beam-body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="calculateConcreteBeamResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    renderConcreteBeamRows();
}

// Render the actual rows for concrete beam
function renderConcreteBeamRows() {
    const tbody = document.getElementById('concrete-beam-body');
    if (!tbody) return;

    let html = '';

    for (let rowNum = 1; rowNum <= concreteBeamData.count; rowNum++) {
        const row = concreteBeamData.rows[rowNum];

        // Calculate volume (Base × Depth × Length × Qty)
        const volume = calculateVolume(
            row.base,
            row.depth,
            row.length,
            row.qty
        );

        html += '<tr>';
        html += `<td style="text-align: center;">
                    <button class="delete-btn" onclick="deleteConcreteBeamRow(${rowNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        html += `<td class="footing-type">B${rowNum}</td>`;
        html += `<td><input type="text" class="placeholder-input" id="beam-${rowNum}-base" value="${row.base}" placeholder="..." oninput="updateConcreteBeamValue(${rowNum}, 'base', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="beam-${rowNum}-depth" value="${row.depth}" placeholder="..." oninput="updateConcreteBeamValue(${rowNum}, 'depth', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="beam-${rowNum}-len" value="${row.length}" placeholder="..." oninput="updateConcreteBeamValue(${rowNum}, 'length', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="beam-${rowNum}-qty" value="${row.qty}" placeholder="..." oninput="updateConcreteBeamValue(${rowNum}, 'qty', this.value)"></td>`;
        html += `<td class="total-volume-cell" id="beam-${rowNum}-vol">${volume.toFixed(2)}</td>`;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update a value in concrete beam data
function updateConcreteBeamValue(rowNum, field, value) {
    if (!concreteBeamData.rows[rowNum]) {
        concreteBeamData.rows[rowNum] = { base: '', depth: '', length: '', qty: '' };
    }

    concreteBeamData.rows[rowNum][field] = value;

    // Update the volume display
    const row = concreteBeamData.rows[rowNum];
    const volume = calculateVolume(row.base, row.depth, row.length, row.qty);

    const volumeCell = document.getElementById(`beam-${rowNum}-vol`);
    if (volumeCell) volumeCell.textContent = volume.toFixed(2);
}

// Add a new row
function addConcreteBeamRow() {
    const config = getTableConfig('concrete-beam');
    if (concreteBeamData.count >= config.max) {
        alert(`Maximum ${config.max} rows allowed!`);
        return;
    }

    const newCount = concreteBeamData.count + 1;
    concreteBeamData.count = newCount;
    concreteBeamData.rows[newCount] = { base: '', depth: '', length: '', qty: '' };

    document.getElementById('beam-count').textContent = newCount;
    renderConcreteBeamRows();
}

// Remove the last row
function removeConcreteBeamRow() {
    const config = getTableConfig('concrete-beam');
    if (concreteBeamData.count <= config.min) {
        alert(`Minimum ${config.min} row required!`);
        return;
    }

    delete concreteBeamData.rows[concreteBeamData.count];
    concreteBeamData.count--;

    document.getElementById('beam-count').textContent = concreteBeamData.count;
    renderConcreteBeamRows();
}

// Delete a specific row
function deleteConcreteBeamRow(rowNum) {
    if (concreteBeamData.count <= 1) {
        alert('Cannot delete the last row!');
        return;
    }

    const newRows = {};
    let newIndex = 1;

    for (let i = 1; i <= concreteBeamData.count; i++) {
        if (i !== rowNum) {
            newRows[newIndex] = concreteBeamData.rows[i];
            newIndex++;
        }
    }

    concreteBeamData.rows = newRows;
    concreteBeamData.count--;

    document.getElementById('beam-count').textContent = concreteBeamData.count;
    renderConcreteBeamRows();
}

// Update mixture class for concrete beam
function updateConcreteBeamMixtureClass(value) {
    concreteBeamData.mixtureClass = value;
    console.log('Beam mixture class updated to:', value);
}

// Calculate and display results for concrete beam
function calculateConcreteBeamResults() {
    console.log('=== CALCULATING CONCRETE BEAM RESULTS ===');

    let totalVolume = 0;
    let totalCementQty = 0;
    let totalSandQty = 0;
    let totalGravelQty = 0;
    let resultsHTML = '<div class="results-section"><span><h2 class="results-title">RESULTS</span>';

    resultsHTML += `<div class="region-display"><strong>Region:</strong> <span>${selectedRegion}</span></div>`;
    resultsHTML += `<div class="material-display"><strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span></div>`;

    // Cement calculation based on mixture class
    let cementMultiplier = 9;
    switch (concreteBeamData.mixtureClass) {
        case 'AA': cementMultiplier = 12; break;
        case 'A': cementMultiplier = 9; break;
        case 'B': cementMultiplier = 7.5; break;
        case 'C': cementMultiplier = 6; break;
    }

    for (let rowNum = 1; rowNum <= concreteBeamData.count; rowNum++) {
        const row = concreteBeamData.rows[rowNum];
        const volume = calculateVolume(row.base, row.depth, row.length, row.qty);

        const cementQty = Math.ceil(volume * cementMultiplier);
        const sandQty = Math.ceil(volume * 0.5);
        const gravelQty = Math.ceil(volume * 1);

        totalVolume += volume;
        totalCementQty += cementQty;
        totalSandQty += sandQty;
        totalGravelQty += gravelQty;

    }
    resultsHTML += `</div>`;
    resultsHTML += `<div class="grand-total-volume" style="font-size: 3rem;"><strong>Total Volume:</strong> ${totalVolume.toFixed(2)} m³</div>`;


    // Needed item prices
    const cementPrice = currentPrices[0]?.price || 0;
    const sandPrice = currentPrices[1]?.price || 0;
    const gravelPrice = currentPrices[2]?.price || 0;


    //Calculate the total Cost
    const totalCost = (totalCementQty * cementPrice) + (totalSandQty * sandPrice) + (totalGravelQty * gravelPrice);

    resultsHTML += `<div class="materials-section"><h3>Materials Required</h3>`;
    resultsHTML += `<table class="materials-table"><thead><tr><th>Material</th><th>Type</th><th>Quantity</th><th>Unit Price</th><th>Total Cost</th></tr></thead><tbody>`;
    resultsHTML += `<tr><td>Cement</td><td>Portland (40kg)</td><td>${totalCementQty.toFixed(2)}</td><td>₱${cementPrice.toFixed(2)}</td><td>₱${(totalCementQty * cementPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Sand</td><td>Fine (m³)</td><td>${totalSandQty.toFixed(2)}</td><td>₱${sandPrice.toFixed(2)}</td><td>₱${(totalSandQty * sandPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Gravel</td><td>3/4" (m³)</td><td>${totalGravelQty.toFixed(2)}</td><td>₱${gravelPrice.toFixed(2)}</td><td>₱${(totalGravelQty * gravelPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `</tbody></table></div>`;
    resultsHTML += `<div class="overall-cost">
                    <strong>Overall Cost:</strong> 
                    <span>₱${totalCost.toFixed(2)}</span>
                </div>`;
    resultsHTML += `<div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
                        <button class="nav-btn" onclick="showPage('page3')">Back</button>
                        <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
                    </div>`;
    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}

// ----- SPECIFIC TABLE: CONCRETE SLAB (S) -----
// Data storage for concrete slab
let concreteSlabData = {
    count: 1,  // Number of slabs (S1, S2, etc.)
    rows: {
        1: { length: '', width: '', thickness: '', qty: '' }
    },
    mixtureClass: 'A'  // Reuse mixture class for concrete
};

// Render the concrete slab table on page 5
function renderConcreteSlabTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    const config = getTableConfig('concrete-slab');
    let html = generatePageHeader('concrete-slab');
    html += `
        <div class="material-card">
            <div class="subsection-header">
                <div class="mixture-class-selector">
                    <span class="mixture-label">Mixture Class:</span>
                    <select class="mixture-dropdown" id="slab-mixture-class-select" onchange="updateConcreteSlabMixtureClass(this.value)">
                        <option value="AA" ${concreteSlabData.mixtureClass === 'AA' ? 'selected' : ''}>AA (12 bags/m³)</option>
                        <option value="A" ${concreteSlabData.mixtureClass === 'A' ? 'selected' : ''}>A (9 bags/m³)</option>
                        <option value="B" ${concreteSlabData.mixtureClass === 'B' ? 'selected' : ''}>B (7.5 bags/m³)</option>
                        <option value="C" ${concreteSlabData.mixtureClass === 'C' ? 'selected' : ''}>C (6 bags/m³)</option>
                    </select>
                </div>
                
                <div class="type-selector">
                    <span class="type-label">No. of Slab Types</span>
                    <div class="type-number">
                        <span class="number-badge" id="slab-count">${concreteSlabData.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="addConcreteSlabRow()">▲</button>
                            <button class="arrow-btn" onclick="removeConcreteSlabRow()">▼</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>Type</th>
                            <th>Length (M)</th>
                            <th>Width (M)</th>
                            <th>Thickness (M)</th>
                            <th>Total Volume</th>
                        </tr>
                    </thead>
                    <tbody id="concrete-slab-body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="calculateConcreteSlabResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    renderConcreteSlabRows();
}

// Render the actual rows for concrete slab
function renderConcreteSlabRows() {
    const tbody = document.getElementById('concrete-slab-body');
    if (!tbody) return;

    let html = '';

    for (let rowNum = 1; rowNum <= concreteSlabData.count; rowNum++) {
        const row = concreteSlabData.rows[rowNum];

        // Calculate volume (Length × Width × Thickness × Qty)
        const volume = calculateVolume(
            row.length,
            row.width,
            row.thickness,
            row.qty
        );

        html += '<tr>';
        html += `<td style="text-align: center;">
                    <button class="delete-btn" onclick="deleteConcreteSlabRow(${rowNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        html += `<td class="footing-type">S${rowNum}</td>`;
        html += `<td><input type="text" class="placeholder-input" id="slab-${rowNum}-len" value="${row.length}" placeholder="..." oninput="updateConcreteSlabValue(${rowNum}, 'length', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="slab-${rowNum}-wid" value="${row.width}" placeholder="..." oninput="updateConcreteSlabValue(${rowNum}, 'width', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="slab-${rowNum}-thick" value="${row.thickness}" placeholder="..." oninput="updateConcreteSlabValue(${rowNum}, 'thickness', this.value)"></td>`;
        html += `<td class="total-volume-cell" id="slab-${rowNum}-vol">${volume.toFixed(2)}</td>`;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update a value in concrete slab data
function updateConcreteSlabValue(rowNum, field, value) {
    if (!concreteSlabData.rows[rowNum]) {
        concreteSlabData.rows[rowNum] = { length: '', width: '', thickness: '', qty: '' };
    }

    concreteSlabData.rows[rowNum][field] = value;

    // Update the volume display
    const row = concreteSlabData.rows[rowNum];
    const volume = calculateVolume(row.length, row.width, row.thickness, row.qty);

    const volumeCell = document.getElementById(`slab-${rowNum}-vol`);
    if (volumeCell) volumeCell.textContent = volume.toFixed(2);
}

// Add a new row
function addConcreteSlabRow() {
    const config = getTableConfig('concrete-slab');
    if (concreteSlabData.count >= config.max) {
        alert(`Maximum ${config.max} rows allowed!`);
        return;
    }

    const newCount = concreteSlabData.count + 1;
    concreteSlabData.count = newCount;
    concreteSlabData.rows[newCount] = { length: '', width: '', thickness: '', qty: '' };

    document.getElementById('slab-count').textContent = newCount;
    renderConcreteSlabRows();
}

// Remove the last row
function removeConcreteSlabRow() {
    const config = getTableConfig('concrete-slab');
    if (concreteSlabData.count <= config.min) {
        alert(`Minimum ${config.min} rows required!`);
        return;
    }

    delete concreteSlabData.rows[concreteSlabData.count];
    concreteSlabData.count--;

    document.getElementById('slab-count').textContent = concreteSlabData.count;
    renderConcreteSlabRows();
}

// Delete a specific row
function deleteConcreteSlabRow(rowNum) {
    if (concreteSlabData.count <= 1) {
        alert('Cannot delete the last row!');
        return;
    }

    const newRows = {};
    let newIndex = 1;

    for (let i = 1; i <= concreteSlabData.count; i++) {
        if (i !== rowNum) {
            newRows[newIndex] = concreteSlabData.rows[i];
            newIndex++;
        }
    }

    concreteSlabData.rows = newRows;
    concreteSlabData.count--;

    document.getElementById('slab-count').textContent = concreteSlabData.count;
    renderConcreteSlabRows();
}

// Update mixture class for concrete slab
function updateConcreteSlabMixtureClass(value) {
    concreteSlabData.mixtureClass = value;
    console.log('Slab mixture class updated to:', value);
}

// Calculate and display results for concrete slab
function calculateConcreteSlabResults() {
    console.log('=== CALCULATING CONCRETE SLAB RESULTS ===');

    let totalVolume = 0;
    let totalCementQty = 0;
    let totalSandQty = 0;
    let totalGravelQty = 0;
    let resultsHTML = '<div class="results-section"><span><h2 class="results-title">RESULTS</span>';

    resultsHTML += `<div class="region-display"><strong>Region:</strong> <span>${selectedRegion}</span></div>`;
    resultsHTML += `<div class="material-display"><strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span></div>`;

    // Cement calculation based on mixture class
    let cementMultiplier = 9;
    switch (concreteSlabData.mixtureClass) {
        case 'AA': cementMultiplier = 12; break;
        case 'A': cementMultiplier = 9; break;
        case 'B': cementMultiplier = 7.5; break;
        case 'C': cementMultiplier = 6; break;
    }

    for (let rowNum = 1; rowNum <= concreteSlabData.count; rowNum++) {
        const row = concreteSlabData.rows[rowNum];
        const volume = row.length * row.width * row.thickness;

        const cementQty = Math.ceil(volume * cementMultiplier);
        const sandQty = Math.ceil(volume * 0.5);
        const gravelQty = Math.ceil(volume * 1);

        totalCementQty += cementQty;
        totalSandQty += sandQty;
        totalGravelQty += gravelQty;
        totalVolume += volume;
    }
    resultsHTML += `</div>`
    resultsHTML += `<div class="grand-total-volume" style="font-size: 3rem;"><strong>Total Volume:</strong> ${totalVolume.toFixed(2)} m³</div>`;

    // Needed item prices
    const cementPrice = currentPrices[0]?.price || 0;
    const sandPrice = currentPrices[1]?.price || 0;
    const gravelPrice = currentPrices[2]?.price || 0;

    //Calculate the total Cost
    const totalCost = (totalCementQty * cementPrice) + (totalSandQty * sandPrice) + (totalGravelQty * gravelPrice);

    resultsHTML += `<div class="materials-section"><h3>Materials Required</h3>`;
    resultsHTML += `<table class="materials-table"><thead><tr><th>Material</th><th>Type</th><th>Quantity</th><th>Unit Price</th><th>Total Cost</th></tr></thead><tbody>`;
    resultsHTML += `<tr><td>Cement</td><td>Portland (40kg)</td><td>${totalCementQty.toFixed(2)}</td><td>₱${cementPrice.toFixed(2)}</td><td>₱${(totalCementQty * cementPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Sand</td><td>Fine (m³)</td><td>${totalSandQty.toFixed(2)}</td><td>₱${sandPrice.toFixed(2)}</td><td>₱${(totalSandQty * sandPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Gravel</td><td>3/4" (m³)</td><td>${totalGravelQty.toFixed(2)}</td><td>₱${gravelPrice.toFixed(2)}</td><td>₱${(totalGravelQty * gravelPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `</tbody></table></div>`;
    resultsHTML += `<div class="overall-cost">
                    <strong>Overall Cost:</strong> 
                    <span>₱${totalCost.toFixed(2)}</span>
                </div>`;
    resultsHTML += `<div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
                        <button class="nav-btn" onclick="showPage('page3')">Back</button>
                        <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
                    </div>`;
    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}















// ----- SPECIFIC TABLE: MASONRY WALL (CHB) -----

// Data storage for masonry wall (fixed: 2 types, each with 3 rows for Type 1, 2 rows for Type 2)
let masonryWallData = {
    types: {
        1: {
            exteriorWalls: { width: '', height: '', area: 0 },
            windows1: { width: '', height: '', area: 0 },
            doors1: { width: '', height: '', area: 0 }
        },
        2: {
            interiorWalls: { width: '', height: '', area: 0 },
            doors2: { width: '', height: '', area: 0 }
        }
    },
    sizeOfCHB: '10x20x40',  // Default: 10x20x40
    cementMixture: 'A',      // Default: A
    plasterCementMixture: 'A' // Default: A
};

// CHB Size options
const chbSizeOptions = ['10x20x40', '15x20x40'];

// Cement Mixture options
const cementMixtureOptions = ['A', 'B', 'C', 'D'];

// Plaster Cement Mixture options
const plasterMixtureOptions = ['A', 'B', 'C', 'D'];

// Helper function for dropdown options
function getDropdownOptions(optionsArray, selectedValue) {
    let options = '';
    optionsArray.forEach(option => {
        options += `<option value="${option}" ${selectedValue === option ? 'selected' : ''}>${option}</option>`;
    });
    return options;
}

// Get CHB multipliers based on selected size
function getCHBMultipliers(chbSize, mixtureClass) {
    if (chbSize === '10x20x40') {
        const cementMultipliers = { 'A': 0.792, 'B': 0.522, 'C': 0.394, 'D': 0.328 };
        return {
            cement: cementMultipliers[mixtureClass] || 0.792,
            sand: 0.0435
        };
    } else { // 15x20x40
        const cementMultipliers = { 'A': 1.526, 'B': 1.018, 'C': 0.763, 'D': 0.633 };
        return {
            cement: cementMultipliers[mixtureClass] || 1.526,
            sand: 0.0844
        };
    }
}

// Get plaster cement multiplier
function getPlasterCementMultiplier(mixtureClass) {
    const multipliers = { 'A': 0.288, 'B': 0.192, 'C': 0.144, 'D': 0.120 };
    return multipliers[mixtureClass] || 0.288;
}

// Render the masonry wall table on page 5
function renderMasonryWallTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    const config = getTableConfig('masonry-wall');
    let html = generatePageHeader('masonry-wall');

    // Add the 3 dropdowns in a 2x2 grid layout
    html += `
        <div class="material-card">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; align-items: center;">
                <!-- Row 1 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Size of CHB:</span>
                    <select class="mixture-dropdown" id="mw-chb-size" onchange="updateMasonryWallDropdown('mw-chb-size', this.value)" style="width: 120px;">
                        ${getDropdownOptions(chbSizeOptions, masonryWallData.sizeOfCHB)}
                    </select>
                </div>
                
                <div class="mixture-class-selector" style="margin: 0; width: fit-content; margin-left: auto;">
                    <span class="mixture-label">Cement Mixture:</span>
                    <select class="mixture-dropdown" id="mw-cement-mixture" onchange="updateMasonryWallDropdown('mw-cement-mixture', this.value)" style="width: 80px;">
                        ${getDropdownOptions(cementMixtureOptions, masonryWallData.cementMixture)}
                    </select>
                </div>
                
                <!-- Row 2 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Plaster Cement Mixture:</span>
                    <select class="mixture-dropdown" id="mw-plaster-mixture" onchange="updateMasonryWallDropdown('mw-plaster-mixture', this.value)" style="width: 80px;">
                        ${getDropdownOptions(plasterMixtureOptions, masonryWallData.plasterCementMixture)}
                    </select>
                </div>
                
                <div></div> <!-- Empty cell for spacing -->
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>No.</th>
                            <th>Type</th>
                            <th>Overall Width (m)</th>
                            <th>Overall Height (m)</th>
                            <th>Area (m²)</th>
                        </tr>
                    </thead>
                    <tbody id="masonry-wall-body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="calculateMasonryWallResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    renderMasonryWallRows();
}

// Update masonry wall dropdown values
function updateMasonryWallDropdown(dropdownId, value) {
    if (dropdownId === 'mw-chb-size') {
        masonryWallData.sizeOfCHB = value;
        console.log('Size of CHB updated to:', value);
    } else if (dropdownId === 'mw-cement-mixture') {
        masonryWallData.cementMixture = value;
        console.log('Cement Mixture updated to:', value);
    } else if (dropdownId === 'mw-plaster-mixture') {
        masonryWallData.plasterCementMixture = value;
        console.log('Plaster Cement Mixture updated to:', value);
    }
}

// Render the actual rows for masonry wall (fixed 2 types)
function renderMasonryWallRows() {
    const tbody = document.getElementById('masonry-wall-body');
    if (!tbody) return;

    let html = '';

    // TYPE 1: Exterior Walls, Windows, Doors (3 rows)
    const type1 = masonryWallData.types[1];

    // EXTERIOR WALLS ROW (Type 1)
    html += '<tr>';
    html += `<td rowspan="3" style="vertical-align: middle; text-align: center;">
                <button class="clear-btn" onclick="clearMasonryType(1)">
                    <span class="clear-icon">🗑️</span>
                </button>
            `;
    html += `<td rowspan="3" style="vertical-align: middle; text-align: center;">1`;
    html += `<td class="footing-type">Exterior Walls`;
    html += `<td><input type="text" class="placeholder-input" id="ext-wid" value="${type1.exteriorWalls.width}" placeholder="..." oninput="updateMasonryWallValue(1, 'exteriorWalls', 'width', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="ext-hei" value="${type1.exteriorWalls.height}" placeholder="..." oninput="updateMasonryWallValue(1, 'exteriorWalls', 'height', this.value)">`;
    // Area as display-only cell
    html += `<td class="total-volume-cell" id="ext-area">${type1.exteriorWalls.area.toFixed(2)}`;
    html += '</tr>';

    // WINDOWS ROW (Type 1)
    html += '</tr>';
    html += `<td class="footing-type">Windows`;
    html += `<td><input type="text" class="placeholder-input" id="win1-wid" value="${type1.windows1.width}" placeholder="..." oninput="updateMasonryWallValue(1, 'windows1', 'width', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="win1-hei" value="${type1.windows1.height}" placeholder="..." oninput="updateMasonryWallValue(1, 'windows1', 'height', this.value)">`;
    html += `<td class="total-volume-cell" id="win1-area">${type1.windows1.area.toFixed(2)}`;
    html += '</tr>';

    // DOORS ROW (Type 1)
    html += '<tr>';
    html += `<td class="footing-type">Doors`;
    html += `<td><input type="text" class="placeholder-input" id="door1-wid" value="${type1.doors1.width}" placeholder="..." oninput="updateMasonryWallValue(1, 'doors1', 'width', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="door1-hei" value="${type1.doors1.height}" placeholder="..." oninput="updateMasonryWallValue(1, 'doors1', 'height', this.value)">`;
    html += `<td class="total-volume-cell" id="door1-area">${type1.doors1.area.toFixed(2)}`;
    html += '</tr>';

    // Spacer row between Type 1 and Type 2
    html += '<tr style="height: 10px;"><td colspan="6" style="background: transparent; border: none; box-shadow: none;"></tr>';

    // TYPE 2: Interior Walls, Doors only (2 rows)
    const type2 = masonryWallData.types[2];

    // INTERIOR WALLS ROW (Type 2)
    html += '<tr>';
    html += `<td rowspan="2" style="vertical-align: middle; text-align: center;">
                <button class="clear-btn" onclick="clearMasonryType(2)">
                    <span class="clear-icon">🗑️</span>
                </button>
            `;
    html += `<td rowspan="2" style="vertical-align: middle; text-align: center;">2`;
    html += `<td class="footing-type">Interior Walls`;
    html += `<td><input type="text" class="placeholder-input" id="int-wid" value="${type2.interiorWalls.width}" placeholder="..." oninput="updateMasonryWallValue(2, 'interiorWalls', 'width', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="int-hei" value="${type2.interiorWalls.height}" placeholder="..." oninput="updateMasonryWallValue(2, 'interiorWalls', 'height', this.value)">`;
    html += `<td class="total-volume-cell" id="int-area">${type2.interiorWalls.area.toFixed(2)}`;
    html += '</tr>';

    // DOORS ROW (Type 2)
    html += '<tr>';
    html += `<td class="footing-type">Doors`;
    html += `<td><input type="text" class="placeholder-input" id="door2-wid" value="${type2.doors2.width}" placeholder="..." oninput="updateMasonryWallValue(2, 'doors2', 'width', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="door2-hei" value="${type2.doors2.height}" placeholder="..." oninput="updateMasonryWallValue(2, 'doors2', 'height', this.value)">`;
    html += `<td class="total-volume-cell" id="door2-area">${type2.doors2.area.toFixed(2)}`;
    html += '</tr>';

    tbody.innerHTML = html;
}

// Update a value in masonry wall data (for width/height)
function updateMasonryWallValue(typeNum, itemType, field, value) {
    if (!masonryWallData.types[typeNum]) {
        if (typeNum === 1) {
            masonryWallData.types[1] = {
                exteriorWalls: { width: '', height: '', area: 0 },
                windows1: { width: '', height: '', area: 0 },
                doors1: { width: '', height: '', area: 0 }
            };
        } else {
            masonryWallData.types[2] = {
                interiorWalls: { width: '', height: '', area: 0 },
                doors2: { width: '', height: '', area: 0 }
            };
        }
    }

    masonryWallData.types[typeNum][itemType][field] = value;

    // Auto-calculate area when width or height changes
    const width = parseFloat(masonryWallData.types[typeNum][itemType].width) || 0;
    const height = parseFloat(masonryWallData.types[typeNum][itemType].height) || 0;
    const area = width * height;
    masonryWallData.types[typeNum][itemType].area = area;

    // Update area display cell
    const areaMap = {
        1: {
            exteriorWalls: 'ext-area',
            windows1: 'win1-area',
            doors1: 'door1-area'
        },
        2: {
            interiorWalls: 'int-area',
            doors2: 'door2-area'
        }
    };

    const areaId = areaMap[typeNum]?.[itemType];
    if (areaId) {
        const areaCell = document.getElementById(areaId);
        if (areaCell) areaCell.textContent = area.toFixed(2);
    }

    console.log(`Masonry Wall: Type ${typeNum}, ${itemType}, ${field} = ${value}`);
}

// Clear all inputs for a specific type
function clearMasonryType(typeNum) {
    if (typeNum === 1) {
        masonryWallData.types[1] = {
            exteriorWalls: { width: '', height: '', area: 0 },
            windows1: { width: '', height: '', area: 0 },
            doors1: { width: '', height: '', area: 0 }
        };

        // Clear input fields visually
        document.getElementById('ext-wid').value = '';
        document.getElementById('ext-hei').value = '';
        document.getElementById('ext-area').textContent = '0.00';
        document.getElementById('win1-wid').value = '';
        document.getElementById('win1-hei').value = '';
        document.getElementById('win1-area').textContent = '0.00';
        document.getElementById('door1-wid').value = '';
        document.getElementById('door1-hei').value = '';
        document.getElementById('door1-area').textContent = '0.00';

    } else if (typeNum === 2) {
        masonryWallData.types[2] = {
            interiorWalls: { width: '', height: '', area: 0 },
            doors2: { width: '', height: '', area: 0 }
        };

        // Clear input fields visually
        document.getElementById('int-wid').value = '';
        document.getElementById('int-hei').value = '';
        document.getElementById('int-area').textContent = '0.00';
        document.getElementById('door2-wid').value = '';
        document.getElementById('door2-hei').value = '';
        document.getElementById('door2-area').textContent = '0.00';
    }

    console.log(`Cleared type ${typeNum}`);
}

// Calculate and display results for masonry wall
function calculateMasonryWallResults() {
    console.log('=== CALCULATING MASONRY WALL RESULTS ===');

    // Get multipliers based on dropdown selections
    const chbMultipliers = getCHBMultipliers(masonryWallData.sizeOfCHB, masonryWallData.cementMixture); //Size of CHB //Cement Mixture
    const plasterCementMultiplier = getPlasterCementMultiplier(masonryWallData.plasterCementMixture);   //Plaster Cement Mxture

    // Type 1: Exterior - use area from input
    const type1 = masonryWallData.types[1];
    const exteriorArea = parseFloat(type1.exteriorWalls.area) || 0;
    const windows1Area = parseFloat(type1.windows1.area) || 0;
    const doors1Area = parseFloat(type1.doors1.area) || 0;
    const netExteriorArea = exteriorArea - (windows1Area + doors1Area);

    // Type 2: Interior - use area from input
    const type2 = masonryWallData.types[2];
    const interiorArea = parseFloat(type2.interiorWalls.area) || 0;
    const doors2Area = parseFloat(type2.doors2.area) || 0;
    const netInteriorArea = interiorArea - doors2Area;

    const totalNetArea = netExteriorArea + netInteriorArea;
    const totalPlasterNetArea = totalNetArea * 2;

    let resultsHTML = '<div class="results-section"><h2 class="results-title">RESULTS</h2>';

    resultsHTML += `<div class="region-display"><strong>Region:</strong> <span>${selectedRegion}</span></div>`;
    resultsHTML += `<div class="material-display"><strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span></div>`;

    // Add dropdown selections display
    resultsHTML += `
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Size of CHB:</strong> <span>${masonryWallData.sizeOfCHB}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Cement Mixture:</strong> <span>${masonryWallData.cementMixture}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Plaster Cement Mixture:</strong> <span>${masonryWallData.plasterCementMixture}</span>
            </div>
        </div>
    `;

    resultsHTML += `<div class="grand-total-volume" style="font-size: 2rem; margin: 1rem 0; padding: 1rem; background: #eef3f9; border-radius: 18px;">
                        <strong>Total Net Area:</strong> ${totalNetArea.toFixed(2)} m²
                    </div>`;
    resultsHTML += `<div class="grand-total-volume" style="font-size: 2rem; margin: 1rem 0; padding: 1rem; background: #eef3f9; border-radius: 18px;">
                        <strong>Area To Plaster:</strong> ${totalPlasterNetArea.toFixed(2)} m²
                    </div>`;

    // Needed item prices    
    const cementPrice = currentPrices[0]?.price || 0;
    const sandPrice = currentPrices[1]?.price || 0;
    const hollowBlockPrice = currentPrices[3]?.price || 0;

    // Exterior PLASTER quantity calculation
    const PLASTERextCementQty = (netExteriorArea * 2) * plasterCementMultiplier;
    const PLASTERintCementQty = (netInteriorArea * 2) * plasterCementMultiplier;
    const PLASTERsandQty = totalPlasterNetArea * 0.016;

    // Exterior CHB quantity calculation
    const extCementQty = Math.ceil((netExteriorArea * chbMultipliers.cement) + PLASTERextCementQty);
    const extSandQty = Math.ceil((netExteriorArea * chbMultipliers.sand) + PLASTERsandQty);
    const extChbQty = Math.ceil(netExteriorArea * 12.5);

    //Interior CHB quantity calculation
    const intCementQty = Math.ceil((netInteriorArea * chbMultipliers.cement) + PLASTERintCementQty);
    const intSandQty = Math.ceil((netInteriorArea * chbMultipliers.sand) + PLASTERsandQty);
    const intChbQty = Math.ceil(netInteriorArea * 12.5);


    const totalCementQty = extCementQty + intCementQty;
    const totalSandQty = extSandQty + intSandQty;
    const totalChbQty = extChbQty + intChbQty;

    resultsHTML += `<div class="materials-section"><h3>Materials Required</h3>`;
    resultsHTML += `<table class="materials-table"><thead><tr><th>Material</th><th>Type</th><th>Quantity</th><th>Unit Price</th><th>Total Cost</th></tr></thead><tbody>`;
    resultsHTML += `<tr><td>Cement</td><td>Portland (40kg)</td><td>${totalCementQty} bags</td><td>₱${cementPrice.toFixed(2)}</td><td>₱${(totalCementQty * cementPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Sand</td><td>Fine (m³)</td><td>${totalSandQty} m³</td><td>₱${sandPrice.toFixed(2)}</td><td>₱${(totalSandQty * sandPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `<tr><td>Concrete Hollow Blocks</td><td>4" x 8" x 16"</td><td>${totalChbQty} pcs</td><td>₱${hollowBlockPrice.toFixed(2)}</td><td>₱${(totalChbQty * hollowBlockPrice).toFixed(2)}</td></tr>`;
    resultsHTML += `</tbody></table></div>`;

    const totalCost = (totalCementQty * cementPrice) + (totalSandQty * sandPrice) + (totalChbQty * hollowBlockPrice);

    resultsHTML += `<div class="overall-cost" style="background: #eef3f9; padding: 1rem; border-radius: 18px; margin-top: 1rem; text-align: right;">
                        <strong>Overall Cost:</strong> 
                        <span style="color: #2b6c9e; font-size: 1.5rem;">₱${totalCost.toFixed(2)}</span>
                    </div>`;

    resultsHTML += `<div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
                        <button class="nav-btn" onclick="showPage('page3')">Back</button>
                        <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
                    </div>`;
    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}

















// ----- SPECIFIC TABLE: STEEL FOOTING (Paired F + C) -----

// Bar size options for dropdowns - ONLY 10mm, 12mm, 16mm (as per database)
const SF_barSizeOptions = ['10mm', '12mm', '16mm'];

// Data storage for steel footing - using unique names to avoid conflicts
let SF_dataStore = {
    count: 1,  // Number of pairs
    pairs: {
        1: {
            footing: {
                length: '',           // Footing Length
                width: '',            // Footing Width
                barsAlongL: '',
                barsAlongW: '',
                clearCover: '',
                qty: ''
            },
            column: {
                mainBars: '',
                columnLength: '',     // Column Length
                columnWidth: '',      // Column Width
                spacing: '',
                height: '',           // Height
                clearCover: '',
                qty: ''
            }
        }
    },
    barForFooting: '10mm',
    mainBarForColumn: '10mm',
    barForLateralTies: '10mm'
};

// Helper function for bar size options
function SF_getBarOptions(selectedValue) {
    let options = '';
    SF_barSizeOptions.forEach(size => {
        options += `<option value="${size}" ${selectedValue === size ? 'selected' : ''}>${size}</option>`;
    });
    return options;
}

// Render the steel footing table
function SF_renderTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    let html = `
        <div class="page-header">
            <h2>Steel - Footing Details</h2>
            <p>Enter the steel bar specifications for footings</p>
        </div>
        <div class="material-card">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; align-items: center;">
                <!-- Row 1 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Bar for Footing:</span>
                    <select class="mixture-dropdown" id="SF_bar-for-footing" onchange="SF_updateDropdown('SF_bar-for-footing', this.value)" style="width: 100px;">
                        ${SF_getBarOptions(SF_dataStore.barForFooting)}
                    </select>
                </div>
                
                <div class="type-selector" style="margin: 0; justify-content: flex-end; width: fit-content; margin-left: auto;">
                    <span class="type-label">No. of Footing/Column Pairs</span>
                    <div class="type-number">
                        <span class="number-badge" id="SF_pair-count">${SF_dataStore.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="SF_addPair()">▲</button>
                            <button class="arrow-btn" onclick="SF_removePair()">▼</button>
                        </div>
                    </div>
                </div>
                
                <!-- Row 2 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Main Bar for Column:</span>
                    <select class="mixture-dropdown" id="SF_main-bar-column" onchange="SF_updateDropdown('SF_main-bar-column', this.value)" style="width: 100px;">
                        ${SF_getBarOptions(SF_dataStore.mainBarForColumn)}
                    </select>
                </div>
                
                <div class="mixture-class-selector" style="margin: 0; width: fit-content; margin-left: auto;">
                    <span class="mixture-label">Bar for Lateral Ties:</span>
                    <select class="mixture-dropdown" id="SF_bar-lateral-ties" onchange="SF_updateDropdown('SF_bar-lateral-ties', this.value)" style="width: 100px;">
                        ${SF_getBarOptions(SF_dataStore.barForLateralTies)}
                    </select>
                </div>
            </div>
            
            <!-- FOOTING TABLE (F) -->
            <div style="margin-bottom: 2rem;">
                <h3 style="color: #0a2a44; margin-bottom: 1rem; font-size: 1.2rem;">Bar for Footing</h3>
                <div class="table-container">
                    <table class="footing-table">
                        <thead>
                            <tr>
                                <th>Action</th>
                                <th>No.</th>
                                <th>Type</th>
                                <th>Footing Length (m)</th>
                                <th>Footing Width (m)</th>
                                <th>No. of Bars along L</th>
                                <th>No. of Bars along W</th>
                                <th>Clear Cover (mm)</th>
                                <th>Qty</th>
                            </tr>
                        </thead>
                        <tbody id="SF_footing-body"></tbody>
                    </table>
                </div>
            </div>
            
            <!-- COLUMN TABLE (C) -->
            <div>
                <h3 style="color: #0a2a44; margin-bottom: 1rem; font-size: 1.2rem;">Main Bar for Column</h3>
                <div class="table-container">
                    <table class="footing-table">
                        <thead>
                            <tr>
                                <th>Action</th>
                                <th>No.</th>
                                <th>Type</th>
                                <th>No. of Main Bars</th>
                                <th>Column Length (m)</th>
                                <th>Column Width (m)</th>
                                <th>Spacing (mm)</th>
                                <th>Height (m)</th>
                                <th>Clear Cover (mm)</th>
                                <th>Qty</th>
                            </tr>
                        </thead>
                        <tbody id="SF_column-body"></tbody>
                    </table>
                </div>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="SF_calculateResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    SF_renderFootingRows();
    SF_renderColumnRows();
}

// Render FOOTING rows (F table)
function SF_renderFootingRows() {
    const tbody = document.getElementById('SF_footing-body');
    if (!tbody) return;

    let html = '';

    for (let pairNum = 1; pairNum <= SF_dataStore.count; pairNum++) {
        const pair = SF_dataStore.pairs[pairNum];
        if (!pair) continue;

        html += '<tr>';
        // Action button
        html += `<td style="text-align: center;">
                    <button class="delete-btn" onclick="SF_deletePair(${pairNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        // No.
        html += `<td>${pairNum}</td>`;
        // Type
        html += `<td class="footing-type">F${pairNum}</td>`;
        // Footing Length
        html += `<td><input type="text" class="placeholder-input" id="SF_f_len_${pairNum}" value="${pair.footing.length}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'footing', 'length', this.value)"></td>`;
        // Footing Width
        html += `<td><input type="text" class="placeholder-input" id="SF_f_wid_${pairNum}" value="${pair.footing.width}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'footing', 'width', this.value)"></td>`;
        // No. of Bars along L
        html += `<td><input type="text" class="placeholder-input" id="SF_f_l_bars_${pairNum}" value="${pair.footing.barsAlongL}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'footing', 'barsAlongL', this.value)"></td>`;
        // No. of Bars along W
        html += `<td><input type="text" class="placeholder-input" id="SF_f_w_bars_${pairNum}" value="${pair.footing.barsAlongW}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'footing', 'barsAlongW', this.value)"></td>`;
        // Clear Cover
        html += `<td><input type="text" class="placeholder-input" id="SF_f_cover_${pairNum}" value="${pair.footing.clearCover}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'footing', 'clearCover', this.value)"></td>`;
        // Qty
        html += `<td><input type="text" class="placeholder-input" id="SF_f_qty_${pairNum}" value="${pair.footing.qty}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'footing', 'qty', this.value)"></td>`;
        html += '</table>';
    }

    tbody.innerHTML = html;
}

// Render COLUMN rows (C table) - REMOVED No. of Lateral Ties column
function SF_renderColumnRows() {
    const tbody = document.getElementById('SF_column-body');
    if (!tbody) return;

    let html = '';

    for (let pairNum = 1; pairNum <= SF_dataStore.count; pairNum++) {
        const pair = SF_dataStore.pairs[pairNum];
        if (!pair) continue;

        html += '<tr>';
        // Action button
        html += `<td style="text-align: center;">
                    <button class="delete-btn" onclick="SF_deletePair(${pairNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        // No.
        html += `<td>${pairNum}</td>`;
        // Type
        html += `<td class="footing-type">C${pairNum}</td>`;
        // No. of Main Bars
        html += `<td><input type="text" class="placeholder-input" id="SF_c_main_bars_${pairNum}" value="${pair.column.mainBars}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'column', 'mainBars', this.value)"></td>`;
        // Column Length
        html += `<td><input type="text" class="placeholder-input" id="SF_c_len_${pairNum}" value="${pair.column.columnLength}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'column', 'columnLength', this.value)"></td>`;
        // Column Width
        html += `<td><input type="text" class="placeholder-input" id="SF_c_wid_${pairNum}" value="${pair.column.columnWidth}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'column', 'columnWidth', this.value)"></td>`;
        // Spacing (removed No. of Lateral Ties)
        html += `<td><input type="text" class="placeholder-input" id="SF_c_spacing_${pairNum}" value="${pair.column.spacing}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'column', 'spacing', this.value)"></td>`;
        // Height
        html += `<td><input type="text" class="placeholder-input" id="SF_c_hei_${pairNum}" value="${pair.column.height}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'column', 'height', this.value)"></td>`;
        // Clear Cover
        html += `<td><input type="text" class="placeholder-input" id="SF_c_cover_${pairNum}" value="${pair.column.clearCover}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'column', 'clearCover', this.value)"></td>`;
        // Qty
        html += `<td><input type="text" class="placeholder-input" id="SF_c_qty_${pairNum}" value="${pair.column.qty}" placeholder="..." oninput="SF_updateValue(${pairNum}, 'column', 'qty', this.value)"></td>`;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update dropdown values
function SF_updateDropdown(dropdownId, value) {
    if (dropdownId === 'SF_bar-for-footing') {
        SF_dataStore.barForFooting = value;
        console.log('SF: Bar for Footing updated to:', value);
    } else if (dropdownId === 'SF_main-bar-column') {
        SF_dataStore.mainBarForColumn = value;
        console.log('SF: Main Bar for Column updated to:', value);
    } else if (dropdownId === 'SF_bar-lateral-ties') {
        SF_dataStore.barForLateralTies = value;
        console.log('SF: Bar for Lateral Ties updated to:', value);
    }
}

// Update regular input value
function SF_updateValue(pairNum, type, field, value) {
    if (!SF_dataStore.pairs[pairNum]) {
        SF_dataStore.pairs[pairNum] = {
            footing: { length: '', width: '', barsAlongL: '', barsAlongW: '', clearCover: '', qty: '' },
            column: { mainBars: '', columnLength: '', columnWidth: '', spacing: '', height: '', clearCover: '', qty: '' }
        };
    }

    if (!SF_dataStore.pairs[pairNum][type]) {
        SF_dataStore.pairs[pairNum][type] = {};
    }

    SF_dataStore.pairs[pairNum][type][field] = value;
    console.log(`SF: Pair ${pairNum}, ${type}, ${field} = ${value}`);
}

// Add a new pair
function SF_addPair() {
    if (SF_dataStore.count >= 10) {
        alert('Maximum 10 pairs allowed!');
        return;
    }

    const newCount = SF_dataStore.count + 1;
    SF_dataStore.count = newCount;
    SF_dataStore.pairs[newCount] = {
        footing: { length: '', width: '', barsAlongL: '', barsAlongW: '', clearCover: '', qty: '' },
        column: { mainBars: '', columnLength: '', columnWidth: '', spacing: '', height: '', clearCover: '', qty: '' }
    };

    document.getElementById('SF_pair-count').textContent = newCount;
    SF_renderFootingRows();
    SF_renderColumnRows();
}

// Remove the last pair
function SF_removePair() {
    if (SF_dataStore.count <= 1) {
        alert('Minimum 1 pair required!');
        return;
    }

    delete SF_dataStore.pairs[SF_dataStore.count];
    SF_dataStore.count--;

    document.getElementById('SF_pair-count').textContent = SF_dataStore.count;
    SF_renderFootingRows();
    SF_renderColumnRows();
}

// Delete a specific pair
function SF_deletePair(pairNum) {
    if (SF_dataStore.count <= 1) {
        alert('Cannot delete the last pair!');
        return;
    }

    const newPairs = {};
    let newIndex = 1;
    for (let i = 1; i <= SF_dataStore.count; i++) {
        if (i !== pairNum) {
            newPairs[newIndex] = SF_dataStore.pairs[i];
            newIndex++;
        }
    }

    SF_dataStore.pairs = newPairs;
    SF_dataStore.count--;

    document.getElementById('SF_pair-count').textContent = SF_dataStore.count;
    SF_renderFootingRows();
    SF_renderColumnRows();
}

// Calculate results
function SF_calculateResults() {
    console.log('=== SF: CALCULATING STEEL FOOTING RESULTS ===');
    let steelBarsFooting = 0;
    let steelBarsColumnMain = 0;
    let steelBarsColumnLateralTies = 0;
    let totalTieWire = 0;
    let totalSteelBarsFooting = 0;
    let totalSteelBarsColumnMain = 0;
    let totalSteelBarsColumnLateralTies = 0;
    let overallTotalTieWire = 0;

    let tieWireFooting = 0;
    let tieWireColumn = 0;

    for (let pairNum = 1; pairNum <= SF_dataStore.count; pairNum++) {
        const pair = SF_dataStore.pairs[pairNum];
        if (!pair) continue;

        //FOOTING VARIABLES
        const footingLength = parseFloat(pair.footing.length) || 0;
        const footingWidth = parseFloat(pair.footing.width) || 0;
        const qtyFooting = parseFloat(pair.footing.qty) || 0;
        const clearCoverFooting = parseFloat(pair.footing.clearCover) || 0;
        const barsAlongL = parseFloat(pair.footing.barsAlongL) || 0;
        const barsAlongW = parseFloat(pair.footing.barsAlongW) || 0;

        //COLUMN VARIABLES
        const columnLength = parseFloat(pair.column.columnLength) || 0;
        const columnWidth = parseFloat(pair.column.columnWidth) || 0;
        const mainBars = parseFloat(pair.column.mainBars) || 0;
        const height = parseFloat(pair.column.height) || 0;
        const qtyColumn = parseFloat(pair.column.qty) || 0;
        const spacing = parseFloat(pair.column.spacing) || 0;
        const clearCoverColumn = parseFloat(pair.column.clearCover) || 0;

        //Steel Bars (Footing) RESULT   
        steelBarsFooting = ((footingLength - (clearCoverFooting * 2)) * barsAlongL) + ((footingWidth - (clearCoverFooting * 2)) * barsAlongW);
        steelBarsFooting = Math.ceil((steelBarsFooting * qtyFooting) / 6);
        totalSteelBarsFooting += steelBarsFooting;

        //Steel Bars (Column Main) RESULT
        steelBarsColumnMain = (mainBars * (height + 0.3)) * qtyColumn;
        steelBarsColumnMain = Math.ceil(steelBarsColumnMain / 6);
        totalSteelBarsColumnMain += steelBarsColumnMain;

        //Steel Bars (Column Lateral Ties) RESULT
        steelBarsColumnLateralTies = ((height / spacing) + 1) * (((2 * columnLength) + (2 * columnWidth)) - (4 * clearCoverColumn) + 0.2);
        steelBarsColumnLateralTies = Math.ceil((steelBarsColumnLateralTies * qtyColumn) / 6);
        totalSteelBarsColumnLateralTies += steelBarsColumnLateralTies;

        //#16 GI Tie Wire RESULT (changed from Tirewire)
        tieWireFooting = (((barsAlongL * barsAlongW) * 0.3) / 53) * qtyFooting;
        tieWireColumn = ((((mainBars) * ((height / spacing) + 1)) * 0.3) / 53) * qtyColumn;
        totalTieWire = tieWireFooting + tieWireColumn;
        totalTieWire = Math.ceil(totalTieWire);
        overallTotalTieWire += totalTieWire;
    }

    // Get prices from database
    const steel10mmPrice = currentPrices[5]?.price || 0;  // Fixed: material_id 5 = Steel 10mm
    const steel12mmPrice = currentPrices[6]?.price || 0;  // Fixed: material_id 6 = Steel 12mm
    const steel16mmPrice = currentPrices[7]?.price || 0;  // Fixed: material_id 7 = Steel 16mm
    const tieWirePrice = currentPrices[8]?.price || 62.5; // NEW: material_id 8 = #16 GI Tie Wire

    // Determine which bar size is selected for each
    const barForFootingSize = SF_dataStore.barForFooting;
    const mainBarSize = SF_dataStore.mainBarForColumn;
    const lateralTieSize = SF_dataStore.barForLateralTies;

    let resultsHTML = `
        <div class="results-section">
            <h2 class="results-title">RESULTS</h2>
            <div class="region-display">
                <strong>Region:</strong> <span>${selectedRegion}</span>
            </div>
            <div class="material-display">
                <strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span>
            </div>
        </div>
    `;

    // Add dropdown selections display
    resultsHTML += `
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Bar for Footing:</strong> <span>${SF_dataStore.barForFooting}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Main Bar for Column:</strong> <span>${SF_dataStore.mainBarForColumn}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Bar for Lateral Ties:</strong> <span>${SF_dataStore.barForLateralTies}</span>
            </div>
        </div>
    `;

    // Materials Required Table
    resultsHTML += `
        <div class="materials-section">
            <h3>Materials Required</h3>
            <div class="table-container">
                <table class="materials-table">
                    <thead>
                        <tr>
                            <th>Material</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
    `;

    // Helper function to determine price based on bar size
    function getBarPrice(barSize) {
        if (barSize === '10mm') return steel10mmPrice;
        if (barSize === '12mm') return steel12mmPrice;
        if (barSize === '16mm') return steel16mmPrice;
        return 0;
    }

    const footingPrice = getBarPrice(SF_dataStore.barForFooting);
    const mainBarPrice = getBarPrice(SF_dataStore.mainBarForColumn);
    const lateralPrice = getBarPrice(SF_dataStore.barForLateralTies);

    resultsHTML += `
        <tr>
            <td>Steel Bars (Footing)</td>
            <td>${barForFootingSize} bar
            <td>${totalSteelBarsFooting} pcs
            <td>₱${footingPrice.toFixed(2)}
            <td>₱${(totalSteelBarsFooting * footingPrice).toFixed(2)}
        <tr>
    `;

    resultsHTML += `
        <tr>
            <td>Steel Bars (Column Main)</td>
            <td>${mainBarSize} bar
            <td>${totalSteelBarsColumnMain} pcs
            <td>₱${mainBarPrice.toFixed(2)}
            <td>₱${(totalSteelBarsColumnMain * mainBarPrice).toFixed(2)}
        </tr>
    `;

    resultsHTML += `
        <tr>
            <td>Steel Bars (Lateral Ties)</td>
            <td>${lateralTieSize} bar
            <td>${totalSteelBarsColumnLateralTies} pcs
            <td>₱${lateralPrice.toFixed(2)}
            <td>₱${(totalSteelBarsColumnLateralTies * lateralPrice).toFixed(2)}
        </tr>
    `;

    resultsHTML += `
        <tr>
            <td>#16 GI Tie Wire
            <td>Tie wire
            <td>${overallTotalTieWire} kg
            <td>₱${tieWirePrice.toFixed(2)}
            <td>₱${(overallTotalTieWire * tieWirePrice).toFixed(2)}
        </tr>
    `;

    // Close table
    resultsHTML += `
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Overall Cost - UPDATED to use tieWirePrice instead of lateralPrice
    let overallCost = (totalSteelBarsFooting * footingPrice) +
        (totalSteelBarsColumnMain * mainBarPrice) +
        (totalSteelBarsColumnLateralTies * lateralPrice) +
        (overallTotalTieWire * tieWirePrice);
    overallCost = overallCost.toFixed(2);

    resultsHTML += `
        <div class="overall-cost" style="background: #eef3f9; padding: 1rem 1.5rem; border-radius: 18px; margin-top: 1.5rem; text-align: right;">
            <strong>Overall Cost:</strong> 
            <span style="color: #2b6c9e; font-size: 1.5rem; margin-left: 1rem;">₱${overallCost}</span>
        </div>
    `;

    // Navigation buttons
    resultsHTML += `
        <div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
            <button class="nav-btn" onclick="showPage('page3')">Back</button>
            <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
        </div>
    `;

    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}




























// ----- SPECIFIC TABLE: STEEL COLUMN -----

// Bar size options for dropdowns - ONLY 10mm, 12mm, 16mm (as per database)
const SC_barSizeOptions = ['10mm', '12mm', '16mm'];

// Data storage for steel column
let SC_dataStore = {
    count: 1,  // Number of columns (C1, C2, etc.)
    rows: {
        1: {
            mainBars: '',
            columnLength: '',
            columnWidth: '',
            spacing: '',
            height: '',
            clearCover: '',
            qty: ''
        }
    },
    mainBarForColumn: '10mm',
    barForLateralTies: '10mm'
};

// Helper function for bar size options
function SC_getBarOptions(selectedValue) {
    let options = '';
    SC_barSizeOptions.forEach(size => {
        options += `<option value="${size}" ${selectedValue === size ? 'selected' : ''}>${size}</option>`;
    });
    return options;
}

// Render the steel column table
function SC_renderTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    let html = `
        <div class="page-header">
            <h2>Steel - Column Details</h2>
            <p>Enter the steel bar specifications for columns</p>
        </div>
        <div class="material-card">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; align-items: center;">
                <!-- Row 1 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Main Bar for Column:</span>
                    <select class="mixture-dropdown" id="SC_main-bar-column" onchange="SC_updateDropdown('SC_main-bar-column', this.value)" style="width: 120px;">
                        ${SC_getBarOptions(SC_dataStore.mainBarForColumn)}
                    </select>
                </div>
                
                <div class="type-selector" style="margin: 0; justify-content: flex-end; width: fit-content; margin-left: auto;">
                    <span class="type-label">No. of Column Types</span>
                    <div class="type-number">
                        <span class="number-badge" id="SC_count">${SC_dataStore.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="SC_addRow()">▲</button>
                            <button class="arrow-btn" onclick="SC_removeRow()">▼</button>
                        </div>
                    </div>
                </div>
                
                <!-- Row 2 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Bar for Lateral Ties:</span>
                    <select class="mixture-dropdown" id="SC_bar-lateral-ties" onchange="SC_updateDropdown('SC_bar-lateral-ties', this.value)" style="width: 120px;">
                        ${SC_getBarOptions(SC_dataStore.barForLateralTies)}
                    </select>
                </div>
                
                <div></div> <!-- Empty cell for spacing -->
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>No.</th>
                            <th>Type</th>
                            <th>No. of Main Bars</th>
                            <th>Column Length (m)</th>
                            <th>Column Width (m)</th>
                            <th>Spacing (mm)</th>
                            <th>Height (m)</th>
                            <th>Clear Cover (mm)</th>
                            <th>Qty</th>
                        </tr>
                    </thead>
                    <tbody id="SC_body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="SC_calculateResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    SC_renderRows();
}

// Render table rows
function SC_renderRows() {
    const tbody = document.getElementById('SC_body');
    if (!tbody) return;

    let html = '';

    for (let rowNum = 1; rowNum <= SC_dataStore.count; rowNum++) {
        const row = SC_dataStore.rows[rowNum];
        if (!row) continue;

        html += '<tr>';
        // Action button
        html += `<td style="text-align: center;">
                    <button class="delete-btn" onclick="SC_deleteRow(${rowNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        // No.
        html += `<td>${rowNum}</td>`;
        // Type
        html += `<td class="footing-type">C${rowNum}</td>`;
        // No. of Main Bars
        html += `<td><input type="text" class="placeholder-input" id="SC_main_${rowNum}" value="${row.mainBars}" placeholder="..." oninput="SC_updateValue(${rowNum}, 'mainBars', this.value)"></td>`;
        // Column Length
        html += `<td><input type="text" class="placeholder-input" id="SC_len_${rowNum}" value="${row.columnLength}" placeholder="..." oninput="SC_updateValue(${rowNum}, 'columnLength', this.value)"></td>`;
        // Column Width
        html += `<td><input type="text" class="placeholder-input" id="SC_wid_${rowNum}" value="${row.columnWidth}" placeholder="..." oninput="SC_updateValue(${rowNum}, 'columnWidth', this.value)"></td>`;
        // Spacing (mm)
        html += `<td><input type="text" class="placeholder-input" id="SC_spacing_${rowNum}" value="${row.spacing}" placeholder="..." oninput="SC_updateValue(${rowNum}, 'spacing', this.value)"></td>`;
        // Height
        html += `<td><input type="text" class="placeholder-input" id="SC_hei_${rowNum}" value="${row.height}" placeholder="..." oninput="SC_updateValue(${rowNum}, 'height', this.value)"></td>`;
        // Clear Cover (mm)
        html += `<td><input type="text" class="placeholder-input" id="SC_cover_${rowNum}" value="${row.clearCover}" placeholder="..." oninput="SC_updateValue(${rowNum}, 'clearCover', this.value)"></td>`;
        // Qty
        html += `<td><input type="text" class="placeholder-input" id="SC_qty_${rowNum}" value="${row.qty}" placeholder="..." oninput="SC_updateValue(${rowNum}, 'qty', this.value)"></td>`;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update dropdown values
function SC_updateDropdown(dropdownId, value) {
    if (dropdownId === 'SC_main-bar-column') {
        SC_dataStore.mainBarForColumn = value;
        console.log('SC: Main Bar for Column updated to:', value);
    } else if (dropdownId === 'SC_bar-lateral-ties') {
        SC_dataStore.barForLateralTies = value;
        console.log('SC: Bar for Lateral Ties updated to:', value);
    }
}

// Update regular input value
function SC_updateValue(rowNum, field, value) {
    if (!SC_dataStore.rows[rowNum]) {
        SC_dataStore.rows[rowNum] = {
            mainBars: '',
            columnLength: '',
            columnWidth: '',
            spacing: '',
            height: '',
            clearCover: '',
            qty: ''
        };
    }
    SC_dataStore.rows[rowNum][field] = value;
    console.log(`SC: Row ${rowNum}, ${field} = ${value}`);
}

// Add a new row
function SC_addRow() {
    if (SC_dataStore.count >= 10) {
        alert('Maximum 10 rows allowed!');
        return;
    }

    const newCount = SC_dataStore.count + 1;
    SC_dataStore.count = newCount;
    SC_dataStore.rows[newCount] = {
        mainBars: '',
        columnLength: '',
        columnWidth: '',
        spacing: '',
        height: '',
        clearCover: '',
        qty: ''
    };

    document.getElementById('SC_count').textContent = newCount;
    SC_renderRows();
}

// Remove the last row
function SC_removeRow() {
    if (SC_dataStore.count <= 1) {
        alert('Minimum 1 row required!');
        return;
    }

    delete SC_dataStore.rows[SC_dataStore.count];
    SC_dataStore.count--;

    document.getElementById('SC_count').textContent = SC_dataStore.count;
    SC_renderRows();
}

// Delete a specific row
function SC_deleteRow(rowNum) {
    if (SC_dataStore.count <= 1) {
        alert('Cannot delete the last row!');
        return;
    }

    const newRows = {};
    let newIndex = 1;
    for (let i = 1; i <= SC_dataStore.count; i++) {
        if (i !== rowNum) {
            newRows[newIndex] = SC_dataStore.rows[i];
            newIndex++;
        }
    }

    SC_dataStore.rows = newRows;
    SC_dataStore.count--;

    document.getElementById('SC_count').textContent = SC_dataStore.count;
    SC_renderRows();
}

// Get price based on bar size from database
function SC_getBarPrice(barSize) {
    // currentPrices indices after database update:
    // index 5 = Steel 10mm
    // index 6 = Steel 12mm  
    // index 7 = Steel 16mm
    // index 8 = #16 GI Tie Wire
    if (barSize === '10mm') return currentPrices[5]?.price || 138;
    if (barSize === '12mm') return currentPrices[6]?.price || 225;
    if (barSize === '16mm') return currentPrices[7]?.price || 327;
    return 0;
}

// Calculate and display results for steel column
function SC_calculateResults() {
    console.log('=== SC: CALCULATING STEEL COLUMN RESULTS ===');

    let totalSteelBarsColumnMain = 0;
    let totalSteelBarsLateralTies = 0;
    let totalTieWire = 0;

    // Get selected bar sizes and prices
    const mainBarSize = SC_dataStore.mainBarForColumn;
    const lateralTiesSize = SC_dataStore.barForLateralTies;

    const mainBarPrice = SC_getBarPrice(mainBarSize);
    const lateralTiesPrice = SC_getBarPrice(lateralTiesSize);
    const tieWirePrice = currentPrices[8]?.price || 62.5; // #16 GI Tie Wire

    console.log(`Main Bar: ${mainBarSize} @ ₱${mainBarPrice}`);
    console.log(`Lateral Ties: ${lateralTiesSize} @ ₱${lateralTiesPrice}`);
    console.log(`Tie Wire Price: ₱${tieWirePrice}/kg`);

    // Validate that we have data
    let hasData = false;
    for (let rowNum = 1; rowNum <= SC_dataStore.count; rowNum++) {
        const row = SC_dataStore.rows[rowNum];
        if (row && row.mainBars && row.columnLength && row.columnWidth &&
            row.spacing && row.height && row.clearCover && row.qty) {
            hasData = true;
            break;
        }
    }

    if (!hasData) {
        alert('Please fill in all required fields for at least one column before calculating.');
        return;
    }

    for (let rowNum = 1; rowNum <= SC_dataStore.count; rowNum++) {
        const row = SC_dataStore.rows[rowNum];

        const mainBars = parseFloat(row.mainBars) || 0;
        const columnLength = parseFloat(row.columnLength) || 0;
        const columnWidth = parseFloat(row.columnWidth) || 0;
        const spacing = parseFloat(row.spacing) || 0;
        const height = parseFloat(row.height) || 0;
        const clearCover = parseFloat(row.clearCover) || 0;
        const qty = parseFloat(row.qty) || 0;

        if (mainBars === 0 || columnLength === 0 || columnWidth === 0 ||
            spacing === 0 || height === 0 || qty === 0) {
            console.log(`Row ${rowNum}: Skipping due to missing values`);
            continue;
        }

        // Steel Bars (Column Main) RESULT
        // Calculate total length of main bars, add 0.3m for development length
        let steelBarsColumnMain = (mainBars * (height + 0.3)) * qty;
        // Convert to number of 6m bars
        steelBarsColumnMain = Math.ceil(steelBarsColumnMain / 6);
        totalSteelBarsColumnMain += steelBarsColumnMain;

        // Steel Bars (Lateral Ties) RESULT
        let steelBarsLateralTies = ((height / spacing) + 1) * (((2 * columnLength) + (2 * columnWidth)) - (4 * (clearCover)) + 0.2);
        steelBarsLateralTies = Math.ceil((steelBarsLateralTies * qty) / 6);
        totalSteelBarsLateralTies += steelBarsLateralTies;

        // #16 GI Tie Wire RESULT
        let tieWire = (((mainBars * ((height / spacing) + 1)) * 0.3) / 53) * qty;
        tieWire = Math.ceil(tieWire);
        totalTieWire += tieWire;

        console.log(`Row ${rowNum}: Main Bars: ${steelBarsColumnMain} pcs, Lateral Ties: ${steelBarsLateralTies} pcs, Tie Wire: ${tieWire} kg`);
    }

    // Calculate costs
    const mainBarsCost = totalSteelBarsColumnMain * mainBarPrice;
    const lateralTiesCost = totalSteelBarsLateralTies * lateralTiesPrice;
    const tieWireCost = totalTieWire * tieWirePrice;
    const overallCost = mainBarsCost + lateralTiesCost + tieWireCost;

    let resultsHTML = `
        <div class="results-section">
            <h2 class="results-title">RESULTS</h2>
            <div class="region-display">
                <strong>Region:</strong> <span>${selectedRegion}</span>
            </div>
            <div class="material-display">
                <strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span>
            </div>
        </div>
    `;

    // Add dropdown selections display
    resultsHTML += `
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Main Bar for Column:</strong> <span>${mainBarSize}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Bar for Lateral Ties:</strong> <span>${lateralTiesSize}</span>
            </div>
        </div>
    `;

    // Materials Required Table
    resultsHTML += `
        <div class="materials-section">
            <h3>Materials Required</h3>
            <div class="table-container">
                <table class="materials-table">
                    <thead>
                        <tr>
                            <th>Material</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Steel Bars (Column Main)</td>
                            <td>${mainBarSize} bar
    
                            <td>${totalSteelBarsColumnMain} pcs
    
                            <td>₱${mainBarPrice.toFixed(2)}
    
                            <td>₱${mainBarsCost.toFixed(2)}
                        </tr>
                        <tr>
                            <td>Steel Bars (Lateral Ties)</td>
                            <td>${lateralTiesSize} bar
    
                            <td>${totalSteelBarsLateralTies} pcs
    
                            <td>₱${lateralTiesPrice.toFixed(2)}
    
                            <td>₱${lateralTiesCost.toFixed(2)}
                        </tr>
                        <tr>
                            <td>#16 GI Tie Wire
    
                            <td>Tie wire
    
                            <td>${totalTieWire} kg
    
                            <td>₱${tieWirePrice.toFixed(2)}
    
                            <td>₱${tieWireCost.toFixed(2)}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Overall Cost
    resultsHTML += `
        <div class="overall-cost" style="background: #eef3f9; padding: 1rem 1.5rem; border-radius: 18px; margin-top: 1.5rem; text-align: right;">
            <strong>Overall Cost:</strong> 
            <span style="color: #2b6c9e; font-size: 1.5rem; margin-left: 1rem;">₱${overallCost.toFixed(2)}</span>
        </div>
    `;

    // Navigation buttons
    resultsHTML += `
        <div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
            <button class="nav-btn" onclick="showPage('page3')">Back</button>
            <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
        </div>
    `;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}





// ----- SPECIFIC TABLE: STEEL BEAM DETAILS -----

// Bar size options for dropdowns - ONLY 10mm, 12mm, 16mm
const beamBarSizeOptions = ['10mm', '12mm', '16mm'];

// Data storage for steel beam
let steelBeamData = {
    count: 1,  // Number of beam types (B1, B2, etc.)
    rows: {
        1: {
            subRows: [
                {
                    length: '',
                    beamWidth: '',
                    beamHeight: '',
                    topExtraBars: '',
                    bottomExtraBars: '',
                    noOfStirrups: '',
                    qty: ''
                }
            ]
        }
    },
    barForTopBars: '10mm',
    barForBottomBars: '10mm',
    barForStirrups: '10mm'
};

// Helper function for bar size options
function SB_getBarOptions(selectedValue) {
    let options = '';
    beamBarSizeOptions.forEach(size => {
        options += `<option value="${size}" ${selectedValue === size ? 'selected' : ''}>${size}</option>`;
    });
    return options;
}

// Render the steel beam table
function SB_renderTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    let html = `
        <div class="page-header">
            <h2>Steel - Beam Details</h2>
            <p>Enter the steel bar specifications for beams</p>
        </div>
        <div class="material-card">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; align-items: center;">
                <!-- Row 1 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Bar for Top Bars:</span>
                    <select class="mixture-dropdown" id="SB_bar-top" onchange="SB_updateDropdown('SB_bar-top', this.value)" style="width: 100px;">
                        ${SB_getBarOptions(steelBeamData.barForTopBars)}
                    </select>
                </div>
                
                <div class="type-selector" style="margin: 0; justify-content: flex-end; width: fit-content; margin-left: auto;">
                    <span class="type-label">No. of Beam Types</span>
                    <div class="type-number">
                        <span class="number-badge" id="SB_count">${steelBeamData.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="SB_addBeamType()">▲</button>
                            <button class="arrow-btn" onclick="SB_removeBeamType()">▼</button>
                        </div>
                    </div>
                </div>
                
                <!-- Row 2 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Bar for Bottom Bars:</span>
                    <select class="mixture-dropdown" id="SB_bar-bottom" onchange="SB_updateDropdown('SB_bar-bottom', this.value)" style="width: 100px;">
                        ${SB_getBarOptions(steelBeamData.barForBottomBars)}
                    </select>
                </div>
                
                <div class="mixture-class-selector" style="margin: 0; width: fit-content; margin-left: auto;">
                    <span class="mixture-label">Bar for Stirrups:</span>
                    <select class="mixture-dropdown" id="SB_bar-stirrup" onchange="SB_updateDropdown('SB_bar-stirrup', this.value)" style="width: 100px;">
                        ${SB_getBarOptions(steelBeamData.barForStirrups)}
                    </select>
                </div>
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>No.</th>
                            <th>Type</th>
                            <th>Length (m)</th>
                            <th>Beam Width (m)</th>
                            <th>Beam Height (m)</th>
                            <th>No. of Top Extra Bars</th>
                            <th>No. of Bottom Extra Bars</th>
                            <th>No. of Stirrups</th>
                            <th>Qty</th>
                        </tr>
                    </thead>
                    <tbody id="SB_body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="SB_calculateResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    SB_renderRows();
}

// Render table rows
function SB_renderRows() {
    const tbody = document.getElementById('SB_body');
    if (!tbody) return;

    let html = '';

    for (let beamType = 1; beamType <= steelBeamData.count; beamType++) {
        const beam = steelBeamData.rows[beamType];
        if (!beam) continue;

        const subRowCount = beam.subRows.length;

        for (let subIdx = 0; subIdx < subRowCount; subIdx++) {
            const row = beam.subRows[subIdx];

            html += '<tr>';

            // Action button
            html += `<td style="text-align: center;">
                        <button class="delete-btn" onclick="SB_deleteSubRow(${beamType}, ${subIdx})">
                            <span class="delete-icon">🗑️</span>
                        </button>
                    </td>`;

            // No. (only show for first sub-row)
            if (subIdx === 0) {
                html += `<td rowspan="${subRowCount}" style="vertical-align: middle; text-align: center;">${beamType}</td>`;
                html += `<td rowspan="${subRowCount}" style="vertical-align: middle;" class="footing-type">B${beamType}`;
            }

            if (subIdx === 0) {
                // Length
                html += `<td><input type="text" class="placeholder-input" id="SB_len_${beamType}_${subIdx}" value="${row.length}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'length', this.value)"></td>`;
                // Beam Width
                html += `<td><input type="text" class="placeholder-input" id="SB_width_${beamType}_${subIdx}" value="${row.beamWidth}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'beamWidth', this.value)"></td>`;
                // Beam Height
                html += `<td><input type="text" class="placeholder-input" id="SB_height_${beamType}_${subIdx}" value="${row.beamHeight}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'beamHeight', this.value)"></td>`;
                // No. of Top Extra Bars
                html += `<td><input type="text" class="placeholder-input" id="SB_top_extra_${beamType}_${subIdx}" value="${row.topExtraBars}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'topExtraBars', this.value)"></td>`;
                // No. of Bottom Extra Bars
                html += `<td><input type="text" class="placeholder-input" id="SB_bottom_extra_${beamType}_${subIdx}" value="${row.bottomExtraBars}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'bottomExtraBars', this.value)"></td>`;
                // No. of Stirrups
                html += `<td><input type="text" class="placeholder-input" id="SB_stirrups_${beamType}_${subIdx}" value="${row.noOfStirrups}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'noOfStirrups', this.value)"></td>`;
                // Qty
                html += `<td><input type="text" class="placeholder-input" id="SB_qty_${beamType}_${subIdx}" value="${row.qty}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'qty', this.value)"></td>`;
            } else {
                // For additional sub-rows
                html += `<td><input type="text" class="placeholder-input" id="SB_len_${beamType}_${subIdx}" value="${row.length}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'length', this.value)"></td>`;
                html += `<td><input type="text" class="placeholder-input" id="SB_width_${beamType}_${subIdx}" value="${row.beamWidth}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'beamWidth', this.value)"></td>`;
                html += `<td><input type="text" class="placeholder-input" id="SB_height_${beamType}_${subIdx}" value="${row.beamHeight}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'beamHeight', this.value)"></td>`;
                html += `<td><input type="text" class="placeholder-input" id="SB_top_extra_${beamType}_${subIdx}" value="${row.topExtraBars}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'topExtraBars', this.value)"></td>`;
                html += `<td><input type="text" class="placeholder-input" id="SB_bottom_extra_${beamType}_${subIdx}" value="${row.bottomExtraBars}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'bottomExtraBars', this.value)"></td>`;
                html += `<td><input type="text" class="placeholder-input" id="SB_stirrups_${beamType}_${subIdx}" value="${row.noOfStirrups}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'noOfStirrups', this.value)"></td>`;
                html += `<td><input type="text" class="placeholder-input" id="SB_qty_${beamType}_${subIdx}" value="${row.qty}" placeholder="..." oninput="SB_updateValue(${beamType}, ${subIdx}, 'qty', this.value)"></td>`;
            }

            html += '</tr>';
        }

        // Add "Add Length" button row for this beam type
        html += '<tr>';
        html += `<td colspan="10" style="text-align: right;">
                    <button class="add-length-btn" onclick="SB_addLengthRow(${beamType})">Add Length</button>
                `;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update dropdown values
function SB_updateDropdown(dropdownId, value) {
    if (dropdownId === 'SB_bar-top') {
        steelBeamData.barForTopBars = value;
        console.log('SB: Bar for Top Bars updated to:', value);
    } else if (dropdownId === 'SB_bar-bottom') {
        steelBeamData.barForBottomBars = value;
        console.log('SB: Bar for Bottom Bars updated to:', value);
    } else if (dropdownId === 'SB_bar-stirrup') {
        steelBeamData.barForStirrups = value;
        console.log('SB: Bar for Stirrups updated to:', value);
    }
}

// Update regular input value
function SB_updateValue(beamType, subIdx, field, value) {
    if (!steelBeamData.rows[beamType]) {
        steelBeamData.rows[beamType] = {
            subRows: [{
                length: '',
                beamWidth: '',
                beamHeight: '',
                topExtraBars: '',
                bottomExtraBars: '',
                noOfStirrups: '',
                qty: ''
            }]
        };
    }
    if (!steelBeamData.rows[beamType].subRows[subIdx]) {
        steelBeamData.rows[beamType].subRows[subIdx] = {
            length: '',
            beamWidth: '',
            beamHeight: '',
            topExtraBars: '',
            bottomExtraBars: '',
            noOfStirrups: '',
            qty: ''
        };
    }
    steelBeamData.rows[beamType].subRows[subIdx][field] = value;
    console.log(`SB: Beam ${beamType}, SubRow ${subIdx}, ${field} = ${value}`);
}

// Add a new beam type (B1, B2, etc.)
function SB_addBeamType() {
    if (steelBeamData.count >= 10) {
        alert('Maximum 10 beam types allowed!');
        return;
    }

    const newCount = steelBeamData.count + 1;
    steelBeamData.count = newCount;
    steelBeamData.rows[newCount] = {
        subRows: [{
            length: '',
            beamWidth: '',
            beamHeight: '',
            topExtraBars: '',
            bottomExtraBars: '',
            noOfStirrups: '',
            qty: ''
        }]
    };

    document.getElementById('SB_count').textContent = newCount;
    SB_renderRows();
}

// Remove the last beam type
function SB_removeBeamType() {
    if (steelBeamData.count <= 1) {
        alert('Minimum 1 beam type required!');
        return;
    }

    delete steelBeamData.rows[steelBeamData.count];
    steelBeamData.count--;

    document.getElementById('SB_count').textContent = steelBeamData.count;
    SB_renderRows();
}

// Add a new length row for a specific beam type
function SB_addLengthRow(beamType) {
    if (!steelBeamData.rows[beamType]) {
        steelBeamData.rows[beamType] = { subRows: [] };
    }

    // Copy values from the last sub-row (or use defaults)
    const lastSubRow = steelBeamData.rows[beamType].subRows[steelBeamData.rows[beamType].subRows.length - 1] || {};
    steelBeamData.rows[beamType].subRows.push({
        length: '',
        beamWidth: lastSubRow.beamWidth || '',
        beamHeight: lastSubRow.beamHeight || '',
        topExtraBars: lastSubRow.topExtraBars || '',
        bottomExtraBars: lastSubRow.bottomExtraBars || '',
        noOfStirrups: lastSubRow.noOfStirrups || '',
        qty: lastSubRow.qty || ''
    });

    SB_renderRows();
}

// Delete a specific sub-row
function SB_deleteSubRow(beamType, subIdx) {
    if (steelBeamData.rows[beamType].subRows.length <= 1) {
        alert('Cannot delete the last length row for this beam type!');
        return;
    }

    steelBeamData.rows[beamType].subRows.splice(subIdx, 1);
    SB_renderRows();
}

// Calculate results
function SB_calculateResults() {
    console.log('=== SB: CALCULATING STEEL BEAM RESULTS ===');

    // Calculate totals
    let totalBar = 0;
    let totalStirrup = 0;
    let totalTieWire = 0;
    let totalCost = 0;

    for (let beamType = 1; beamType <= steelBeamData.count; beamType++) {
        const beam = steelBeamData.rows[beamType];
        if (!beam) continue;

        for (let subIdx = 0; subIdx < beam.subRows.length; subIdx++) {
            const row = beam.subRows[subIdx];
            if (!row) continue;

            const beamLength = parseFloat(row.length) || 0;
            const beamWidth = parseFloat(row.beamWidth) || 0.3;
            const beamHeight = parseFloat(row.beamHeight) || 0.5;
            const topExtraBars = parseFloat(row.topExtraBars) || 2;
            const bottomExtraBars = parseFloat(row.bottomExtraBars) || 2;
            const noOfStirrups = parseFloat(row.noOfStirrups) || 20;
            const qty = parseFloat(row.qty) || 0;

            // Top and Bottom Bars (from dropdowns)
            const topBars = parseFloat(steelBeamData.barForTopBars) || 0;
            const bottomBars = parseFloat(steelBeamData.barForBottomBars) || 0;
            const stirrupBars = parseFloat(steelBeamData.barForStirrups) || 0;


            // MAIN BAR FORMULA
            const mainBar = Math.ceil(4 * beamLength * qty * 1.1);

            // No. of Extra bar
            const noOfTopExtraBar = Math.ceil(topExtraBars * (1 / 2) * beamLength * qty);
            const noOfBottomExtraBar = Math.ceil(bottomExtraBars * (3 / 5) * beamLength * qty);

            // BARS RESULT
            let bar = Math.ceil((mainBar + noOfTopExtraBar + noOfBottomExtraBar) / 6);
            totalBar += bar;

            let stirrups = 0;
            // STIRRUPS FORMULA
            if (stirrupBars == 10) {
                stirrups = 2 * (beamWidth + beamHeight) - 0.32 + 0.15 - 0.12;
            }
            else if (stirrupBars == 12) {
                stirrups = 2 * (beamWidth + beamHeight) - 0.32 + 0.15 - 0.144;
            }

            let stirrup = Math.ceil((noOfStirrups * qty) / (6 / stirrups));
            totalStirrup += stirrup;

            // Tie Wire Formula
            let tieWire = Math.ceil(((4 + topExtraBars + bottomExtraBars) * (noOfStirrups * qty * 0.3)) / 53);
            totalTieWire += tieWire;
        }
    }

    // Get prices from database
    // currentPrices indices:
    // 5 = Steel 10mm, 6 = Steel 12mm, 7 = Steel 16mm, 8 = #16 GI Tie Wire
    const steel10mmPrice = currentPrices[5]?.price || 138;
    const steel12mmPrice = currentPrices[6]?.price || 225;
    const steel16mmPrice = currentPrices[7]?.price || 327;
    const tieWirePrice = currentPrices[8]?.price || 62.5;

    // Helper function to get price - ONLY 10mm, 12mm, 16mm
    function getBarPrice(barSize) {
        if (barSize === '10mm') return steel10mmPrice;
        if (barSize === '12mm') return steel12mmPrice;
        if (barSize === '16mm') return steel16mmPrice;
        return 0;
    }

    const topBarPrice = getBarPrice(steelBeamData.barForTopBars);
    const bottomBarPrice = getBarPrice(steelBeamData.barForBottomBars);
    const stirrupPrice = getBarPrice(steelBeamData.barForStirrups);

    // Calculate actual costs
    const totalBarCost = totalBar * topBarPrice;
    const totalStirrupCost = totalStirrup * stirrupPrice;
    const totalTieWireCost = totalTieWire * tieWirePrice;
    const overallCost = totalBarCost + totalStirrupCost + totalTieWireCost;

    let resultsHTML = `
        <div class="results-section">
            <span><h2 class="results-title">RESULTS</span>
            <div class="region-display">
                <strong>Region:</strong> <span>${selectedRegion}</span>
            </div>
            <div class="material-display">
                <strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span>
            </div>
        </div>
    `;

    // Add dropdown selections display
    resultsHTML += `
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Bar for Top Bars:</strong> <span>${steelBeamData.barForTopBars}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Bar for Bottom Bars:</strong> <span>${steelBeamData.barForBottomBars}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Bar for Stirrups:</strong> <span>${steelBeamData.barForStirrups}</span>
            </div>
        </div>
    `;

    // Materials Required Table
    resultsHTML += `
        <div class="materials-section">
            <h3>Materials Required</h3>
            <div class="table-container">
                <table class="materials-table">
                    <thead>
                        <tr>
                            <th>Material</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Bars (${steelBeamData.barForTopBars})
                            <td>Deformed bar
                            <td>${totalBar} pcs
                            <td>₱${topBarPrice.toFixed(2)}
                            <td>₱${totalBarCost.toFixed(2)}
                        </tr>
                        <tr>
                            <td>Stirrups (${steelBeamData.barForStirrups})
                            <td>Deformed bar
                            <td>${totalStirrup} pcs
                            <td>₱${stirrupPrice.toFixed(2)}
                            <td>₱${totalStirrupCost.toFixed(2)}
                        </tr>
                        <tr>
                            <td>#16 GI Tie Wire
                            <td>Tie wire
                            <td>${totalTieWire} kg
                            <td>₱${tieWirePrice.toFixed(2)}
                            <td>₱${totalTieWireCost.toFixed(2)}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Overall Cost
    resultsHTML += `
        <div class="overall-cost" style="background: #eef3f9; padding: 1rem 1.5rem; border-radius: 18px; margin-top: 1.5rem; text-align: right;">
            <strong>Overall Cost:</strong> 
            <span style="color: #2b6c9e; font-size: 1.5rem; margin-left: 1rem;">₱${overallCost.toFixed(2)}</span>
        </div>
    `;

    // Navigation buttons
    resultsHTML += `
        <div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
            <button class="nav-btn" onclick="showPage('page3')">Back</button>
            <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
        </div>
    `;

    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}














// ----- SPECIFIC TABLE: STEEL SLAB DETAILS -----

// Slab type options
const slabTypeOptions = ['One-way Slab', 'Two-way Slab'];

// Slab rebar size options
const slabRebarOptions = ['10mm', '12mm', '16mm'];

// Bar spacing options
const barSpacingOptions = ['10', '12.5', '15', '17.5', '20', '22.5', '25'];

// Data storage for steel slab
let SS_dataStore = {
    count: 1,
    rows: {
        1: { length: '', width: '', barSpacing: '', qty: '' }
    },
    slabType: 'One-way Slab',
    slabRebar: '10mm'
};

// Helper function for slab type options
function SS_getSlabTypeOptions(selectedValue) {
    let options = '';
    slabTypeOptions.forEach(type => {
        options += `<option value="${type}" ${selectedValue === type ? 'selected' : ''}>${type}</option>`;
    });
    return options;
}

// Helper function for rebar size options
function SS_getRebarOptions(selectedValue) {
    let options = '';
    slabRebarOptions.forEach(size => {
        options += `<option value="${size}" ${selectedValue === size ? 'selected' : ''}>${size}</option>`;
    });
    return options;
}

// Helper function for bar spacing options
function SS_getSpacingOptions(selectedValue) {
    let options = '';
    barSpacingOptions.forEach(spacing => {
        options += `<option value="${spacing}" ${selectedValue === spacing ? 'selected' : ''}>${spacing} cm</option>`;
    });
    return options;
}

// Render the steel slab table
function SS_renderTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    let html = `
        <div class="page-header">
            <h2>Steel - Slab Details</h2>
            <p>Enter the steel bar specifications for slabs</p>
        </div>
        <div class="material-card">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; align-items: center;">
                <!-- Row 1 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Slab Type:</span>
                    <select class="mixture-dropdown" id="SS_slab-type" onchange="SS_updateDropdown('SS_slab-type', this.value)" style="width: 150px;">
                        ${SS_getSlabTypeOptions(SS_dataStore.slabType)}
                    </select>
                </div>
                
                <div></div>
                
                <!-- Row 2 -->
                <div class="mixture-class-selector" style="margin: 0; width: fit-content;">
                    <span class="mixture-label">Slab Rebar:</span>
                    <select class="mixture-dropdown" id="SS_slab-rebar" onchange="SS_updateDropdown('SS_slab-rebar', this.value)" style="width: 100px;">
                        ${SS_getRebarOptions(SS_dataStore.slabRebar)}
                    </select>
                </div>
                
                <div class="type-selector" style="margin: 0; justify-content: flex-end; width: fit-content; margin-left: auto;">
                    <span class="type-label">No. of Slab Types</span>
                    <div class="type-number">
                        <span class="number-badge" id="SS_count">${SS_dataStore.count}</span>
                        <div class="arrow-group">
                            <button class="arrow-btn" onclick="SS_addRow()">▲</button>
                            <button class="arrow-btn" onclick="SS_removeRow()">▼</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>No.</th>
                            <th>Type</th>
                            <th>Length (m)</th>
                            <th>Width (m)</th>
                            <th>Bar Spacing (cm)</th>
                            <th>Qty</th>
                        </tr>
                    </thead>
                    <tbody id="SS_body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="SS_calculateResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    SS_renderRows();
}

// Render table rows
function SS_renderRows() {
    const tbody = document.getElementById('SS_body');
    if (!tbody) return;

    let html = '';

    for (let rowNum = 1; rowNum <= SS_dataStore.count; rowNum++) {
        const row = SS_dataStore.rows[rowNum];
        if (!row) continue;

        html += '<tr>';
        html += `<td style="text-align: center;">
                    <button class="delete-btn" onclick="SS_deleteRow(${rowNum})">
                        <span class="delete-icon">🗑️</span>
                    </button>
                </td>`;
        html += `<td>${rowNum}</td>`;
        html += `<td class="footing-type">S${rowNum}</td>`;
        html += `<td><input type="text" class="placeholder-input" id="SS_len_${rowNum}" value="${row.length}" placeholder="..." oninput="SS_updateValue(${rowNum}, 'length', this.value)"></td>`;
        html += `<td><input type="text" class="placeholder-input" id="SS_wid_${rowNum}" value="${row.width}" placeholder="..." oninput="SS_updateValue(${rowNum}, 'width', this.value)"></td>`;

        // Bar Spacing dropdown
        html += `<td><select class="placeholder-input" id="SS_spacing_${rowNum}" onchange="SS_updateValue(${rowNum}, 'barSpacing', this.value)">`;
        html += `<option value="" ${row.barSpacing === '' ? 'selected' : ''}>Select spacing</option>`;
        barSpacingOptions.forEach(spacing => {
            html += `<option value="${spacing}" ${row.barSpacing === spacing ? 'selected' : ''}>${spacing} cm</option>`;
        });
        html += `</select></td>`;

        html += `<td><input type="text" class="placeholder-input" id="SS_qty_${rowNum}" value="${row.qty}" placeholder="..." oninput="SS_updateValue(${rowNum}, 'qty', this.value)"></td>`;
        html += '</tr>';
    }

    tbody.innerHTML = html;
}

// Update dropdown values
function SS_updateDropdown(dropdownId, value) {
    if (dropdownId === 'SS_slab-type') {
        SS_dataStore.slabType = value;
        console.log('SS: Slab Type updated to:', value);
    } else if (dropdownId === 'SS_slab-rebar') {
        SS_dataStore.slabRebar = value;
        console.log('SS: Slab Rebar updated to:', value);
    }
}

// Update regular input value
function SS_updateValue(rowNum, field, value) {
    if (!SS_dataStore.rows[rowNum]) {
        SS_dataStore.rows[rowNum] = { length: '', width: '', barSpacing: '', qty: '' };
    }
    SS_dataStore.rows[rowNum][field] = value;
    console.log(`SS: Row ${rowNum}, ${field} = ${value}`);
}

// Add a new row
function SS_addRow() {
    if (SS_dataStore.count >= 10) {
        alert('Maximum 10 rows allowed!');
        return;
    }

    const newCount = SS_dataStore.count + 1;
    SS_dataStore.count = newCount;
    SS_dataStore.rows[newCount] = { length: '', width: '', barSpacing: '', qty: '' };

    document.getElementById('SS_count').textContent = newCount;
    SS_renderRows();
}

// Remove the last row
function SS_removeRow() {
    if (SS_dataStore.count <= 4) {
        alert('Minimum 4 rows required!');
        return;
    }

    delete SS_dataStore.rows[SS_dataStore.count];
    SS_dataStore.count--;

    document.getElementById('SS_count').textContent = SS_dataStore.count;
    SS_renderRows();
}

// Delete a specific row
function SS_deleteRow(rowNum) {
    if (SS_dataStore.count <= 4) {
        alert('Cannot delete below minimum 4 rows!');
        return;
    }

    const newRows = {};
    let newIndex = 1;
    for (let i = 1; i <= SS_dataStore.count; i++) {
        if (i !== rowNum) {
            newRows[newIndex] = SS_dataStore.rows[i];
            newIndex++;
        }
    }

    SS_dataStore.rows = newRows;
    SS_dataStore.count--;

    document.getElementById('SS_count').textContent = SS_dataStore.count;
    SS_renderRows();
}

// Calculate results
function SS_calculateResults() {
    console.log('=== SS: CALCULATING STEEL SLAB RESULTS ===');

    // Initialize accumulators
    let totalSpacingResult = 0;
    let totalTieWireResult = 0;

    // Get selected rebar size once
    const rebarSize = SS_dataStore.slabRebar;

    // Loop through all rows and calculate totals
    for (let rowNum = 1; rowNum <= SS_dataStore.count; rowNum++) {
        const row = SS_dataStore.rows[rowNum];
        if (!row) continue;

        const length = parseFloat(row.length) || 0;
        const width = parseFloat(row.width) || 0;
        const spacing = parseFloat(row.barSpacing) || 0;
        const qty = parseFloat(row.qty) || 0;

        if (length === 0 || width === 0 || spacing === 0 || qty === 0) {
            console.log(`Row ${rowNum}: Skipping due to missing values`);
            continue;
        }

        const areaSlab = length * width;
        let spacingResult = 0;
        let tieWireResult = 0;

        // Convert spacing to string for switch comparison
        const spacingStr = spacing.toString();

        if (SS_dataStore.slabType === 'One-way Slab') {
            // Calculate spacing result based on bar spacing
            switch (spacingStr) {
                case '10':
                    spacingResult = areaSlab * 3.764;
                    tieWireResult = areaSlab * 0.474;
                    break;
                case '12.5':
                    spacingResult = areaSlab * 3.062;
                    tieWireResult = areaSlab * 0.316;
                    break;
                case '15':
                    spacingResult = areaSlab * 2.584;
                    tieWireResult = areaSlab * 0.228;
                    break;
                case '17.5':
                    spacingResult = areaSlab * 2.232;
                    tieWireResult = areaSlab * 0.168;
                    break;
                case '20':
                    spacingResult = areaSlab * 1.980;
                    tieWireResult = areaSlab * 0.132;
                    break;
                case '22.5':
                    spacingResult = areaSlab * 1.786;
                    tieWireResult = areaSlab * 0.110;
                    break;
                case '25':
                    spacingResult = areaSlab * 1.627;
                    tieWireResult = areaSlab * 0.089;
                    break;
                default:
                    spacingResult = 0;
                    tieWireResult = 0;
            }
        } else { // Two-way Slab
            switch (spacingStr) {
                case '10':
                    spacingResult = areaSlab * 4.369;
                    tieWireResult = areaSlab * 0.592;
                    break;
                case '12.5':
                    spacingResult = areaSlab * 3.603;
                    tieWireResult = areaSlab * 0.916;
                    break;
                case '15':
                    spacingResult = areaSlab * 3.221;
                    tieWireResult = areaSlab * 0.350;
                    break;
                case '17.5':
                    spacingResult = areaSlab * 2.647;
                    tieWireResult = areaSlab * 0.247;
                    break;
                case '20':
                    spacingResult = areaSlab * 2.360;
                    tieWireResult = areaSlab * 0.174;
                    break;
                case '22.5':
                    spacingResult = areaSlab * 2.168;
                    tieWireResult = areaSlab * 0.168;
                    break;
                case '25':
                    spacingResult = areaSlab * 1.977;
                    tieWireResult = areaSlab * 0.142;
                    break;
                default:
                    spacingResult = 0;
                    tieWireResult = 0;
            }
        }

        // Multiply by quantity and add to totals
        totalSpacingResult += Math.ceil(spacingResult * qty);
        totalTieWireResult += Math.ceil(tieWireResult * qty);
    }

    // Get prices from database (using updated indices)
    // currentPrices indices: 
    // 5 = Steel 10mm, 6 = Steel 12mm, 7 = Steel 16mm, 8 = #16 GI Tie Wire
    const steel10mmPrice = currentPrices[5]?.price || 138;
    const steel12mmPrice = currentPrices[6]?.price || 225;
    const steel16mmPrice = currentPrices[7]?.price || 327;
    const tieWirePrice = currentPrices[8]?.price || 62.5; // #16 GI Tie Wire from database

    // Determine price based on rebar size
    let rebarPrice = 0;
    if (rebarSize === '10mm') rebarPrice = steel10mmPrice;
    else if (rebarSize === '12mm') rebarPrice = steel12mmPrice;
    else if (rebarSize === '16mm') rebarPrice = steel16mmPrice;
    else rebarPrice = steel12mmPrice; // Default fallback

    // Calculate costs
    const rebarCost = totalSpacingResult * rebarPrice;
    const tieWireCost = totalTieWireResult * tieWirePrice;
    const overallCost = rebarCost + tieWireCost;

    let resultsHTML = `
        <div class="results-section">
            <span><h2 class="results-title">RESULTS</span>
            <div class="region-display">
                <strong>Region:</strong> <span>${selectedRegion}</span>
            </div>
            <div class="material-display">
                <strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span>
            </div>
        </div>
    `;

    // Add dropdown selections display
    resultsHTML += `
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Slab Type:</strong> <span>${SS_dataStore.slabType}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Slab Rebar:</strong> <span>${SS_dataStore.slabRebar}</span>
            </div>
        </div>
    `;

    // Materials Required Table
    resultsHTML += `
        <div class="materials-section">
            <h3>Materials Required</h3>
            <div class="table-container">
                <table class="materials-table">
                    <thead>
                        <tr>
                            <th>Material</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>${rebarSize} dia. bar
                            <td>Deformed bar
                            <td>${totalSpacingResult} m
                            <td>₱${rebarPrice.toFixed(2)}
                            <td>₱${rebarCost.toFixed(2)}
                        </tr>
                        <tr>
                            <td>#16 GI Tie Wire
                            <td>Tie wire
                            <td>${totalTieWireResult} kg
                            <td>₱${tieWirePrice.toFixed(2)}
                            <td>₱${tieWireCost.toFixed(2)}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Overall Cost
    resultsHTML += `
        <div class="overall-cost" style="background: #eef3f9; padding: 1rem 1.5rem; border-radius: 18px; margin-top: 1.5rem; text-align: right;">
            <strong>Overall Cost:</strong> 
            <span style="color: #2b6c9e; font-size: 1.5rem; margin-left: 1rem;">₱${overallCost.toFixed(2)}</span>
        </div>
    `;

    // Navigation buttons
    resultsHTML += `
        <div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
            <button class="nav-btn" onclick="showPage('page3')">Back</button>
            <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
        </div>
    `;

    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}



































// ----- SPECIFIC TABLE: STEEL WALL DETAILS -----

// Rebar diameter options
const steelWallRebarOptions = ['10mm', '12mm', '16mm'];

// Vertical reinforcement spacing options
const steelWallVerticalOptions = ['40', '60', '80'];

// Horizontal reinforcement spacing options
const steelWallHorizontalOptions = ['2', '3', '4'];

// Data storage for steel wall (fixed: 2 types, each with 3 rows)
let steelWallData = {
    types: {
        1: {
            exteriorWalls: { length: '', height: '', area: 0 },
            windows1: { length: '', height: '', area: 0 },
            doors1: { length: '', height: '', area: 0 }
        },
        2: {
            interiorWalls: { length: '', height: '', area: 0 },
            doors2: { length: '', height: '', area: 0 }
        }
    },
    rebarDiameter: '10mm',
    verticalSpacing: '40',
    horizontalSpacing: '2'
};

// Helper function for rebar options
function SW_getRebarOptions(selectedValue) {
    let options = '';
    steelWallRebarOptions.forEach(size => {
        options += `<option value="${size}" ${selectedValue === size ? 'selected' : ''}>${size}</option>`;
    });
    return options;
}

// Helper function for vertical spacing options
function SW_getVerticalOptions(selectedValue) {
    let options = '';
    steelWallVerticalOptions.forEach(spacing => {
        options += `<option value="${spacing}" ${selectedValue === spacing ? 'selected' : ''}>${spacing} cm</option>`;
    });
    return options;
}

// Helper function for horizontal spacing options
function SW_getHorizontalOptions(selectedValue) {
    let options = '';
    steelWallHorizontalOptions.forEach(spacing => {
        options += `<option value="${spacing}" ${selectedValue === spacing ? 'selected' : ''}>${spacing}</option>`;
    });
    return options;
}

// Render the steel wall table on page 5
function renderSteelWallTable() {
    const container = document.getElementById('details-card-container');
    if (!container) return;

    const config = getTableConfig('steel-wall');
    let html = generatePageHeader('steel-wall');

    // Add the three dropdowns at the top
    html += `
        <div class="material-card">
            <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; align-items: center;">
                <div class="mixture-class-selector" style="margin: 0;">
                    <span class="mixture-label">Dia. of Rebar:</span>
                    <select class="mixture-dropdown" id="sw-rebar-dia" onchange="updateSteelWallDropdown('sw-rebar-dia', this.value)" style="width: 100px;">
                        ${SW_getRebarOptions(steelWallData.rebarDiameter)}
                    </select>
                </div>
                
                <div class="mixture-class-selector" style="margin: 0;">
                    <span class="mixture-label">Vertical Reinforcement:</span>
                    <select class="mixture-dropdown" id="sw-vertical" onchange="updateSteelWallDropdown('sw-vertical', this.value)" style="width: 100px;">
                        ${SW_getVerticalOptions(steelWallData.verticalSpacing)}
                    </select>
                </div>
                
                <div class="mixture-class-selector" style="margin: 0;">
                    <span class="mixture-label">Horizontal Reinforcement:</span>
                    <select class="mixture-dropdown" id="sw-horizontal" onchange="updateSteelWallDropdown('sw-horizontal', this.value)" style="width: 100px;">
                        ${SW_getHorizontalOptions(steelWallData.horizontalSpacing)}
                    </select>
                </div>
            </div>
            
            <div class="table-container">
                <table class="footing-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>No.</th>
                            <th>Type</th>
                            <th>Length (m)</th>
                            <th>Height (m)</th>
                            <th>Area (m²)</th>
                        </tr>
                    </thead>
                    <tbody id="steel-wall-body"></tbody>
                </table>
            </div>
        </div>
        
        <div class="page-navigation" style="justify-content: center;">
            <button class="nav-btn" onclick="calculateSteelWallResults()">Calculate</button>
        </div>
    `;

    container.innerHTML = html;
    renderSteelWallRows();
}

function renderSteelWallRows() {
    const tbody = document.getElementById('steel-wall-body');
    if (!tbody) return;

    let html = '';

    // TYPE 1: Exterior Walls, Windows, Doors (3 rows)
    const type1 = steelWallData.types[1];

    // EXTERIOR WALLS ROW (Type 1)
    html += '<tr>';
    html += `<td rowspan="3" style="vertical-align: middle; text-align: center;">
                <button class="clear-btn" onclick="clearSteelWallType(1)">
                    <span class="clear-icon">🗑️</span>
                </button>
            </td>`;
    html += `<td rowspan="3" style="vertical-align: middle; text-align: center;">1</span>`;
    html += `<td class="footing-type">Exterior Walls</span>`;
    html += `<td><input type="text" class="placeholder-input" id="sw-ext-len" value="${type1.exteriorWalls.length}" placeholder="..." oninput="updateSteelWallValue(1, 'exteriorWalls', 'length', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="sw-ext-hei" value="${type1.exteriorWalls.height}" placeholder="..." oninput="updateSteelWallValue(1, 'exteriorWalls', 'height', this.value)">`;
    // Area as display-only cell
    html += `<td class="total-volume-cell" id="sw-ext-area">${type1.exteriorWalls.area.toFixed(2)}`;
    html += '</tr>';

    // WINDOWS ROW (Type 1)
    html += '<tr>';
    html += `<td class="footing-type">Windows</span>`;
    html += `<td><input type="text" class="placeholder-input" id="sw-win1-len" value="${type1.windows1.length}" placeholder="..." oninput="updateSteelWallValue(1, 'windows1', 'length', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="sw-win1-hei" value="${type1.windows1.height}" placeholder="..." oninput="updateSteelWallValue(1, 'windows1', 'height', this.value)">`;
    // Area as display-only cell
    html += `<td class="total-volume-cell" id="sw-win1-area">${type1.windows1.area.toFixed(2)}`;
    html += '</tr>';

    // DOORS ROW (Type 1)
    html += '<tr>';
    html += `<td class="footing-type">Doors</span>`;
    html += `<td><input type="text" class="placeholder-input" id="sw-door1-len" value="${type1.doors1.length}" placeholder="..." oninput="updateSteelWallValue(1, 'doors1', 'length', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="sw-door1-hei" value="${type1.doors1.height}" placeholder="..." oninput="updateSteelWallValue(1, 'doors1', 'height', this.value)">`;
    // Area as display-only cell
    html += `<td class="total-volume-cell" id="sw-door1-area">${type1.doors1.area.toFixed(2)}`;
    html += '</tr>';

    // Spacer row between Type 1 and Type 2
    html += '<tr style="height: 10px;"><td colspan="6" style="background: transparent; border: none; box-shadow: none;"></tr>';

    // TYPE 2: Interior Walls + Doors only (2 rows)
    const type2 = steelWallData.types[2];

    // INTERIOR WALLS ROW (Type 2)
    html += '<tr>';
    html += `<td rowspan="2" style="vertical-align: middle; text-align: center;">
                <button class="clear-btn" onclick="clearSteelWallType(2)">
                    <span class="clear-icon">🗑️</span>
                </button>
            </td>`;
    html += `<td rowspan="2" style="vertical-align: middle; text-align: center;">2</span>`;
    html += `<td class="footing-type">Interior Walls</span>`;
    html += `<td><input type="text" class="placeholder-input" id="sw-int-len" value="${type2.interiorWalls.length}" placeholder="..." oninput="updateSteelWallValue(2, 'interiorWalls', 'length', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="sw-int-hei" value="${type2.interiorWalls.height}" placeholder="..." oninput="updateSteelWallValue(2, 'interiorWalls', 'height', this.value)">`;
    // Area as display-only cell
    html += `<td class="total-volume-cell" id="sw-int-area">${type2.interiorWalls.area.toFixed(2)}`;
    html += '</tr>';

    // DOORS ROW (Type 2)
    html += '<tr>';
    html += `<td class="footing-type">Doors</span>`;
    html += `<td><input type="text" class="placeholder-input" id="sw-door2-len" value="${type2.doors2.length}" placeholder="..." oninput="updateSteelWallValue(2, 'doors2', 'length', this.value)">`;
    html += `<td><input type="text" class="placeholder-input" id="sw-door2-hei" value="${type2.doors2.height}" placeholder="..." oninput="updateSteelWallValue(2, 'doors2', 'height', this.value)">`;
    // Area as display-only cell
    html += `<td class="total-volume-cell" id="sw-door2-area">${type2.doors2.area.toFixed(2)}`;
    html += '</table>';

    tbody.innerHTML = html;
}

// Update dropdown values
function updateSteelWallDropdown(dropdownId, value) {
    if (dropdownId === 'sw-rebar-dia') {
        steelWallData.rebarDiameter = value;
        console.log('Steel Wall: Rebar Diameter updated to:', value);
    } else if (dropdownId === 'sw-vertical') {
        steelWallData.verticalSpacing = value;
        console.log('Steel Wall: Vertical Spacing updated to:', value);
    } else if (dropdownId === 'sw-horizontal') {
        steelWallData.horizontalSpacing = value;
        console.log('Steel Wall: Horizontal Spacing updated to:', value);
    }
}

// Update a value in steel wall data (for length/height)
function updateSteelWallValue(typeNum, itemType, field, value) {
    if (!steelWallData.types[typeNum]) {
        if (typeNum === 1) {
            steelWallData.types[1] = {
                exteriorWalls: { length: '', height: '', area: 0 },
                windows1: { length: '', height: '', area: 0 },
                doors1: { length: '', height: '', area: 0 }
            };
        } else {
            steelWallData.types[2] = {
                interiorWalls: { length: '', height: '', area: 0 },
                doors2: { length: '', height: '', area: 0 }
            };
        }
    }

    steelWallData.types[typeNum][itemType][field] = value;

    // Auto-calculate area when length or height changes
    const length = parseFloat(steelWallData.types[typeNum][itemType].length) || 0;
    const height = parseFloat(steelWallData.types[typeNum][itemType].height) || 0;
    const area = length * height;
    steelWallData.types[typeNum][itemType].area = area;

    // Update area display cell
    const areaMap = {
        1: {
            exteriorWalls: 'sw-ext-area',
            windows1: 'sw-win1-area',
            doors1: 'sw-door1-area'
        },
        2: {
            interiorWalls: 'sw-int-area',
            doors2: 'sw-door2-area'
        }
    };

    const areaId = areaMap[typeNum]?.[itemType];
    if (areaId) {
        const areaCell = document.getElementById(areaId);
        if (areaCell) areaCell.textContent = area.toFixed(2);
    }

    console.log(`Steel Wall: Type ${typeNum}, ${itemType}, ${field} = ${value}`);
}

// Clear all inputs for a specific type
function clearSteelWallType(typeNum) {
    if (typeNum === 1) {
        steelWallData.types[1] = {
            exteriorWalls: { length: '', height: '', area: 0 },
            windows1: { length: '', height: '', area: 0 },
            doors1: { length: '', height: '', area: 0 }
        };

        // Clear input fields visually
        document.getElementById('sw-ext-len').value = '';
        document.getElementById('sw-ext-hei').value = '';
        document.getElementById('sw-ext-area').textContent = '0.00';
        document.getElementById('sw-win1-len').value = '';
        document.getElementById('sw-win1-hei').value = '';
        document.getElementById('sw-win1-area').textContent = '0.00';
        document.getElementById('sw-door1-len').value = '';
        document.getElementById('sw-door1-hei').value = '';
        document.getElementById('sw-door1-area').textContent = '0.00';

    } else if (typeNum === 2) {
        steelWallData.types[2] = {
            interiorWalls: { length: '', height: '', area: 0 },
            doors2: { length: '', height: '', area: 0 }
        };

        // Clear input fields visually
        document.getElementById('sw-int-len').value = '';
        document.getElementById('sw-int-hei').value = '';
        document.getElementById('sw-int-area').textContent = '0.00';
        document.getElementById('sw-door2-len').value = '';
        document.getElementById('sw-door2-hei').value = '';
        document.getElementById('sw-door2-area').textContent = '0.00';
    }

    console.log(`Steel Wall: Cleared type ${typeNum}`);
}

// Calculate and display results for steel wall
function calculateSteelWallResults() {
    console.log('=== CALCULATING STEEL WALL RESULTS ===');

    // Get values from dropdowns
    const rebarSize = steelWallData.rebarDiameter;
    const verticalSpacing = parseFloat(steelWallData.verticalSpacing) || 40;
    const horizontalSpacing = parseFloat(steelWallData.horizontalSpacing) || 2;

    // Type 1: Exterior
    const type1 = steelWallData.types[1];
    const exteriorArea = parseFloat(type1.exteriorWalls.area) || 0;
    const windows1Area = parseFloat(type1.windows1.area) || 0;
    const doors1Area = parseFloat(type1.doors1.area) || 0;
    //const netExteriorArea = exteriorArea - (windows1Area + doors1Area);
    const netExteriorArea = exteriorArea;

    // Type 2: Interior
    const type2 = steelWallData.types[2];
    const interiorArea = parseFloat(type2.interiorWalls.area) || 0;
    const doors2Area = parseFloat(type2.doors2.area) || 0;
    //const netInteriorArea = interiorArea - doors2Area;
    const netInteriorArea = interiorArea;

    const totalNetArea = netExteriorArea + netInteriorArea;

    // Get prices from database (using updated indices)
    // currentPrices indices: 
    // 5 = Steel 10mm, 6 = Steel 12mm, 7 = Steel 16mm, 8 = #16 GI Tie Wire
    const steel10mmPrice = currentPrices[5]?.price || 138;
    const steel12mmPrice = currentPrices[6]?.price || 225;
    const steel16mmPrice = currentPrices[7]?.price || 327;
    const tieWirePrice = currentPrices[8]?.price || 62.5; // #16 GI Tie Wire from database

    // Determine price based on rebar size
    let rebarPrice = 0;
    if (rebarSize === '10mm') rebarPrice = steel10mmPrice;
    else if (rebarSize === '12mm') rebarPrice = steel12mmPrice;
    else if (rebarSize === '16mm') rebarPrice = steel16mmPrice;
    else rebarPrice = steel12mmPrice; // Default fallback

    // STEEL FORMULA
    // Exterior Formula
    let areaVSpacing = 0;
    let areaHSpacing = 0;

    if (verticalSpacing == 40) {
        areaVSpacing = netExteriorArea * 2.93;
    } else if (verticalSpacing == 60) {
        areaVSpacing = netExteriorArea * 2.13;
    } else if (verticalSpacing == 80) {
        areaVSpacing = netExteriorArea * 1.6;
    }

    if (horizontalSpacing == 2) {
        areaHSpacing = netExteriorArea * 3.3;
    } else if (horizontalSpacing == 3) {
        areaHSpacing = netExteriorArea * 2.15;
    } else if (horizontalSpacing == 4) {
        areaHSpacing = netExteriorArea * 1.72;
    }

    //Exterior Windows
    let extWindowVS = 0;
    let extWindowHS = 0;
    let totalExtWindow = 0;
    if (verticalSpacing == 40) {
        extWindowVS = windows1Area * 2.93;
    } else if (verticalSpacing == 60) {
        extWindowVS = windows1Area * 2.13;
    } else if (verticalSpacing == 80) {
        extWindowVS = windows1Area * 1.6;
    }

    if (horizontalSpacing == 2) {
        extWindowHS = windows1Area * 3.3;
    } else if (horizontalSpacing == 3) {
        extWindowHS = windows1Area * 2.15;
    } else if (horizontalSpacing == 4) {
        extWindowHS = windows1Area * 1.72;
    }

    //Exterior Doors
    let extDoorVS = 0;
    let extDoorHS = 0;
    let totalExtDoor = 0;
    if (verticalSpacing == 40) {
        extDoorVS = doors1Area * 2.93;
    } else if (verticalSpacing == 60) {
        extDoorVS = doors1Area * 2.13;
    } else if (verticalSpacing == 80) {
        extDoorVS = doors1Area * 1.6;
    }

    if (horizontalSpacing == 2) {
        extDoorHS = doors1Area * 3.3;
    } else if (horizontalSpacing == 3) {
        extDoorHS = doors1Area * 2.15;
    } else if (horizontalSpacing == 4) {
        extDoorHS = doors1Area * 1.72;
    }

    totalExtWindow = extWindowVS + extWindowHS;
    totalExtDoor = extDoorVS + extDoorHS;
    let extTotalSpacing = Math.ceil((areaVSpacing + areaHSpacing - totalExtWindow - totalExtDoor) / 6);


    // Interior Formula
    areaVSpacing = 0;
    areaHSpacing = 0;

    if (verticalSpacing == 40) {
        areaVSpacing = netInteriorArea * 2.93;
    } else if (verticalSpacing == 60) {
        areaVSpacing = netInteriorArea * 2.13;
    } else if (verticalSpacing == 80) {
        areaVSpacing = netInteriorArea * 1.6;
    }

    if (horizontalSpacing == 2) {
        areaHSpacing = netInteriorArea * 3.3;
    } else if (horizontalSpacing == 3) {
        areaHSpacing = netInteriorArea * 2.15;
    } else if (horizontalSpacing == 4) {
        areaHSpacing = netInteriorArea * 1.72;
    }

    // Interior Doors
    let intDoorVS = 0;
    let intDoorHS = 0;
    let totalIntDoor = 0;
    if (verticalSpacing == 40) {
        intDoorVS = doors2Area * 2.93;
    } else if (verticalSpacing == 60) {
        intDoorVS = doors2Area * 2.13;
    } else if (verticalSpacing == 80) {
        intDoorVS = doors2Area * 1.6;
    }

    if (horizontalSpacing == 2) {
        intDoorHS = doors2Area * 3.3;
    } else if (horizontalSpacing == 3) {
        intDoorHS = doors2Area * 2.15;
    } else if (horizontalSpacing == 4) {
        intDoorHS = doors2Area * 1.72;
    }

    totalIntDoor = intDoorVS + intDoorHS;

    let intTotalSpacing = Math.ceil((areaVSpacing + areaHSpacing - totalIntDoor) / 6);


    // mm dia. bar RESULT
    let totalSpacing = extTotalSpacing + intTotalSpacing;


    // TIE WIRE FORMULA (using #16 GI Tie Wire)
    let areaTieWire = 0;
    let values1 = [0.065, 0.047, 0.029];    // horizontalSpacing 2
    let values2 = [0.044, 0.032, 0.024];    // horizontalSpacing 3
    let values3 = [0.033, 0.024, 0.018];    // horizontalSpacing 4

    if (verticalSpacing == 40) {
        if (horizontalSpacing == 2) {
            areaTieWire = totalNetArea * values1[0];
        } else if (horizontalSpacing == 3) {
            areaTieWire = totalNetArea * values1[1];
        } else if (horizontalSpacing == 4) {
            areaTieWire = totalNetArea * values1[2];
        }
    } else if (verticalSpacing == 60) {
        if (horizontalSpacing == 2) {
            areaTieWire = totalNetArea * values2[0];
        } else if (horizontalSpacing == 3) {
            areaTieWire = totalNetArea * values2[1];
        } else if (horizontalSpacing == 4) {
            areaTieWire = totalNetArea * values2[2];
        }
    } else if (verticalSpacing == 80) {
        if (horizontalSpacing == 2) {
            areaTieWire = totalNetArea * values3[0];
        } else if (horizontalSpacing == 3) {
            areaTieWire = totalNetArea * values3[1];
        } else if (horizontalSpacing == 4) {
            areaTieWire = totalNetArea * values3[2];
        }
    }
    areaTieWire = Math.ceil(areaTieWire);

    // Calculate costs
    const totalRebarCost = totalSpacing * rebarPrice;
    const totalTieWireCost = areaTieWire * tieWirePrice;
    const overallCost = totalRebarCost + totalTieWireCost;

    let resultsHTML = '<div class="results-section"><span><h2 class="results-title">RESULTS</span>';
    resultsHTML += `<div class="region-display"><strong>Region:</strong> <span>${selectedRegion}</span></div>`;
    resultsHTML += `<div class="material-display"><strong>Material Type:</strong> <span>${selectedMaterial.toUpperCase()}</span></div>`;
    resultsHTML += `</div>`;

    // Add dropdown selections display
    resultsHTML += `
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Dia. of Rebar:</strong> <span>${steelWallData.rebarDiameter}</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Vertical Reinforcement:</strong> <span>${steelWallData.verticalSpacing} cm</span>
            </div>
            <div class="material-display" style="background: #4a5b66; margin: 0;">
                <strong>Horizontal Reinforcement:</strong> <span>${steelWallData.horizontalSpacing}</span>
            </div>
        </div>
    `;

    // Materials Required Table
    resultsHTML += `
        <div class="materials-section">
            <h3>Materials Required</h3>
            <div class="table-container">
                <table class="materials-table">
                    <thead>
                        <tr>
                            <th>Material</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>${rebarSize} dia. bar
    
                            <td>Deformed bar
    
                            <td>${totalSpacing} pcs
    
                            <td>₱${rebarPrice.toFixed(2)}
    
                            <td>₱${totalRebarCost.toFixed(2)}
                        </tr>
                        <tr>
                            <td>#16 GI Tie Wire
    
                            <td>Tie wire
    
                            <td>${areaTieWire} kg
    
                            <td>₱${tieWirePrice.toFixed(2)}
    
                            <td>₱${totalTieWireCost.toFixed(2)}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Overall Cost
    resultsHTML += `
        <div class="overall-cost" style="background: #eef3f9; padding: 1rem 1.5rem; border-radius: 18px; margin-top: 1.5rem; text-align: right;">
            <strong>Overall Cost:</strong> 
            <span style="color: #2b6c9e; font-size: 1.5rem; margin-left: 1rem;">₱${overallCost.toFixed(2)}</span>
        </div>
    `;

    // Navigation buttons
    resultsHTML += `
        <div class="page-navigation" style="justify-content: space-between; margin-top: 2rem;">
            <button class="nav-btn" onclick="showPage('page3')">Back</button>
            <button class="nav-btn" onclick="showPage('page5')">Calculate Again</button>
        </div>
    `;

    resultsHTML += `</div>`;

    const resultsContainer = document.getElementById('page6-results-container');
    if (resultsContainer) {
        resultsContainer.innerHTML = resultsHTML;
    }

    showPage('page6');
}










// ============================================================
// PAGE 4: SELECT DETAIL TYPE (updated to handle all tables)
// ============================================================

function selectDetail(detailType) {
    selectedDetail = detailType;
    console.log('Detail selected:', detailType);

    const config = getTableConfig(detailType);

    if (detailType === 'concrete-footing') {
        renderConcreteFootingTable();
        showPage('page5');
    } else if (detailType === 'concrete-column') {
        renderConcreteColumnTable();
        showPage('page5');
    } else if (detailType === 'concrete-beam') {
        renderConcreteBeamTable();
        showPage('page5');
    } else if (detailType === 'concrete-slab') {
        renderConcreteSlabTable();
        showPage('page5');
    } else if (detailType === 'masonry-wall') {
        renderMasonryWallTable();
        showPage('page5');
    } else if (detailType === 'steel-footing') {
        SF_renderTable();
        showPage('page5');
    } else if (detailType === 'steel-column') {
        SC_renderTable();
        showPage('page5');
    } else if (detailType === 'steel-beam') {
        SB_renderTable();
        showPage('page5');
    }


    else if (detailType === 'steel-slab') {
        SS_renderTable();
        showPage('page5');
    } else if (detailType === 'steel-wall') {
        renderSteelWallTable();
        showPage('page5');
    } else {
        alert(`Selected: ${detailType}\n\n${config.title}\n${config.description}\n\nThis table is not yet implemented.\n\nRegion: ${selectedRegion}\nMaterial: ${selectedMaterial}`);
    }
}

// ============================================================
// PAGE 6: RESULTS PAGE
// ============================================================

// Page 6 is already in HTML - just need the container

// ============================================================
// HOME BUTTON
// ============================================================

function goHome() {
    selectedRegion = '';
    selectedRegionId = null;
    selectedMaterial = '';
    selectedDetail = '';
    currentPrices = null;

    // Reset concrete footing data
    concreteFootingData = {
        count: 1,
        pairs: {
            1: {
                footing: { length: '', width: '', height: '', qty: '' },
                column: { length: '', width: '', height: '', qty: '' }
            }
        },
        mixtureClass: 'A'
    };

    showPage('page1');
}

// ============================================================
// INITIALIZATION
// ============================================================

document.addEventListener('DOMContentLoaded', async function () {
    console.log('App initialized');

    const dbConnected = await testDatabaseConnection();
    if (dbConnected) {
        console.log('✅ Database connection successful');
    } else {
        console.warn('⚠️ Database connection failed');
    }

    showPage('page1');

    const homeBtn = document.querySelector('.home-btn');
    if (homeBtn) {
        homeBtn.addEventListener('click', goHome);
    }
});

// Make functions globally available
window.showPage = showPage;
window.selectRegion = selectRegion;
window.selectMaterial = selectMaterial;
window.selectDetail = selectDetail;
window.goHome = goHome;

//CONCRETE FOOTING DETAILS
window.addConcreteFootingPair = addConcreteFootingPair;
window.removeConcreteFootingPair = removeConcreteFootingPair;
window.deleteConcreteFootingPair = deleteConcreteFootingPair;
window.updateConcreteFootingValue = updateConcreteFootingValue;
window.updateConcreteFootingMixtureClass = updateConcreteFootingMixtureClass;
window.calculateConcreteFootingResults = calculateConcreteFootingResults;

//CONCRETE COLUMN DETAILS
window.addConcreteSlabRow = addConcreteSlabRow;
window.removeConcreteSlabRow = removeConcreteSlabRow;
window.deleteConcreteSlabRow = deleteConcreteSlabRow;
window.updateConcreteSlabValue = updateConcreteSlabValue;
window.updateConcreteSlabMixtureClass = updateConcreteSlabMixtureClass;
window.calculateConcreteSlabResults = calculateConcreteSlabResults;

//CONCRETE BEAM DETAILS
window.addConcreteBeamRow = addConcreteBeamRow;
window.removeConcreteBeamRow = removeConcreteBeamRow;
window.deleteConcreteBeamRow = deleteConcreteBeamRow;
window.updateConcreteBeamValue = updateConcreteBeamValue;
window.updateConcreteBeamMixtureClass = updateConcreteBeamMixtureClass;
window.calculateConcreteBeamResults = calculateConcreteBeamResults;

//CONCRETE SLAB DETAILS
window.addConcreteSlabRow = addConcreteSlabRow;
window.removeConcreteSlabRow = removeConcreteSlabRow;
window.deleteConcreteSlabRow = deleteConcreteSlabRow;
window.updateConcreteSlabValue = updateConcreteSlabValue;
window.updateConcreteSlabMixtureClass = updateConcreteSlabMixtureClass;
window.calculateConcreteSlabResults = calculateConcreteSlabResults;

//MASONRY WALL DETAILS
window.updateMasonryWallValue = updateMasonryWallValue;
window.updateMasonryWallDropdown = updateMasonryWallDropdown;
window.clearMasonryType = clearMasonryType;
window.calculateMasonryWallResults = calculateMasonryWallResults;

//STEEL FOOTING DETAILS (all prefixed with SF_)
window.SF_renderTable = SF_renderTable;
window.SF_addPair = SF_addPair;
window.SF_removePair = SF_removePair;
window.SF_deletePair = SF_deletePair;
window.SF_updateValue = SF_updateValue;
window.SF_updateDropdown = SF_updateDropdown;
window.SF_calculateResults = SF_calculateResults;

//STEEL COLUMN DETAILS
window.SC_addRow = SC_addRow;
window.SC_removeRow = SC_removeRow;
window.SC_deleteRow = SC_deleteRow;
window.SC_updateValue = SC_updateValue;
window.SC_calculateResults = SC_calculateResults;

//STEEL BEAM DETAILS
window.SB_renderTable = SB_renderTable;
window.SB_addBeamType = SB_addBeamType;
window.SB_removeBeamType = SB_removeBeamType;
window.SB_addLengthRow = SB_addLengthRow;
window.SB_deleteSubRow = SB_deleteSubRow;
window.SB_updateValue = SB_updateValue;
window.SB_updateDropdown = SB_updateDropdown;
window.SB_calculateResults = SB_calculateResults;

//STEEL SLAB DETAILS
window.SS_renderTable = SS_renderTable;
window.SS_addRow = SS_addRow;
window.SS_removeRow = SS_removeRow;
window.SS_deleteRow = SS_deleteRow;
window.SS_updateValue = SS_updateValue;
window.SS_updateDropdown = SS_updateDropdown;
window.SS_calculateResults = SS_calculateResults;

//STEEL WALL DETAILS
window.renderSteelWallTable = renderSteelWallTable;
window.updateSteelWallDropdown = updateSteelWallDropdown;
window.updateSteelWallValue = updateSteelWallValue;
window.updateSteelWallArea = updateSteelWallArea;
window.clearSteelWallType = clearSteelWallType;
window.calculateSteelWallResults = calculateSteelWallResults;



