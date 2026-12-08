// State Management
let customers = [];
let purchases = [];
let payments = [];
let currentUser = null;
let currentOpenCustomerId = null;

// DOM Elements
const customerGrid = document.getElementById('customerGrid');
const totalCustomersBadge = document.getElementById('totalCustomersBadge');
const noCustomersMessage = document.getElementById('noCustomersMessage');
const searchInput = document.getElementById('searchInput');

// Authentication Check
auth.onAuthStateChanged((user) => {
    if (!user) {
        window.location.href = 'login.html';
    } else {
        currentUser = user;
        const userDropdownContainer = document.getElementById('userDropdownContainer');
        const shopkeeperEmail = document.getElementById('shopkeeperEmail');
        if (userDropdownContainer && shopkeeperEmail) {
            shopkeeperEmail.textContent = user.displayName || user.email;
            const mainShopNameDisplay = document.getElementById('mainShopNameDisplay');
            if (mainShopNameDisplay) {
                mainShopNameDisplay.textContent = user.displayName || 'Welcome!';
            }
            userDropdownContainer.classList.remove('hidden');
        }
        setupRealtimeListeners();
    }
});

// Logout Event
document.getElementById('logoutBtn').addEventListener('click', () => {
    auth.signOut();
});

// Firestore Real-Time Listeners
function setupRealtimeListeners() {
    if (!currentUser) return;
    
    const userRef = db.collection('users').doc(currentUser.uid);

    // Listen to Customers
    userRef.collection('customers').orderBy('createdAt', 'desc').onSnapshot(snapshot => {
        customers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderCustomers(searchInput.value);
        if (currentOpenCustomerId) renderTransactionHistory(currentOpenCustomerId);
    }, error => {
        console.error("Error fetching customers:", error);
    });

    // Listen to Purchases
    userRef.collection('purchases').onSnapshot(snapshot => {
        purchases = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderCustomers(searchInput.value);
        if (currentOpenCustomerId) renderTransactionHistory(currentOpenCustomerId);
    });

    // Listen to Payments
    userRef.collection('payments').onSnapshot(snapshot => {
        payments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderCustomers(searchInput.value);
        if (currentOpenCustomerId) renderTransactionHistory(currentOpenCustomerId);
    });
}

// Utility: Format currency
function formatCurrency(amount) {
    return `₹${parseFloat(amount).toFixed(2)}`;
}

// Format Date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Calculate Total Credit for a customer
function getCustomerTotalCredit(customerId) {
    const customerPurchases = purchases.filter(p => p.customerId === customerId);
    const totalPurchases = customerPurchases.reduce((sum, p) => sum + parseFloat(p.price), 0);
    
    const customerPayments = payments.filter(p => p.customerId === customerId);
    const totalPayments = customerPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    
    return totalPurchases - totalPayments;
}

// Render Customers
function renderCustomers(filterText = '') {
    customerGrid.innerHTML = '';
    
    const filteredCustomers = customers.filter(c => 
        c.name.toLowerCase().includes(filterText.toLowerCase()) || 
        c.phone.includes(filterText)
    );

    totalCustomersBadge.textContent = filteredCustomers.length;

    if (filteredCustomers.length === 0) {
        noCustomersMessage.classList.remove('hidden');
    } else {
        noCustomersMessage.classList.add('hidden');
        
        filteredCustomers.forEach(customer => {
            const totalCredit = getCustomerTotalCredit(customer.id);
            const isSettled = totalCredit <= 0;
            
            const card = document.createElement('div');
            card.className = 'customer-card';
            card.onclick = () => openCustomerDetails(customer.id);
            
            const initial = customer.name.charAt(0).toUpperCase();
            
            card.innerHTML = `
                <div class="card-header">
                    <div class="avatar">${initial}</div>
                    <div class="customer-info">
                        <h3>${customer.name}</h3>
                        <p><i class="fa-solid fa-phone"></i> ${customer.phone}</p>
                    </div>
                </div>
                <div class="card-footer">
                    <span class="credit-badge ${isSettled ? 'settled' : ''}">
                        Due: ${formatCurrency(totalCredit > 0 ? totalCredit : 0)}
                    </span>
                </div>
            `;
            
            customerGrid.appendChild(card);
        });
    }
}

// Search functionality
searchInput.addEventListener('input', (e) => {
    renderCustomers(e.target.value);
});

// Modal Logic
function openModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

// Close modals and dropdowns when clicking outside
window.addEventListener('click', (e) => {
    // Modals
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.add('hidden');
    }
    
    // Dropdown
    const dropdownMenu = document.getElementById('userDropdownMenu');
    const dropdownBtn = document.getElementById('shopkeeperInfoBtn');
    if (dropdownMenu && !dropdownMenu.classList.contains('hidden')) {
        if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
            dropdownMenu.classList.add('hidden');
        }
    }
});

// User Dropdown Logic
window.toggleUserDropdown = function() {
    const dropdownMenu = document.getElementById('userDropdownMenu');
    if (dropdownMenu) {
        dropdownMenu.classList.toggle('hidden');
    }
};

// Profile Modal Logic
window.openProfileModal = function() {
    if (currentUser) {
        const dropdownMenu = document.getElementById('userDropdownMenu');
        if (dropdownMenu) dropdownMenu.classList.add('hidden'); // Close dropdown when opening modal
        
        document.getElementById('displayName').value = currentUser.displayName || '';
        openModal('profileModal');
    }
};

const profileForm = document.getElementById('profileForm');
if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newName = document.getElementById('displayName').value.trim();
        const saveBtn = document.getElementById('saveProfileBtn');
        
        if (currentUser) {
            saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
            saveBtn.disabled = true;
            
            try {
                await currentUser.updateProfile({
                    displayName: newName
                });
                document.getElementById('shopkeeperEmail').textContent = newName || currentUser.email;
                const mainShopNameDisplay = document.getElementById('mainShopNameDisplay');
                if (mainShopNameDisplay) {
                    mainShopNameDisplay.textContent = newName || 'Welcome!';
                }
                closeModal('profileModal');
            } catch (error) {
                alert("Error updating profile: " + error.message);
            } finally {
                saveBtn.innerHTML = 'Save Changes';
                saveBtn.disabled = false;
            }
        }
    });
}

// Add Customer Event
document.getElementById('addCustomerBtn').addEventListener('click', () => {
    openModal('addCustomerModal');
});

document.getElementById('addCustomerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    
    const newCustomer = {
        name,
        phone,
        createdAt: new Date().toISOString()
    };
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('customers').add(newCustomer);
        document.getElementById('addCustomerForm').reset();
        closeModal('addCustomerModal');
    } catch (error) {
        alert("Error adding customer. Check Firestore rules: " + error.message);
    }
});

// Delete Customer Logic
let customerToDelete = null;

window.confirmDeleteCustomer = function() {
    customerToDelete = document.getElementById('currentCustomerId').value;
    openModal('deleteWarningModal');
};

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (customerToDelete) {
        try {
            const userRef = db.collection('users').doc(currentUser.uid);
            
            // Delete customer doc
            await userRef.collection('customers').doc(customerToDelete).delete();
            
            // Delete associated purchases and payments
            const purchasesToDelete = purchases.filter(p => p.customerId === customerToDelete);
            purchasesToDelete.forEach(p => userRef.collection('purchases').doc(p.id).delete());
            
            const paymentsToDelete = payments.filter(p => p.customerId === customerToDelete);
            paymentsToDelete.forEach(p => userRef.collection('payments').doc(p.id).delete());

            closeModal('deleteWarningModal');
            closeModal('customerDetailsModal');
            customerToDelete = null;
        } catch (error) {
            alert("Error deleting customer: " + error.message);
        }
    }
});

// Customer Details Logic
function openCustomerDetails(customerId) {
    currentOpenCustomerId = customerId;
    const customer = customers.find(c => c.id === customerId);
    
    if(!customer) return;

    document.getElementById('detailCustomerName').textContent = customer.name;
    document.getElementById('detailCustomerPhone').querySelector('span').textContent = customer.phone;
    document.getElementById('detailCustomerPhone').href = `tel:${customer.phone}`;
    document.getElementById('currentCustomerId').value = customer.id;
    
    // Set default dates to today
    document.getElementById('purchaseDate').valueAsDate = new Date();
    document.getElementById('paymentDate').valueAsDate = new Date();
    
    renderTransactionHistory(customerId);
    openModal('customerDetailsModal');
}

function renderTransactionHistory(customerId) {
    const tableBody = document.getElementById('transactionTableBody');
    const noTransactionsMessage = document.getElementById('noTransactionsMessage');
    const detailTotalCredit = document.getElementById('detailTotalCredit');
    const creditSummaryBox = document.querySelector('.credit-summary');
    
    tableBody.innerHTML = '';
    
    // Combine purchases and payments into one transactions array
    const customerPurchases = purchases.filter(p => p.customerId === customerId).map(p => ({...p, type: 'purchase'}));
    const customerPayments = payments.filter(p => p.customerId === customerId).map(p => ({
        ...p, 
        type: 'payment', 
        item: p.utr ? `Payment (UTR: ${p.utr})` : 'Payment Received', 
        price: p.amount
    }));
    
    const transactions = [...customerPurchases, ...customerPayments].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const totalCredit = getCustomerTotalCredit(customerId);
    const dueAmount = totalCredit > 0 ? totalCredit : 0;
    detailTotalCredit.textContent = formatCurrency(dueAmount);
    
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
        const smsMessage = `Hello ${customer.name}, this is a reminder from Shopkeeper Credit Management. Your total due amount is ₹${dueAmount}. Please clear your dues at your earliest convenience.`;
        document.getElementById('detailCustomerSMS').href = `sms:${customer.phone}?body=${encodeURIComponent(smsMessage)}`;
    }
    
    if (totalCredit <= 0) {
        detailTotalCredit.classList.add('settled');
        creditSummaryBox.classList.add('settled');
    } else {
        detailTotalCredit.classList.remove('settled');
        creditSummaryBox.classList.remove('settled');
    }

    if (transactions.length === 0) {
        noTransactionsMessage.classList.remove('hidden');
        document.getElementById('transactionTable').style.display = 'none';
    } else {
        noTransactionsMessage.classList.add('hidden');
        document.getElementById('transactionTable').style.display = 'table';
        
        transactions.forEach(transaction => {
            const tr = document.createElement('tr');
            const isPayment = transaction.type === 'payment';
            
            tr.innerHTML = `
                <td>${formatDate(transaction.date)}</td>
                <td>${transaction.item}</td>
                <td>
                    <span class="type-badge ${isPayment ? 'type-payment' : 'type-purchase'}">
                        ${isPayment ? 'Payment' : 'Purchase'}
                    </span>
                </td>
                <td style="${isPayment ? 'color: var(--success-color); font-weight: bold;' : 'color: var(--danger-color); font-weight: bold;'}">
                    ${isPayment ? '-' : '+'}${formatCurrency(transaction.price)}
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }
}

// Add Purchase Event
document.getElementById('addPurchaseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const customerId = document.getElementById('currentCustomerId').value;
    const date = document.getElementById('purchaseDate').value;
    const item = document.getElementById('purchaseItem').value;
    const price = document.getElementById('purchasePrice').value;
    
    const newPurchase = {
        customerId,
        date,
        item,
        price,
        createdAt: new Date().toISOString()
    };
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('purchases').add(newPurchase);
        document.getElementById('addPurchaseForm').reset();
        document.getElementById('purchaseDate').valueAsDate = new Date();
    } catch (error) {
        alert("Error adding purchase: " + error.message);
    }
});

// Add Payment Event
document.getElementById('addPaymentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const customerId = document.getElementById('currentCustomerId').value;
    const date = document.getElementById('paymentDate').value;
    const amount = document.getElementById('paymentAmount').value;
    const utr = document.getElementById('paymentUtr').value.trim();
    
    const newPayment = {
        customerId,
        date,
        amount,
        utr,
        createdAt: new Date().toISOString()
    };
    
    try {
        await db.collection('users').doc(currentUser.uid).collection('payments').add(newPayment);
        document.getElementById('addPaymentForm').reset();
        document.getElementById('paymentDate').valueAsDate = new Date();
    } catch (error) {
        alert("Error adding payment: " + error.message);
    }
});

// Unregister Service Worker to prevent caching issues during development
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(registrations) {
        for(let registration of registrations) {
            registration.unregister();
            console.log('ServiceWorker unregistered successfully');
        }
    });
}
