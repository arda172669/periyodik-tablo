// ===== PERIODIC TABLE LAYOUT =====
// Standard periodic table grid positions: [row, col] (1-indexed)
// Lanthanides (57-71) go in row 9, Actinides (89-103) go in row 10

const GRID_MAP = {
    1:[1,1],2:[1,18],3:[2,1],4:[2,2],5:[2,13],6:[2,14],7:[2,15],8:[2,16],9:[2,17],10:[2,18],
    11:[3,1],12:[3,2],13:[3,13],14:[3,14],15:[3,15],16:[3,16],17:[3,17],18:[3,18],
    19:[4,1],20:[4,2],21:[4,3],22:[4,4],23:[4,5],24:[4,6],25:[4,7],26:[4,8],27:[4,9],28:[4,10],29:[4,11],30:[4,12],31:[4,13],32:[4,14],33:[4,15],34:[4,16],35:[4,17],36:[4,18],
    37:[5,1],38:[5,2],39:[5,3],40:[5,4],41:[5,5],42:[5,6],43:[5,7],44:[5,8],45:[5,9],46:[5,10],47:[5,11],48:[5,12],49:[5,13],50:[5,14],51:[5,15],52:[5,16],53:[5,17],54:[5,18],
    55:[6,1],56:[6,2],57:[6,3],72:[6,4],73:[6,5],74:[6,6],75:[6,7],76:[6,8],77:[6,9],78:[6,10],79:[6,11],80:[6,12],81:[6,13],82:[6,14],83:[6,15],84:[6,16],85:[6,17],86:[6,18],
    87:[7,1],88:[7,2],89:[7,3],104:[7,4],105:[7,5],106:[7,6],107:[7,7],108:[7,8],109:[7,9],110:[7,10],111:[7,11],112:[7,12],113:[7,13],114:[7,14],115:[7,15],116:[7,16],117:[7,17],118:[7,18]
};

// Lanthanides positions (row 9)
for (let i = 57; i <= 71; i++) {
    if (i === 57) continue; // La is in main table at [6,3]
    GRID_MAP[i] = [9, 4 + (i - 58)];
}
// Actinides positions (row 10)
for (let i = 89; i <= 103; i++) {
    if (i === 89) continue; // Ac is in main table at [7,3]
    GRID_MAP[i] = [10, 4 + (i - 90)];
}

// ===== DOM ELEMENTS =====
const tableEl = document.getElementById('periodic-table');
const infoPlaceholder = document.getElementById('info-placeholder');
const infoCard = document.getElementById('info-card');
const infoCloseBtn = document.getElementById('info-close-btn');
const modalOverlay = document.getElementById('modal-overlay');
const modalCloseBtn = document.getElementById('modal-close');
const legendItems = document.querySelectorAll('.legend-item');

let selectedElement = null;
let activeCategory = null;

// ===== BUILD TABLE =====
function buildTable() {
    // Create a 10-row x 18-col grid using CSS grid placement
    const cells = [];

    // Add lanthanide/actinide markers in main table
    const laMarker = document.createElement('div');
    laMarker.className = 'element-placeholder lanthanide-marker';
    laMarker.style.gridRow = '6';
    laMarker.style.gridColumn = '3';
    laMarker.textContent = '57-71';
    laMarker.title = 'Lantanitler';

    const acMarker = document.createElement('div');
    acMarker.className = 'element-placeholder actinide-marker';
    acMarker.style.gridRow = '7';
    acMarker.style.gridColumn = '3';
    acMarker.textContent = '89-103';
    acMarker.title = 'Aktinitler';

    // Add separator
    const sep = document.createElement('div');
    sep.className = 'separator';
    sep.style.gridRow = '8';
    sep.style.gridColumn = '1 / -1';

    tableEl.appendChild(sep);

    ELEMENTS.forEach((el, idx) => {
        const pos = GRID_MAP[el.number];
        if (!pos) return;

        const cell = document.createElement('div');
        cell.className = 'element-cell';
        cell.setAttribute('data-category', el.category);
        cell.setAttribute('data-number', el.number);
        cell.style.gridRow = pos[0];
        cell.style.gridColumn = pos[1];

        cell.innerHTML = `
            <span class="element-number">${el.number}</span>
            <span class="element-symbol">${el.symbol}</span>
            <span class="element-name">${el.name}</span>
            <span class="element-mass">${el.mass}</span>
        `;

        // Staggered entrance animation
        cell.style.opacity = '0';
        cell.style.transform = 'scale(0.8)';
        setTimeout(() => {
            cell.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            cell.style.opacity = '1';
            cell.style.transform = 'scale(1)';
        }, idx * 8 + 100);

        cell.addEventListener('click', () => selectElement(el));

        tableEl.appendChild(cell);
    });

    // We don't add markers for La and Ac since they are in main table
    // Instead we keep the placeholder approach only if La/Ac are NOT displayed at group 3
    // Actually La (57) and Ac (89) are at [6,3] and [7,3], so no markers needed
}

// ===== SELECT ELEMENT =====
function selectElement(el) {
    // Remove previous selection
    document.querySelectorAll('.element-cell.selected').forEach(c => c.classList.remove('selected'));

    // Add selection
    const cell = document.querySelector(`.element-cell[data-number="${el.number}"]`);
    if (cell) cell.classList.add('selected');

    selectedElement = el;

    // Update info card
    updateInfoCard(el);

    // Update modal
    updateModal(el);

    // Show modal on smaller screens
    if (window.innerWidth <= 900) {
        showModal();
    }

    // Scroll to info
    if (window.innerWidth > 900) {
        document.getElementById('info-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function updateInfoCard(el) {
    infoPlaceholder.classList.add('hidden');
    infoCard.classList.remove('hidden');

    // Force re-animation
    infoCard.style.animation = 'none';
    infoCard.offsetHeight; // trigger reflow
    infoCard.style.animation = '';

    const headerEl = document.getElementById('info-card-header');
    headerEl.style.background = `linear-gradient(135deg, ${getCategoryBg(el.category)}, transparent)`;

    document.getElementById('info-number').textContent = `#${el.number}`;
    document.getElementById('info-symbol').textContent = el.symbol;
    document.getElementById('info-symbol').style.color = getCategoryColor(el.category);
    document.getElementById('info-name').textContent = el.name;
    document.getElementById('info-mass').textContent = el.mass + ' u';
    document.getElementById('info-category').textContent = CAT_TR[el.category] || el.category;
    document.getElementById('info-electron').textContent = el.electron;
    document.getElementById('info-density').textContent = el.density === '—' ? 'Bilinmiyor' : el.density + ' g/cm³';
    document.getElementById('info-melting').textContent = el.melting === '—' ? 'Bilinmiyor' : el.melting + ' °C';
    document.getElementById('info-boiling').textContent = el.boiling === '—' ? 'Bilinmiyor' : el.boiling + ' °C';
    document.getElementById('info-discovered').textContent = el.discovered;
    document.getElementById('info-period-group').textContent = `Periyot ${el.period} / Grup ${el.group || '—'}`;
    document.getElementById('info-description-text').textContent = el.description;
}

function updateModal(el) {
    const headerEl = document.getElementById('modal-header');
    headerEl.style.background = `linear-gradient(135deg, ${getCategoryBg(el.category)}, transparent)`;

    document.getElementById('modal-number').textContent = `#${el.number}`;
    document.getElementById('modal-symbol').textContent = el.symbol;
    document.getElementById('modal-symbol').style.color = getCategoryColor(el.category);
    document.getElementById('modal-name').textContent = el.name;
    document.getElementById('modal-mass').textContent = el.mass + ' u';
    document.getElementById('modal-category').textContent = CAT_TR[el.category] || el.category;
    document.getElementById('modal-electron').textContent = el.electron;
    document.getElementById('modal-density').textContent = el.density === '—' ? 'Bilinmiyor' : el.density + ' g/cm³';
    document.getElementById('modal-melting').textContent = el.melting === '—' ? 'Bilinmiyor' : el.melting + ' °C';
    document.getElementById('modal-boiling').textContent = el.boiling === '—' ? 'Bilinmiyor' : el.boiling + ' °C';
    document.getElementById('modal-discovered').textContent = el.discovered;
    document.getElementById('modal-period-group').textContent = `Periyot ${el.period} / Grup ${el.group || '—'}`;
    document.getElementById('modal-description-text').textContent = el.description;
}

function showModal() {
    modalOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function hideModal() {
    modalOverlay.classList.add('hidden');
    document.body.style.overflow = '';
}

function getCategoryColor(cat) {
    const colors = {
        'alkali-metal': '#e74c3c',
        'alkaline-earth': '#e67e22',
        'transition-metal': '#3498db',
        'post-transition': '#1abc9c',
        'metalloid': '#9b59b6',
        'nonmetal': '#2ecc71',
        'halogen': '#f1c40f',
        'noble-gas': '#e84393',
        'lanthanide': '#00b894',
        'actinide': '#fd79a8',
        'unknown': '#636e72'
    };
    return colors[cat] || '#636e72';
}

function getCategoryBg(cat) {
    const bgs = {
        'alkali-metal': 'rgba(231, 76, 60, 0.15)',
        'alkaline-earth': 'rgba(230, 126, 34, 0.15)',
        'transition-metal': 'rgba(52, 152, 219, 0.15)',
        'post-transition': 'rgba(26, 188, 156, 0.15)',
        'metalloid': 'rgba(155, 89, 182, 0.15)',
        'nonmetal': 'rgba(46, 204, 113, 0.15)',
        'halogen': 'rgba(241, 196, 15, 0.15)',
        'noble-gas': 'rgba(232, 67, 147, 0.15)',
        'lanthanide': 'rgba(0, 184, 148, 0.15)',
        'actinide': 'rgba(253, 121, 168, 0.15)',
        'unknown': 'rgba(99, 110, 114, 0.1)'
    };
    return bgs[cat] || 'rgba(99, 110, 114, 0.1)';
}

// ===== LEGEND FILTERING =====
legendItems.forEach(item => {
    item.addEventListener('click', () => {
        const cat = item.getAttribute('data-category');

        if (activeCategory === cat) {
            // Deselect — clear all filtering
            activeCategory = null;
            item.classList.remove('active');
            document.querySelectorAll('.element-cell').forEach(c => {
                c.classList.remove('dimmed');
                c.classList.remove('highlighted');
            });
        } else {
            // Select category
            activeCategory = cat;
            legendItems.forEach(li => li.classList.remove('active'));
            item.classList.add('active');

            document.querySelectorAll('.element-cell').forEach(c => {
                if (c.getAttribute('data-category') === cat) {
                    c.classList.remove('dimmed');
                    c.classList.add('highlighted');
                } else {
                    c.classList.add('dimmed');
                    c.classList.remove('highlighted');
                }
            });
        }
    });
});

// ===== EVENT LISTENERS =====
infoCloseBtn.addEventListener('click', () => {
    infoCard.classList.add('hidden');
    infoPlaceholder.classList.remove('hidden');
    document.querySelectorAll('.element-cell.selected').forEach(c => c.classList.remove('selected'));
    selectedElement = null;
});

modalCloseBtn.addEventListener('click', hideModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) hideModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideModal();
});

// ===== INIT =====
buildTable();
