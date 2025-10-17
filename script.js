// HAWIS UI JavaScript

// Navigation buttons
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        alert(`Action: ${btn.dataset.action}`);
    });
});

// Reel table sorting (simple toggle)
let sortOrder = 1;
document.querySelector('.sort-btn').addEventListener('click', () => {
    const tbody = document.querySelector('#reel-table tbody');
    const rows = Array.from(tbody.rows);
    rows.sort((a, b) => sortOrder * a.cells[0].textContent.localeCompare(b.cells[0].textContent));
    sortOrder *= -1;
    rows.forEach(row => tbody.appendChild(row));
});

// Defect classification tabs
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const type = tab.dataset.type;
        document.querySelectorAll('.defect-item').forEach(item => {
            item.style.display = item.dataset.type === type ? 'block' : 'none';
        });
    });
});

// Camera toggles
document.querySelectorAll('.camera').forEach(cam => {
    cam.addEventListener('click', () => {
        cam.classList.toggle('active');
        cam.classList.toggle('inactive');
    });
});

// Zoom controls for defect image
let zoomLevel = 1;
let isEmboss = false;
const imageElement = document.getElementById('defect-image');

document.getElementById('zoom-in').addEventListener('click', () => {
    zoomLevel += 0.1;
    imageElement.style.transform = `scale(${zoomLevel})`;
});

document.getElementById('zoom-out').addEventListener('click', () => {
    zoomLevel = Math.max(0.1, zoomLevel - 0.1);
    imageElement.style.transform = `scale(${zoomLevel})`;
});

document.getElementById('stretch').addEventListener('click', () => {
    imageElement.style.width = imageElement.style.width === '100%' ? 'auto' : '100%';
});

document.getElementById('3d-toggle').addEventListener('click', () => {
    isEmboss = !isEmboss;
    if (isEmboss) {
        imageElement.style.filter = 'contrast(1.2) brightness(1.1) drop-shadow(2px 2px 4px rgba(0,0,0,0.5))';
        imageElement.style.border = '2px solid #000';
    } else {
        imageElement.style.filter = 'none';
        imageElement.style.border = '1px solid #ccc';
    }
});

// Reel map tooltips (simple hover)
document.querySelectorAll('#reel-svg rect').forEach(rect => {
    rect.addEventListener('mouseover', (e) => {
        const tooltip = document.createElement('div');
        tooltip.textContent = e.target.getAttribute('title');
        tooltip.style.position = 'absolute';
        tooltip.style.background = 'black';
        tooltip.style.color = 'white';
        tooltip.style.padding = '5px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.top = `${e.pageY + 10}px`;
        tooltip.style.left = `${e.pageX + 10}px`;
        document.body.appendChild(tooltip);
        e.target.addEventListener('mouseout', () => tooltip.remove());
    });
});

// Defect table expand (simple toggle)
document.querySelectorAll('.expand-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const row = btn.closest('tr');
        const details = row.nextElementSibling;
        if (details && details.classList.contains('details')) {
            details.style.display = details.style.display === 'none' ? 'table-row' : 'none';
        } else {
            // Create details row if not exists
            const newRow = document.createElement('tr');
            newRow.classList.add('details');
            newRow.innerHTML = `<td colspan="9">Additional details for ${row.cells[0].textContent}</td>`;
            row.after(newRow);
        }
    });
});

// Defect table sorting
let defectSortColumn = -1;
let defectSortDirection = 1;

function sortTable(column) {
    const table = document.getElementById('defect-table');
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.rows);

    if (defectSortColumn === column) {
        defectSortDirection *= -1;
    } else {
        defectSortColumn = column;
        defectSortDirection = 1;
    }

    rows.sort((a, b) => {
        let aVal = a.cells[column + 1].textContent.trim(); // +1 because first column is checkbox
        let bVal = b.cells[column + 1].textContent.trim();

        // Handle numeric columns (CD Width, Length, Width, Area, Darkness %)
        if (column >= 3 && column <= 7) {
            aVal = parseFloat(aVal) || 0;
            bVal = parseFloat(bVal) || 0;
            return defectSortDirection * (aVal - bVal);
        }

        // Handle position (extract number)
        if (column === 2) {
            aVal = parseFloat(aVal.replace('m', '')) || 0;
            bVal = parseFloat(bVal.replace('m', '')) || 0;
            return defectSortDirection * (aVal - bVal);
        }

        // String comparison for others
        return defectSortDirection * aVal.localeCompare(bVal);
    });

    rows.forEach(row => tbody.appendChild(row));
}

// Select all functionality
document.getElementById('select-all').addEventListener('change', function() {
    const checkboxes = document.querySelectorAll('.defect-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = this.checked;
    });
});

// Filter functionality
function applyFilters() {
    const table = document.getElementById('defect-table');
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.rows);

    // Get filter values
    const idOp = document.querySelector('.filter-op[data-column="0"]').value;
    const idVal = parseFloat(document.querySelector('.filter-val[data-column="0"]').value) || null;
    const typeFilter = document.querySelector('.filter-type').value;
    const posOp = document.querySelector('.filter-op[data-column="2"]').value;
    const posVal = parseFloat(document.querySelector('.filter-val[data-column="2"]').value) || null;
    const cdOp = document.querySelector('.filter-op[data-column="3"]').value;
    const cdVal = parseFloat(document.querySelector('.filter-val[data-column="3"]').value) || null;
    const lenOp = document.querySelector('.filter-op[data-column="4"]').value;
    const lenVal = parseFloat(document.querySelector('.filter-val[data-column="4"]').value) || null;
    const widOp = document.querySelector('.filter-op[data-column="5"]').value;
    const widVal = parseFloat(document.querySelector('.filter-val[data-column="5"]').value) || null;
    const areaOp = document.querySelector('.filter-op[data-column="6"]').value;
    const areaVal = parseFloat(document.querySelector('.filter-val[data-column="6"]').value) || null;
    const darkOp = document.querySelector('.filter-op[data-column="7"]').value;
    const darkVal = parseFloat(document.querySelector('.filter-val[data-column="7"]').value) || null;

    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        const id = parseFloat(cells[1].textContent);
        const type = cells[2].textContent;
        const pos = parseFloat(cells[3].textContent.replace('m', ''));
        const cd = parseFloat(cells[4].textContent);
        const len = parseFloat(cells[5].textContent);
        const wid = parseFloat(cells[6].textContent);
        const area = parseFloat(cells[7].textContent);
        const dark = parseFloat(cells[8].textContent);

        let show = true;

        // ID filter
        if (idVal !== null && idOp) {
            if (idOp === '>' && id <= idVal) show = false;
            if (idOp === '<' && id >= idVal) show = false;
            if (idOp === '=' && id !== idVal) show = false;
        }

        // Type filter
        if (typeFilter && type !== typeFilter) show = false;

        // Position filter
        if (posVal !== null && posOp) {
            if (posOp === '>' && pos <= posVal) show = false;
            if (posOp === '<' && pos >= posVal) show = false;
            if (posOp === '=' && pos !== posVal) show = false;
        }

        // CD Width filter
        if (cdVal !== null && cdOp) {
            if (cdOp === '>' && cd <= cdVal) show = false;
            if (cdOp === '<' && cd >= cdVal) show = false;
            if (cdOp === '=' && cd !== cdVal) show = false;
        }

        // Length filter
        if (lenVal !== null && lenOp) {
            if (lenOp === '>' && len <= lenVal) show = false;
            if (lenOp === '<' && len >= lenVal) show = false;
            if (lenOp === '=' && len !== lenVal) show = false;
        }

        // Width filter
        if (widVal !== null && widOp) {
            if (widOp === '>' && wid <= widVal) show = false;
            if (widOp === '<' && wid >= widVal) show = false;
            if (widOp === '=' && wid !== widVal) show = false;
        }

        // Area filter
        if (areaVal !== null && areaOp) {
            if (areaOp === '>' && area <= areaVal) show = false;
            if (areaOp === '<' && area >= areaVal) show = false;
            if (areaOp === '=' && area !== areaVal) show = false;
        }

        // Darkness filter
        if (darkVal !== null && darkOp) {
            if (darkOp === '>' && dark <= darkVal) show = false;
            if (darkOp === '<' && dark >= darkVal) show = false;
            if (darkOp === '=' && dark !== darkVal) show = false;
        }

        row.style.display = show ? '' : 'none';
    });
}

// Clear filters
document.getElementById('clear-filters').addEventListener('click', function() {
    document.querySelectorAll('.filter-op').forEach(sel => sel.value = '');
    document.querySelectorAll('.filter-val').forEach(inp => inp.value = '');
    document.querySelector('.filter-type').value = '';
    applyFilters();
});

// Apply filters on change
document.querySelectorAll('.filter-op, .filter-val, .filter-type').forEach(el => {
    el.addEventListener('change', applyFilters);
    el.addEventListener('input', applyFilters);
});

// Print selected defects
document.getElementById('print-selected').addEventListener('click', function() {
    const selectedRows = document.querySelectorAll('.defect-checkbox:checked');
    if (selectedRows.length === 0) {
        alert('Please select at least one defect to print.');
        return;
    }

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Selected Defects Report</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .defect-blockblobs { border-left: 4px solid #FFB74D; }
                .defect-brightspots { border-left: 4px solid #4DB6AC; }
                .defect-edgedefect { border-left: 4px solid #BA68C8; }
                .defect-other { border-left: 4px solid #81C784; }
            </style>
        </head>
        <body>
            <h1>Selected Defects Report</h1>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Type</th>
                        <th>Position (Length)</th>
                        <th>CD Width (mm)</th>
                        <th>Length (mm)</th>
                        <th>Width (mm)</th>
                        <th>Area (mm²)</th>
                        <th>Darkness %</th>
                    </tr>
                </thead>
                <tbody>
    `);

    selectedRows.forEach(checkbox => {
        const row = checkbox.closest('tr');
        const cells = row.querySelectorAll('td');
        const className = row.className;
        printWindow.document.write(`<tr class="${className}">`);
        for (let i = 1; i < cells.length - 1; i++) { // Skip checkbox and details button
            printWindow.document.write(`<td>${cells[i].textContent}</td>`);
        }
        printWindow.document.write('</tr>');
    });

    printWindow.document.write(`
                </tbody>
            </table>
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.print();
});

// Footer buttons
document.querySelectorAll('.footer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        alert(`Action: ${btn.textContent}`);
    });
});

// Simulate real-time updates (random metrics)
setInterval(() => {
    document.querySelector('.metrics span:nth-child(1) strong').textContent = Math.floor(Math.random() * 100000);
    document.querySelector('.metrics span:nth-child(2) strong').textContent = Math.floor(Math.random() * 2000) + 'm';
    document.querySelector('.metrics span:nth-child(3) strong').textContent = Math.floor(Math.random() * 300) + ' m/min';
    document.querySelector('.metrics span:nth-child(4) strong').textContent = Math.floor(Math.random() * 100);
    // Update selected reel ID
    document.getElementById('selected-reel').textContent = Math.floor(Math.random() * 100000);
}, 5000);

// Drag and drop for reel list (basic)
const reelTable = document.getElementById('reel-table');
let draggedRow = null;

reelTable.addEventListener('dragstart', (e) => {
    draggedRow = e.target.closest('tr');
    e.dataTransfer.effectAllowed = 'move';
});

reelTable.addEventListener('dragover', (e) => {
    e.preventDefault();
});

reelTable.addEventListener('drop', (e) => {
    const targetRow = e.target.closest('tr');
    if (draggedRow && targetRow && draggedRow !== targetRow) {
        const tbody = reelTable.querySelector('tbody');
        tbody.insertBefore(draggedRow, targetRow.nextSibling);
    }
});

// Right-click context menu (simple)
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const menu = document.createElement('div');
    menu.innerHTML = `
        <div>Flip Map</div>
        <div>Export Defect Data</div>
    `;
    menu.style.position = 'absolute';
    menu.style.background = 'white';
    menu.style.border = '1px solid #ddd';
    menu.style.padding = '10px';
    menu.style.top = `${e.pageY}px`;
    menu.style.left = `${e.pageX}px`;
    menu.style.zIndex = '1000';
    document.body.appendChild(menu);
    setTimeout(() => menu.remove(), 3000);
});
