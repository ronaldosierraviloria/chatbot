const API_BASE = 'http://localhost:5000';

let products = [];
let deleteIndex = -1;
let currentSection = 'dashboard';
let searchTimeout = null;

const productDialog = document.getElementById('product-dialog');
const confirmDialog = document.getElementById('confirm-dialog');
const scrim = document.getElementById('scrim');

document.addEventListener('DOMContentLoaded', function() {
    updateGreeting();
    updateCurrentTime();
    setInterval(updateCurrentTime, 60000);
    
    loadStats();
    loadProducts();
    
    document.getElementById('search-input').addEventListener('input', handleSearch);
    
    productDialog.addEventListener('click', function(e) {
        if (e.target === this) closeDialog();
    });
    
    confirmDialog.addEventListener('click', function(e) {
        if (e.target === this) closeConfirmDialog();
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (confirmDialog.open) closeConfirmDialog();
            else if (productDialog.open) closeDialog();
        }
    });

    document.getElementById('product-form').addEventListener('submit', handleFormSubmit);
    document.getElementById('btn-confirm-delete').addEventListener('click', confirmDelete);
});

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Buenos días';
    if (hour >= 12 && hour < 18) greeting = 'Buenas tardes';
    else if (hour >= 18) greeting = 'Buenas noches';
    document.getElementById('greeting').textContent = greeting;
}

function updateCurrentTime() {
    const now = new Date();
    const options = { weekday: 'long', hour: '2-digit', minute: '2-digit' };
    document.getElementById('current-time').textContent = now.toLocaleDateString('es-CO', options);
}

function switchSection(section) {
    currentSection = section;
    
    document.querySelectorAll('.nav-rail-item').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
    });
    
    document.querySelectorAll('.content-section').forEach(el => {
        el.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`section-${section}`) || document.getElementById('section-dashboard');
    targetSection.classList.add('active');
    
    const titles = {
        dashboard: 'Dashboard',
        stats: 'Estadísticas',
        products: 'Menú'
    };
    document.getElementById('page-title').textContent = titles[section] || 'Dashboard';
}

function loadStats() {
    fetch(`${API_BASE}/admin/stats`)
        .then(res => res.json())
        .then(data => {
            animateValue('avg-response-time', data.avg_response_time.toFixed(2) + 's');
            animateValue('total-requests', data.request_count.toString());
            animateValue('total-orders', data.orders_count.toString());
            updateActivityList(data);
        })
        .catch(err => {
            console.error('Error loading stats:', err);
            showSnackbar('Error al cargar estadísticas', 'error');
        });
}

function animateValue(elementId, newValue) {
    const el = document.getElementById(elementId);
    if (el && el.textContent !== newValue) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(-4px)';
        setTimeout(() => {
            el.textContent = newValue;
            el.style.transition = 'all 200ms cubic-bezier(0.2, 0, 0, 1)';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, 150);
    }
}

function updateActivityList(stats) {
    const list = document.getElementById('activity-list');
    const items = [];
    
    if (stats.request_count > 0) {
        items.push({
            icon: 'touch_app',
            color: 'var(--md3-primary)',
            text: `${stats.request_count} solicitudes recibidas`,
            time: 'Hoy'
        });
    }
    
    if (stats.orders_count > 0) {
        items.push({
            icon: 'shopping_cart',
            color: 'var(--md3-tertiary)',
            text: `${stats.orders_count} pedidos procesados`,
            time: 'Hoy'
        });
    }
    
    if (stats.avg_response_time > 0) {
        items.push({
            icon: 'timer',
            color: 'var(--md3-secondary)',
            text: `Tiempo promedio: ${stats.avg_response_time.toFixed(2)}s`,
            time: 'Actual'
        });
    }
    
    if (items.length === 0) {
        items.push({
            icon: 'info',
            color: 'var(--md3-primary)',
            text: 'Sistema iniciado',
            time: 'Ahora'
        });
    }
    
    list.innerHTML = items.map(item => `
        <div class="activity-item">
            <span class="material-icons-outlined activity-icon" style="color: ${item.color};">${item.icon}</span>
            <div class="activity-content">
                <span class="body-medium">${item.text}</span>
                <span class="body-small" style="color: var(--md3-on-surface-variant);">${item.time}</span>
            </div>
        </div>
    `).join('');
}

function loadProducts() {
    fetch(`${API_BASE}/admin/products`)
        .then(res => res.json())
        .then(data => {
            products = data;
            document.getElementById('total-products').textContent = products.length.toString();
            renderProducts(products);
            renderProductChips();
        })
        .catch(err => {
            console.error('Error loading products:', err);
            renderProducts([]);
        });
}

function renderProducts(productsToShow) {
    const tbody = document.getElementById('products-tbody');
    const countEl = document.getElementById('products-count');
    
    if (productsToShow.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">
                    <div class="empty-state">
                        <span class="material-icons-outlined empty-state-icon">restaurant_menu</span>
                        <h3 class="title-medium">No hay productos</h3>
                        <p class="body-medium">Agrega tu primer producto para que los clientes puedan pedirlo</p>
                    </div>
                </td>
            </tr>
        `;
        countEl.textContent = '0 productos';
        return;
    }

    tbody.innerHTML = productsToShow.map((product, index) => `
        <tr style="animation: fadeIn 0.3s ease-out ${index * 50}ms both">
            <td class="label-medium" style="color: var(--md3-on-surface-variant);">${index + 1}</td>
            <td>
                <span class="title-medium">${escapeHtml(product.Nombre)}</span>
            </td>
            <td>
                <span class="label-large" style="color: var(--md3-primary);">$${product.Precio.toLocaleString('es-CO')}</span>
            </td>
            <td>
                <div class="table-actions">
                    <button class="icon-button" onclick="openEditDialog(${index})" aria-label="Editar ${escapeHtml(product.Nombre)}">
                        <span class="material-icons-outlined">edit</span>
                    </button>
                    <button class="icon-button" onclick="openConfirmDialog(${index})" aria-label="Eliminar ${escapeHtml(product.Nombre)}" style="color: var(--md3-error);">
                        <span class="material-icons-outlined">delete</span>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    countEl.textContent = `${productsToShow.length} producto${productsToShow.length !== 1 ? 's' : ''}`;
}

function renderProductChips() {
    const container = document.getElementById('product-chips');
    const categories = [...new Set(products.map(p => p.Nombre.split(' ')[0]))];
    
    container.innerHTML = categories.slice(0, 6).map(cat => `
        <button class="md3-chip md3-chip--outlined" onclick="filterByCategory('${cat}')">
            ${cat}
        </button>
    `).join('');
}

function filterByCategory(category) {
    const filtered = products.filter(p => p.Nombre.toLowerCase().includes(category.toLowerCase()));
    renderProducts(filtered);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function handleSearch(e) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        const query = e.target.value.toLowerCase().trim();
        if (!query) {
            renderProducts(products);
            return;
        }
        const filtered = products.filter(p => 
            p.Nombre.toLowerCase().includes(query) || 
            p.Precio.toString().includes(query)
        );
        renderProducts(filtered);
    }, 200);
}

function openAddDialog() {
    document.getElementById('dialog-title').textContent = 'Agregar Producto';
    document.getElementById('btn-save-text').textContent = 'Guardar';
    document.getElementById('product-index').value = -1;
    document.getElementById('product-name').value = '';
    document.getElementById('product-price').value = '';
    showScrim();
    productDialog.showModal();
    document.getElementById('product-name').focus();
}

function openEditDialog(index) {
    document.getElementById('dialog-title').textContent = 'Editar Producto';
    document.getElementById('btn-save-text').textContent = 'Actualizar';
    document.getElementById('product-index').value = index;
    document.getElementById('product-name').value = products[index].Nombre;
    document.getElementById('product-price').value = products[index].Precio;
    showScrim();
    productDialog.showModal();
    document.getElementById('product-name').focus();
}

function closeDialog() {
    productDialog.close();
    hideScrim();
}

function openConfirmDialog(index) {
    deleteIndex = index;
    document.getElementById('confirm-product-name').textContent = products[index].Nombre;
    showScrim();
    confirmDialog.showModal();
    document.getElementById('btn-confirm-delete').focus();
}

function closeConfirmDialog() {
    confirmDialog.close();
    hideScrim();
    deleteIndex = -1;
}

function closeAllDialogs() {
    if (confirmDialog.open) closeConfirmDialog();
    else if (productDialog.open) closeDialog();
}

function showScrim() {
    scrim.classList.remove('hidden');
}

function hideScrim() {
    if (!productDialog.open && !confirmDialog.open) {
        scrim.classList.add('hidden');
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const index = parseInt(document.getElementById('product-index').value);
    const name = document.getElementById('product-name').value.trim();
    const price = parseInt(document.getElementById('product-price').value);

    if (!name || isNaN(price) || price < 0) {
        showSnackbar('Completa todos los campos correctamente', 'error');
        return;
    }

    const productData = { Nombre: name, Precio: price };

    if (index === -1) {
        addProduct(productData);
    } else {
        updateProduct(index, productData);
    }
}

function addProduct(productData) {
    fetch(`${API_BASE}/admin/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    })
    .then(res => {
        if (!res.ok) throw new Error('Error al agregar');
        return res.json();
    })
    .then(() => {
        closeDialog();
        loadProducts();
        loadStats();
        showSnackbar(`"${productData.Nombre}" agregado correctamente`);
    })
    .catch(err => {
        console.error('Error:', err);
        showSnackbar('Error al agregar el producto', 'error');
    });
}

function updateProduct(index, productData) {
    fetch(`${API_BASE}/admin/products/${index}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    })
    .then(res => {
        if (!res.ok) throw new Error('Error al actualizar');
        return res.json();
    })
    .then(() => {
        closeDialog();
        loadProducts();
        showSnackbar(`"${productData.Nombre}" actualizado correctamente`);
    })
    .catch(err => {
        console.error('Error:', err);
        showSnackbar('Error al actualizar el producto', 'error');
    });
}

function confirmDelete() {
    if (deleteIndex >= 0) {
        deleteProduct(deleteIndex);
    }
}

function deleteProduct(index) {
    fetch(`${API_BASE}/admin/products/${index}`, {
        method: 'DELETE'
    })
    .then(res => {
        if (!res.ok) throw new Error('Error al eliminar');
        return res.json();
    })
    .then(() => {
        closeConfirmDialog();
        loadProducts();
        loadStats();
        showSnackbar('Producto eliminado correctamente');
    })
    .catch(err => {
        console.error('Error:', err);
        showSnackbar('Error al eliminar el producto', 'error');
    });
}

function showSnackbar(message, type = 'success') {
    const container = document.getElementById('snackbar-container');
    const snackbar = document.createElement('div');
    snackbar.className = 'md3-snackbar';
    
    const icon = type === 'error' ? 'error' : 'check_circle';
    snackbar.innerHTML = `
        <span class="material-icons-outlined">${icon}</span>
        <span>${message}</span>
    `;
    
    container.appendChild(snackbar);

    setTimeout(() => {
        snackbar.classList.add('exiting');
        setTimeout(() => snackbar.remove(), 300);
    }, 4000);
}
