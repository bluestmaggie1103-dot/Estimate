// ===== DATABASE FUNCTIONS =====
async function fetchRegionPrices(regionId) {
    try {
        const response = await fetch(`/api/prices/${regionId}`);
        const prices = await response.json();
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

// Map region names to IDs
function getRegionId(regionName) {
    const regionMap = {
        'Luzon': 1,
        'NCR': 2,
        'Visayas': 3,
        'Mindanao': 4
    };
    return regionMap[regionName] || 1;
}

// ===== PAGE NAVIGATION =====
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active-page');
    });
    document.getElementById(pageId).classList.add('active-page');
}

// Store selected values and table data
let selectedRegion = '';
let selectedMaterial = '';
let selectedDetail = '';

// Store table data to preserve inputs
let tableData = {};

// ===== MIN/MAX CONSTRAINTS FOR EACH TABLE TYPE =====
const tableConstraints = {
    'concrete-footing': { min: 1, max: 5 },
    'concrete-column': { min: 1, max: 5 },
    'concrete-beam': { min: 1, max: 5 },
    'concrete-slab': { min: 4, max: 10 },
    'masonry-wall': { min: 4, max: 10 },
    'masonry-doors-windows': { min: 1, max: 10 },
    'steel-footing': { min: 1, max: 5 },
    'steel-column': { min: 1, max: 5 },
    'steel-beam': { min: 1, max: 5 },
    'steel-slab': { min: 4, max: 10 },
    'steel-wall': { min: 4, max: 10 },
    'concrete-column-for-footing': { min: 1, max: 5 }
};

// ===== TABLE CONFIGURATIONS =====
const tableConfigs = {
    'concrete-footing': {
        marker: '(A)',
        title: 'FOOTING DETAILS',
        headers: '<th>Type</th><th>Length (M)</th><th>Width (M)</th><th>Thickness (M)</th><th>no. of Footings (pcs)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Length (M)', 'Width (M)', 'Thickness (M)', 'No. of Footings', 'Sum'],
        hasMixtureClass: true,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'concrete-column': {
        marker: '(B)',
        title: 'COLUMN DETAILS',
        headers: '<th>Type</th><th>Length (M)</th><th>Width (M)</th><th>Height (M)</th><th>no. of Columns (pcs)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Length (M)', 'Width (M)', 'Height (M)', 'No. of Columns', 'Sum'],
        hasMixtureClass: true,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'concrete-column-for-footing': {
        marker: '(B)',
        title: 'COLUMN DETAILS (for footing)',
        headers: '<th>Type</th><th>Length (M)</th><th>Width (M)</th><th>Height (M)</th><th>no. of Columns (pcs)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Length (M)', 'Width (M)', 'Height (M)', 'No. of Columns', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'concrete-beam': {
        marker: '(C)',
        title: 'BEAM DETAILS',
        headers: '<th>Type</th><th>Base (M)</th><th>Depth (M)</th><th>Length (M)</th><th>no. of Beams (pcs)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Base (M)', 'Depth (M)', 'Length (M)', 'No. of Beams', 'Sum'],
        hasMixtureClass: true,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'concrete-slab': {
        marker: '(D)',
        title: 'SLAB DETAILS',
        headers: '<th>Type</th><th>Length (M)</th><th>Width (M)</th><th>Thickness (M)</th><th>no. of Slabs (pcs)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Length (M)', 'Width (M)', 'Thickness (M)', 'No. of Slabs', 'Sum'],
        hasMixtureClass: true,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'masonry-wall': {
        marker: '(M)',
        title: 'WALL DETAILS',
        headers: '<th>Type</th><th>Length (m)</th><th>Height (m)</th><th>No. of Walls (pcs)</th><th>Action</th>',
        columnCount: 3,
        resultColumns: ['Type', 'Length (m)', 'Height (m)', 'No. of Walls', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'masonry-doors-windows': {
        marker: '(N)',
        title: 'DOORS AND WINDOWS',
        headers: '<th>Type</th><th>Width (m)</th><th>Height (m)</th><th>Quantity (pcs)</th><th>Action</th>',
        columnCount: 3,
        resultColumns: ['Type', 'Width (m)', 'Height (m)', 'Quantity', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'steel-footing': {
        marker: '(A)',
        title: 'FOOTING DETAILS',
        headers: '<th>Type</th><th>No. of Bars in L (pcs)</th><th>No. of Bars in W (pcs)</th><th>No. of Footings (pcs)</th><th></th><th>Action</th>',
        columnCount: 3,
        resultColumns: ['Type', 'Bars in L', 'Bars in W', 'No. of Footings', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'steel-column': {
        marker: '(B)',
        title: 'COLUMN DETAILS',
        headers: '<th>Type</th><th>No. of Vertical Bars (pcs)</th><th>No. of Lateral Ties (pcs)</th><th>No. of Columns (pcs)</th><th>Height (m)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Vertical Bars', 'Lateral Ties', 'No. of Columns', 'Height (m)', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'steel-beam': {
        marker: '(C)',
        title: 'BEAM DETAILS',
        headers: '<th>Type</th><th>No. of Steel Bars (pcs)</th><th>No. of Bottom Bars (pcs)</th><th>No. of Stirrups (pcs)</th><th>Overall Length (m)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Steel Bars', 'Bottom Bars', 'Stirrups', 'Length (m)', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'steel-slab': {
        marker: '(D)',
        title: 'SLAB DETAILS',
        headers: '<th>Type</th><th>No. of Top Bars (pcs)</th><th>Bar Spacing (cm)</th><th>No. of Slabs (pcs)</th><th></th><th>Action</th>',
        columnCount: 3,
        resultColumns: ['Type', 'Top Bars', 'Bar Spacing', 'No. of Slabs', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    },
    'steel-wall': {
        marker: '(E)',
        title: 'WALL DETAILS',
        headers: '<th>Type</th><th>Vertical Spacing (cm)</th><th>Length of Vertical (m)</th><th>Spacing Layer</th><th>Length of Horizontal (m)</th><th>Action</th>',
        columnCount: 4,
        resultColumns: ['Type', 'Vertical Spacing', 'Vertical Length', 'Spacing Layer', 'Horizontal Length', 'Sum'],
        hasMixtureClass: false,
        calculateSum: (row) => {
            let sum = 0;
            for (let i = 0; i < row.length; i++) {
                const val = parseFloat(row[i]);
                if (!isNaN(val)) sum += val;
            }
            return sum;
        }
    }
};

// ===== PAGE 2: SELECT REGION =====
function selectRegion(region) {
    selectedRegion = region;
    console.log('Selected region:', region);
    showPage('page3');
}

// ===== PAGE 3: SELECT MATERIAL =====
function selectMaterial(material) {
    selectedMaterial = material;
    console.log('Selected material:', material);
    updateDetailCards(material);
    showPage('page4');
}

// ===== PAGE 4: UPDATE DETAIL CARDS BASED ON MATERIAL =====
function updateDetailCards(material) {
    const container = document.getElementById('detail-cards-container');

    if (!container) {
        console.error('Container not found');
        return;
    }

    container.classList.remove('concrete-layout', 'steel-layout', 'masonry-layout');
    container.style.display = '';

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
    } else if (material === 'masonry') {
        container.classList.add('masonry-layout');
        cardsHTML = `
            <div class="selection-card" onclick="selectDetail('masonry-wall')">
                <h3>(M) WALL DETAILS</h3>
            </div>
            <div class="selection-card" onclick="selectDetail('masonry-doors-windows')">
                <h3>(N) DOORS AND WINDOWS</h3>
            </div>
        `;
    } else if (material === 'steel') {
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

// ===== PAGE 4: SELECT DETAIL TYPE =====
function selectDetail(detailId) {
    selectedDetail = detailId;
    console.log('Selected detail:', detailId);

    const constraints = tableConstraints[detailId] || { min: 1, max: 10 };

    if (!tableData[detailId]) {
        tableData[detailId] = {
            count: constraints.min,
            rows: {}
        };

        if (tableConfigs[detailId]?.hasMixtureClass) {
            tableData[detailId].mixtureClass = 'A';
        }

        for (let i = 1; i <= constraints.min; i++) {
            tableData[detailId].rows[i] = Array(tableConfigs[detailId].columnCount).fill('');
        }
    }

    // Special initialization for footing's column details
    if (detailId === 'concrete-footing' && !tableData['concrete-column-for-footing']) {
        tableData['concrete-column-for-footing'] = {
            count: 3,
            rows: {}
        };
        for (let i = 1; i <= 3; i++) {
            tableData['concrete-column-for-footing'].rows[i] = Array(4).fill('');
        }
    }

    updateDetailTitle(detailId);
    loadDetailsTable(detailId);
    showPage('page5');
}

// ===== PAGE 5: UPDATE TITLE =====
function updateDetailTitle(detailId) {
    const titleElement = document.getElementById('detail-title');
    if (!titleElement) return;

    const titleMap = {
        'concrete-footing': 'CONCRETE - FOOTING DETAILS',
        'concrete-column': 'CONCRETE - COLUMN DETAILS',
        'concrete-beam': 'CONCRETE - BEAM DETAILS',
        'concrete-slab': 'CONCRETE - SLAB DETAILS',
        'masonry-wall': 'MASONRY - WALL DETAILS',
        'masonry-doors-windows': 'MASONRY - DOORS AND WINDOWS',
        'steel-footing': 'STEEL - FOOTING DETAILS',
        'steel-column': 'STEEL - COLUMN DETAILS',
        'steel-beam': 'STEEL - BEAM DETAILS',
        'steel-slab': 'STEEL - SLAB DETAILS',
        'steel-wall': 'STEEL - WALL DETAILS'
    };

    titleElement.textContent = titleMap[detailId] || 'DETAILS';
}

// ===== PAGE 5: LOAD DETAILS TABLE =====
function loadDetailsTable(detailId) {
    const container = document.getElementById('details-card-container');
    if (!container) {
        console.error('Details container not found');
        return;
    }

    const tableConfig = tableConfigs[detailId];

    let mixtureClassHTML = '';
    if (tableConfig.hasMixtureClass) {
        mixtureClassHTML = `
            <div class="mixture-class-selector">
                <span class="mixture-label">Mixture Class:</span>
                <select class="mixture-dropdown" onchange="updateMixtureClass('${detailId}', this.value)">
                    <option value="AA" ${tableData[detailId].mixtureClass === 'AA' ? 'selected' : ''}>AA (12 bags/m³)</option>
                    <option value="A" ${tableData[detailId].mixtureClass === 'A' ? 'selected' : ''}>A (9 bags/m³)</option>
                    <option value="B" ${tableData[detailId].mixtureClass === 'B' ? 'selected' : ''}>B (7.5 bags/m³)</option>
                    <option value="C" ${tableData[detailId].mixtureClass === 'C' ? 'selected' : ''}>C (6 bags/m³)</option>
                </select>
            </div>
        `;
    }

    if (detailId === 'concrete-footing') {
        container.innerHTML = `
            <!-- FOOTING DETAILS CARD -->
            <div class="material-card">
                <div class="subsection-header">
                    <span class="subsection-marker">(A)</span>
                    <span class="subsection-title">FOOTING DETAILS</span>
                    ${mixtureClassHTML}
                    <div class="type-selector" data-group="concrete-footing">
                        <span class="type-label">No. of Footing Types</span>
                        <div class="type-number">
                            <span class="number-badge" id="concrete-footing-count">${tableData['concrete-footing'].count}</span>
                            <div class="arrow-group">
                                <button class="arrow-btn" onclick="updateTable('concrete-footing', 1)">▲</button>
                                <button class="arrow-btn" onclick="updateTable('concrete-footing', -1)">▼</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="table-container">
                    <table class="footing-table" id="concrete-footing-table">
                        <thead>
                            <tr>
                                <th>Type</th><th>Length (M)</th><th>Width (M)</th><th>Thickness (M)</th><th>no. of Footings (pcs)</th><th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="concrete-footing-body"></tbody>
                    </table>
                </div>
            </div>

            <!-- COLUMN DETAILS CARD (for footing) -->
            <div class="material-card">
                <div class="subsection-header">
                    <span class="subsection-marker">(B)</span>
                    <span class="subsection-title">COLUMN DETAILS (for footing)</span>
                    <div class="type-selector" data-group="concrete-column-for-footing">
                        <span class="type-label">No. of Column Types</span>
                        <div class="type-number">
                            <span class="number-badge" id="concrete-column-for-footing-count">${tableData['concrete-column-for-footing'].count}</span>
                            <div class="arrow-group">
                                <button class="arrow-btn" onclick="updateTable('concrete-column-for-footing', 1)">▲</button>
                                <button class="arrow-btn" onclick="updateTable('concrete-column-for-footing', -1)">▼</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="table-container">
                    <table class="footing-table" id="concrete-column-for-footing-table">
                        <thead>
                            <tr>
                                <th>Type</th><th>Length (M)</th><th>Width (M)</th><th>Height (M)</th><th>no. of Columns (pcs)</th><th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="concrete-column-for-footing-body"></tbody>
                    </table>
                </div>
            </div>
        `;

        renderTableRows('concrete-footing');
        renderTableRows('concrete-column-for-footing');
        updateArrowButtons('concrete-footing');
        updateArrowButtons('concrete-column-for-footing');
    } else {
        container.innerHTML = `
            <div class="material-card">
                <div class="subsection-header">
                    <span class="subsection-marker">${tableConfig.marker}</span>
                    <span class="subsection-title">${tableConfig.title}</span>
                    ${mixtureClassHTML}
                    <div class="type-selector" data-group="${detailId}">
                        <span class="type-label">No. of Types</span>
                        <div class="type-number">
                            <span class="number-badge" id="${detailId}-count">${tableData[detailId].count}</span>
                            <div class="arrow-group">
                                <button class="arrow-btn" onclick="updateTable('${detailId}', 1)">▲</button>
                                <button class="arrow-btn" onclick="updateTable('${detailId}', -1)">▼</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="table-container">
                    <table class="footing-table" id="${detailId}-table">
                        <thead>
                            <tr>
                                ${tableConfig.headers}
                            </tr>
                        </thead>
                        <tbody id="${detailId}-body"></tbody>
                    </table>
                </div>
            </div>
        `;

        renderTableRows(detailId);
        updateArrowButtons(detailId);
    }
}

// ===== RENDER TABLE ROWS =====
function renderTableRows(tableId) {
    const tbody = document.getElementById(`${tableId}-body`);
    if (!tbody) return;

    const tableConfig = tableConfigs[tableId];
    const tableType = getTypeFromId(tableId);
    const count = tableData[tableId].count;
    const rows = tableData[tableId].rows;

    let htmlStr = '';
    for (let i = 1; i <= count; i++) {
        const typeLabel = getTypeLabel(tableType, i);

        if (!rows[i]) {
            rows[i] = Array(tableConfig.columnCount).fill('');
        }

        htmlStr += '<tr>';
        htmlStr += `<td class="footing-type">${typeLabel}</td>`;

        for (let j = 0; j < tableConfig.columnCount; j++) {
            const value = rows[i][j] || '';

            if (tableId === 'steel-slab' && j === 1) {
                htmlStr += `<td><select class="placeholder-input" id="${tableId}-input-${i}-${j}" onchange="saveInputValue('${tableId}', ${i}, ${j}, this.value)">`;
                htmlStr += `<option value="" ${value === '' ? 'selected' : ''}>Select spacing</option>`;
                htmlStr += `<option value="10" ${value === '10' ? 'selected' : ''}>10 cm</option>`;
                htmlStr += `<option value="12.5" ${value === '12.5' ? 'selected' : ''}>12.5 cm</option>`;
                htmlStr += `<option value="15" ${value === '15' ? 'selected' : ''}>15 cm</option>`;
                htmlStr += `<option value="17.5" ${value === '17.5' ? 'selected' : ''}>17.5 cm</option>`;
                htmlStr += `<option value="20" ${value === '20' ? 'selected' : ''}>20 cm</option>`;
                htmlStr += `<option value="22.5" ${value === '22.5' ? 'selected' : ''}>22.5 cm</option>`;
                htmlStr += `<option value="25" ${value === '25' ? 'selected' : ''}>25 cm</option>`;
                htmlStr += `</select></td>`;
            }
            else if (tableId === 'steel-wall' && j === 0) {
                htmlStr += `<td><select class="placeholder-input" id="${tableId}-input-${i}-${j}" onchange="saveInputValue('${tableId}', ${i}, ${j}, this.value)">`;
                htmlStr += `<option value="" ${value === '' ? 'selected' : ''}>Select spacing</option>`;
                htmlStr += `<option value="40" ${value === '40' ? 'selected' : ''}>40 cm</option>`;
                htmlStr += `<option value="60" ${value === '60' ? 'selected' : ''}>60 cm</option>`;
                htmlStr += `<option value="80" ${value === '80' ? 'selected' : ''}>80 cm</option>`;
                htmlStr += `</select></td>`;
            }
            else if (tableId === 'steel-wall' && j === 2) {
                htmlStr += `<td><select class="placeholder-input" id="${tableId}-input-${i}-${j}" onchange="saveInputValue('${tableId}', ${i}, ${j}, this.value)">`;
                htmlStr += `<option value="" ${value === '' ? 'selected' : ''}>Select layer</option>`;
                htmlStr += `<option value="2" ${value === '2' ? 'selected' : ''}>2</option>`;
                htmlStr += `<option value="3" ${value === '3' ? 'selected' : ''}>3</option>`;
                htmlStr += `<option value="4" ${value === '4' ? 'selected' : ''}>4</option>`;
                htmlStr += `</select></td>`;
            }
            else {
                htmlStr += `<td><input type="text" class="placeholder-input" id="${tableId}-input-${i}-${j}" value="${value}" placeholder="..." oninput="validateNumberInput(this)" onchange="saveInputValue('${tableId}', ${i}, ${j}, this.value)"></td>`;
            }
        }

        htmlStr += `<td><button class="delete-btn" onclick="deleteRow('${tableId}', ${i})"><span class="delete-icon">🗑️</span></button></td>`;
        htmlStr += '</tr>';
    }

    tbody.innerHTML = htmlStr;
}

// ===== VALIDATE NUMBER INPUT =====
function validateNumberInput(input) {
    let value = input.value;
    value = value.replace(/[^0-9.-]/g, '');

    const parts = value.split('.');
    if (parts.length > 2) {
        value = parts[0] + '.' + parts.slice(1).join('');
    }

    if (value.indexOf('-') > 0) {
        value = value.replace(/-/g, '');
    }

    input.value = value;
}

// ===== SAVE INPUT VALUE =====
function saveInputValue(tableId, rowIndex, colIndex, value) {
    if (!tableData[tableId]) return;
    if (!tableData[tableId].rows[rowIndex]) {
        tableData[tableId].rows[rowIndex] = [];
    }
    tableData[tableId].rows[rowIndex][colIndex] = value;
}

// ===== UPDATE MIXTURE CLASS =====
function updateMixtureClass(detailId, value) {
    if (!tableData[detailId]) return;
    tableData[detailId].mixtureClass = value;
    console.log(`Mixture class for ${detailId} updated to: ${value}`);
}

// ===== HELPER FUNCTIONS =====
function getTypeFromId(tableId) {
    if (tableId.includes('footing')) return 'footing';
    if (tableId.includes('column')) return 'column';
    if (tableId.includes('beam')) return 'beam';
    if (tableId.includes('slab')) return 'slab';
    if (tableId.includes('wall')) return 'wall';
    return 'default';
}

function getTypeLabel(tableType, index) {
    switch (tableType) {
        case 'footing': return `F${index}`;
        case 'column': return `C${index}`;
        case 'beam': return `B${index}`;
        case 'slab': return `S${index}`;
        case 'wall': return `W${index}`;
        default: return `T${index}`;
    }
}

// ===== UPDATE ARROW BUTTON STATES =====
function updateArrowButtons(tableId) {
    const currentCount = tableData[tableId].count;
    const constraints = tableConstraints[tableId] || { min: 1, max: 10 };

    const selector = document.querySelector(`.type-selector[data-group="${tableId}"]`);
    if (selector) {
        const increaseBtn = selector.querySelector('.arrow-btn:first-of-type');
        const decreaseBtn = selector.querySelector('.arrow-btn:last-of-type');

        if (increaseBtn) {
            increaseBtn.disabled = currentCount >= constraints.max;
            increaseBtn.style.opacity = currentCount >= constraints.max ? '0.5' : '1';
            increaseBtn.style.cursor = currentCount >= constraints.max ? 'not-allowed' : 'pointer';
        }

        if (decreaseBtn) {
            decreaseBtn.disabled = currentCount <= constraints.min;
            decreaseBtn.style.opacity = currentCount <= constraints.min ? '0.5' : '1';
            decreaseBtn.style.cursor = currentCount <= constraints.min ? 'not-allowed' : 'pointer';
        }
    }
}

// ===== TABLE ACTIONS =====
function updateTable(tableId, change) {
    const countDisplay = document.getElementById(`${tableId}-count`);
    let currentCount = tableData[tableId].count;
    const constraints = tableConstraints[tableId] || { min: 1, max: 10 };

    let newCount = currentCount + change;

    if (newCount < constraints.min) newCount = constraints.min;
    if (newCount > constraints.max) newCount = constraints.max;

    if (newCount === currentCount) return;

    tableData[tableId].count = newCount;
    countDisplay.textContent = newCount;

    const tableConfig = tableConfigs[tableId];
    for (let i = currentCount + 1; i <= newCount; i++) {
        if (!tableData[tableId].rows[i]) {
            tableData[tableId].rows[i] = Array(tableConfig.columnCount).fill('');
        }
    }

    renderTableRows(tableId);
    updateArrowButtons(tableId);
}

function deleteRow(tableId, rowIndex) {
    let currentCount = tableData[tableId].count;
    const constraints = tableConstraints[tableId] || { min: 1, max: 10 };

    if (currentCount <= constraints.min) {
        alert(`Cannot delete below minimum of ${constraints.min} rows!`);
        return;
    }

    const rows = tableData[tableId].rows;
    const newRows = {};

    let newIndex = 1;
    for (let i = 1; i <= currentCount; i++) {
        if (i !== rowIndex) {
            newRows[newIndex] = rows[i];
            newIndex++;
        }
    }

    tableData[tableId].rows = newRows;
    tableData[tableId].count = currentCount - 1;

    const countDisplay = document.getElementById(`${tableId}-count`);
    countDisplay.textContent = tableData[tableId].count;

    renderTableRows(tableId);
    updateArrowButtons(tableId);
}

// ===== CALCULATION FUNCTIONS =====
function calculateConcrete(volume, prices, mixtureClass = 'A') {
    let cementMultiplier;
    switch (mixtureClass) {
        case 'AA': cementMultiplier = 12; break;
        case 'A': cementMultiplier = 9; break;
        case 'B': cementMultiplier = 7.5; break;
        case 'C': cementMultiplier = 6; break;
        default: cementMultiplier = 9;
    }

    const cementQty = volume * cementMultiplier;
    const sandQty = volume * 0.5;
    const gravelQty = volume * 1;

    const cementTotal = cementQty * prices.cement;
    const sandTotal = sandQty * prices.sand;
    const gravelTotal = gravelQty * prices.gravel;

    return {
        materials: [
            { material: 'Cement', type: 'Portland (40kg)', quantity: cementQty, unit: 'bags', unitPrice: prices.cement, total: cementTotal },
            { material: 'Sand', type: 'Fine (m³)', quantity: sandQty, unit: 'm³', unitPrice: prices.sand, total: sandTotal },
            { material: 'Gravel', type: '3/4" (m³)', quantity: gravelQty, unit: 'm³', unitPrice: prices.gravel, total: gravelTotal },
            { material: 'Hollow Blocks', type: '4" x 8" x 16"', quantity: 0, unit: 'pcs', unitPrice: prices.hollowBlocks, total: 0 },
            { material: '10mm-6m Steel', type: 'Grade 40 - 6m', quantity: 0, unit: 'pcs', unitPrice: prices.steel10mm, total: 0 },
            { material: '12mm-6m Steel', type: 'Grade 40 - 6m', quantity: 0, unit: 'pcs', unitPrice: prices.steel12mm, total: 0 },
            { material: '16mm-6m Steel', type: 'Grade 40 - 6m', quantity: 0, unit: 'pcs', unitPrice: prices.steel16mm, total: 0 }
        ],
        totalCost: cementTotal + sandTotal + gravelTotal
    };
}

function calculateMasonry(volume, prices, detailType) {
    let hollowBlocksQty = 0;

    if (detailType === 'masonry-wall') {
        hollowBlocksQty = volume * 12.5;
    }

    return {
        materials: [
            { material: 'Cement', type: 'Portland (40kg)', quantity: 0, unit: 'bags', unitPrice: prices.cement, total: 0 },
            { material: 'Sand', type: 'Fine (m³)', quantity: 0, unit: 'm³', unitPrice: prices.sand, total: 0 },
            { material: 'Gravel', type: '3/4" (m³)', quantity: 0, unit: 'm³', unitPrice: prices.gravel, total: 0 },
            { material: 'Hollow Blocks', type: '4" x 8" x 16"', quantity: hollowBlocksQty, unit: 'pcs', unitPrice: prices.hollowBlocks, total: hollowBlocksQty * prices.hollowBlocks },
            { material: '10mm-6m Steel', type: 'Grade 40 - 6m', quantity: 0, unit: 'pcs', unitPrice: prices.steel10mm, total: 0 },
            { material: '12mm-6m Steel', type: 'Grade 40 - 6m', quantity: 0, unit: 'pcs', unitPrice: prices.steel12mm, total: 0 },
            { material: '16mm-6m Steel', type: 'Grade 40 - 6m', quantity: 0, unit: 'pcs', unitPrice: prices.steel16mm, total: 0 }
        ],
        totalCost: hollowBlocksQty * prices.hollowBlocks
    };
}

function calculateSteel(volume, prices) {
    const steel10mmQty = volume * 5;
    const steel12mmQty = volume * 4;
    const steel16mmQty = volume * 3;

    return {
        materials: [
            { material: 'Cement', type: 'Portland (40kg)', quantity: 0, unit: 'bags', unitPrice: prices.cement, total: 0 },
            { material: 'Sand', type: 'Fine (m³)', quantity: 0, unit: 'm³', unitPrice: prices.sand, total: 0 },
            { material: 'Gravel', type: '3/4" (m³)', quantity: 0, unit: 'm³', unitPrice: prices.gravel, total: 0 },
            { material: 'Hollow Blocks', type: '4" x 8" x 16"', quantity: 0, unit: 'pcs', unitPrice: prices.hollowBlocks, total: 0 },
            { material: '10mm-6m Steel', type: 'Grade 40 - 6m', quantity: steel10mmQty, unit: 'pcs', unitPrice: prices.steel10mm, total: steel10mmQty * prices.steel10mm },
            { material: '12mm-6m Steel', type: 'Grade 40 - 6m', quantity: steel12mmQty, unit: 'pcs', unitPrice: prices.steel12mm, total: steel12mmQty * prices.steel12mm },
            { material: '16mm-6m Steel', type: 'Grade 40 - 6m', quantity: steel16mmQty, unit: 'pcs', unitPrice: prices.steel16mm, total: steel16mmQty * prices.steel16mm }
        ],
        totalCost: (steel10mmQty * prices.steel10mm) + (steel12mmQty * prices.steel12mm) + (steel16mmQty * prices.steel16mm)
    };
}

// ===== MAIN CALCULATE RESULTS FUNCTION =====
async function calculateResults() {
    if (!selectedDetail || !tableData[selectedDetail]) {
        alert('No data to calculate!');
        return;
    }

    if (!selectedRegion) {
        alert('Please select a region first!');
        showPage('page2');
        return;
    }

    const regionId = getRegionId(selectedRegion);
    const regionName = await fetchRegionName(regionId);
    const pricesArray = await fetchRegionPrices(regionId);

    if (!pricesArray) {
        alert('Error fetching prices. Please try again.');
        return;
    }

    const prices = {
        cement: pricesArray[0]?.price || 250,
        sand: pricesArray[1]?.price || 600,
        gravel: pricesArray[2]?.price || 820,
        hollowBlocks: pricesArray[3]?.price || 10,
        steel10mm: pricesArray[4]?.price || 138,
        steel12mm: pricesArray[5]?.price || 225,
        steel16mm: pricesArray[6]?.price || 327
    };

    let grandTotalVolume = 0;
    let allVolumes = [];
    let volumeLabels = [];

    // Calculate volume for the main selected detail
    if (selectedDetail === 'concrete-footing') {
        // Calculate footing volumes
        const footingData = tableData['concrete-footing'];
        const footingCount = footingData.count;
        const footingRows = footingData.rows;

        for (let i = 1; i <= footingCount; i++) {
            const rowData = footingRows[i] || Array(4).fill('0');
            const length = parseFloat(rowData[0]) || 0;
            const width = parseFloat(rowData[1]) || 0;
            const height = parseFloat(rowData[2]) || 0;
            const quantity = parseFloat(rowData[3]) || 0;

            const volume = length * width * height * quantity;
            allVolumes.push({ label: `F${i} (Footing)`, volume: volume });
            grandTotalVolume += volume;
        }

        // Calculate column volumes
        if (tableData['concrete-column-for-footing']) {
            const columnData = tableData['concrete-column-for-footing'];
            const columnCount = columnData.count;
            const columnRows = columnData.rows;

            for (let i = 1; i <= columnCount; i++) {
                const rowData = columnRows[i] || Array(4).fill('0');
                const length = parseFloat(rowData[0]) || 0;
                const width = parseFloat(rowData[1]) || 0;
                const height = parseFloat(rowData[2]) || 0;
                const quantity = parseFloat(rowData[3]) || 0;

                const volume = length * width * height * quantity;
                allVolumes.push({ label: `C${i} (Column)`, volume: volume });
                grandTotalVolume += volume;
            }
        }
    } else {
        // Normal calculation for other detail types
        const tableConfig = tableConfigs[selectedDetail];
        const data = tableData[selectedDetail];
        const count = data.count;
        const rows = data.rows;
        const tableType = getTypeFromId(selectedDetail);

        for (let i = 1; i <= count; i++) {
            const rowData = rows[i] || Array(tableConfig.columnCount).fill('0');
            const length = parseFloat(rowData[0]) || 0;
            const width = parseFloat(rowData[1]) || 0;
            const height = parseFloat(rowData[2]) || 0;
            const quantity = parseFloat(rowData[3]) || 0;

            const volume = length * width * height * quantity;
            const typeLabel = getTypeLabel(tableType, i);
            allVolumes.push({ label: typeLabel, volume: volume });
            grandTotalVolume += volume;
        }
    }

    let results;
    if (selectedMaterial === 'concrete') {
        const mixtureClass = tableData[selectedDetail]?.mixtureClass || 'A';
        results = calculateConcrete(grandTotalVolume, prices, mixtureClass);
    } else if (selectedMaterial === 'masonry') {
        results = calculateMasonry(grandTotalVolume, prices, selectedDetail);
    } else if (selectedMaterial === 'steel') {
        results = calculateSteel(grandTotalVolume, prices);
    } else {
        results = { materials: [], totalCost: 0 };
    }

    let resultsContainer = document.getElementById('results-container');
    if (!resultsContainer) {
        const page5 = document.getElementById('page5');
        const resultsHTML = `
            <div class="results-section">
                <h2 class="results-title">RESULTS</h2>
                <div class="region-display">
                    <strong>Region:</strong> <span id="region-name">${regionName}</span>
                </div>
                <div class="material-display">
                    <strong>Material Type:</strong> <span id="material-name">${selectedMaterial.toUpperCase()}</span>
                </div>
                <div class="volume-summary">
                    <h3>Volume Calculations</h3>
                    <div id="volume-details" class="volume-details"></div>
                    <div class="grand-total-volume">
                        <strong>Grand Total Volume:</strong> <span id="grand-total-value">${grandTotalVolume.toFixed(2)}</span> m³
                    </div>
                </div>
                <div class="materials-section">
                    <h3>Materials Required</h3>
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
                        <tbody id="materials-table-body"></tbody>
                        <tfoot>
                            <tr class="total-row">
                                <td colspan="4" style="text-align: right;"><strong>Overall Cost:</strong></td>
                                <td id="overall-cost">₱0.00</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        `;

        const navButtons = document.querySelector('#page5 .page-navigation');
        navButtons.insertAdjacentHTML('afterend', resultsHTML);
        resultsContainer = document.getElementById('results-container');
    } else {
        document.getElementById('region-name').textContent = regionName;
        document.getElementById('material-name').textContent = selectedMaterial.toUpperCase();
    }

    // Update volume details
    const volumeDetails = document.getElementById('volume-details');
    let volumeHTML = '<ul class="volume-list">';
    allVolumes.forEach(item => {
        volumeHTML += `<li><strong>${item.label}:</strong> ${item.volume.toFixed(2)} m³</li>`;
    });
    volumeHTML += '</ul>';
    volumeDetails.innerHTML = volumeHTML;

    document.getElementById('grand-total-value').textContent = grandTotalVolume.toFixed(2);

    const materialsBody = document.getElementById('materials-table-body');
    let materialsHTML = '';
    results.materials.forEach(item => {
        materialsHTML += `
            <tr>
                <td>${item.material}</td>
                <td>${item.type}</td>
                <td>${item.quantity.toFixed(2)} ${item.unit}</td>
                <td>₱${item.unitPrice.toFixed(2)}</td>
                <td>₱${item.total.toFixed(2)}</td>
            </tr>
        `;
    });
    materialsBody.innerHTML = materialsHTML;

    document.getElementById('overall-cost').textContent = `₱${results.totalCost.toFixed(2)}`;
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ===== HOME BUTTON =====
function goHome() {
    selectedRegion = '';
    selectedMaterial = '';
    selectedDetail = '';

    const resultsSection = document.querySelector('.results-section');
    if (resultsSection) {
        resultsSection.remove();
    }

    showPage('page1');
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function () {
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
window.updateTable = updateTable;
window.deleteRow = deleteRow;
window.saveInputValue = saveInputValue;
window.validateNumberInput = validateNumberInput;
window.updateMixtureClass = updateMixtureClass;
window.calculateResults = calculateResults;
window.goHome = goHome;