// ============ DATA STORAGE ============
let users = [];
let donors = [];
let hospitals = [];
let currentUser = null;
let lastUsersData = '';
let lastDonorsData = '';
let autoRefreshInterval = null;

// Load data from JSON files on startup
async function loadData() {
    try {
        // Load users from JSON file
        const usersResponse = await fetch('users.json?t=' + new Date().getTime());
        if (usersResponse.ok) {
            const newUsersData = await usersResponse.text();

            // Check if data has changed
            if (newUsersData !== lastUsersData) {
                users = JSON.parse(newUsersData);
                lastUsersData = newUsersData;
                console.log('Users loaded/updated from JSON:', users);
            }
        }
    } catch (e) {
        console.log('No users.json found, starting fresh');
        users = [];
    }

    try {
        // Load donors from JSON file
        const donorsResponse = await fetch('donors.json?t=' + new Date().getTime());
        if (donorsResponse.ok) {
            const newDonorsData = await donorsResponse.text();

            // Check if data has changed
            if (newDonorsData !== lastDonorsData) {
                donors = JSON.parse(newDonorsData);
                lastDonorsData = newDonorsData;
                console.log('Donors loaded/updated from JSON:', donors);

                // Auto-refresh search results if on request tab
                const requestTab = document.getElementById('requestTab');
                const searchBloodGroup = document.getElementById('searchBloodGroup');
                if (requestTab && requestTab.style.display !== 'none' && searchBloodGroup.value) {
                    searchDonors();
                }
            }
        }
    } catch (e) {
        console.log('No donors.json found, starting fresh');
        donors = [];
    }

    try {
        // Load hospitals from JSON file
        const hospitalsResponse = await fetch('hospitals.json?t=' + new Date().getTime());
        if (hospitalsResponse.ok) {
            hospitals = await hospitalsResponse.json();
            console.log('Hospitals loaded from JSON:', hospitals);
        }
    } catch (e) {
        console.log('No hospitals.json found');
        hospitals = [];
    }
}

// Start auto-refresh polling
function startAutoRefresh() {
    // Clear any existing interval
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }

    // Poll for changes every 3 seconds
    autoRefreshInterval = setInterval(() => {
        loadData();
    }, 3000);

    console.log('Auto-refresh started - checking for updates every 3 seconds');
}

// Stop auto-refresh polling
function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
        console.log('Auto-refresh stopped');
    }
}

// Download JSON file
function downloadJSON(data, filename) {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// Export Users JSON
function exportUsers() {
    downloadJSON(users, 'users.json');
    alert('users.json downloaded!');
}

// Export Donors JSON
function exportDonors() {
    downloadJSON(donors, 'donors.json');
    alert('donors.json downloaded!');
}

// ============ AUTH FUNCTIONS ============

function showSignup() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
}

function showLogin() {
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
}

// Login Function
function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (email == '' || password == '') {
        alert('Please fill all fields!');
        return;
    }

    // Find user in array
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        currentUser = user;
        showDashboard(user);
    } else {
        alert('Invalid email or password!');
    }
}

// Signup Function
function signup() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('signupEmail').value;
    const phone = document.getElementById('phone').value;
    const bloodGroup = document.getElementById('bloodGroup').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate fields
    if (!firstName || !lastName || !email || !phone || !bloodGroup || !password || !confirmPassword) {
        alert('Please fill all fields!');
        return;
    }

    if (password != confirmPassword) {
        alert('Passwords do not match!');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters!');
        return;
    }

    // Check if email exists
    if (users.find(u => u.email === email)) {
        alert('Email already registered! Please login.');
        return;
    }

    // Create user object
    const user = {
        firstName,
        lastName,
        email,
        phone,
        bloodGroup,
        password
    };

    // Add to array
    users.push(user);

    // Show JSON in console
    console.log('Users JSON:', JSON.stringify(users, null, 2));

    alert('Account Created Successfully!');
    showLogin();

    // Clear form
    document.getElementById('firstName').value = '';
    document.getElementById('lastName').value = '';
    document.getElementById('signupEmail').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('bloodGroup').value = '';
    document.getElementById('signupPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

// Logout Function
function logout() {
    currentUser = null;
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('authSection').style.display = 'flex';
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

// Show Dashboard
function showDashboard(user) {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('dashboardSection').style.display = 'block';
    document.getElementById('welcomeUser').textContent = 'Welcome, ' + user.firstName;
}

// ============ TAB FUNCTIONS ============

function showTab(tabName) {
    document.getElementById('donorTab').style.display = 'none';
    document.getElementById('requestTab').style.display = 'none';

    document.querySelectorAll('.tab-btn').forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabName).style.display = 'block';
    event.target.classList.add('active');
}

// ============ DONOR FUNCTIONS ============

document.getElementById("donorForm").addEventListener("submit", function (e) {
    e.preventDefault();

    let donor = {
        name: document.getElementById("donorName").value,
        age: document.getElementById("donorAge").value,
        gender: document.getElementById("donorGender").value,
        address: document.getElementById("donorAddress").value,
        bloodGroup: document.getElementById("donorBloodGroup").value,
        contact: document.getElementById("donorPhone").value
    };

    donors.push(donor);

    console.log(JSON.stringify(donors, null, 2));

    alert("Donor Registered Successfully!");

    document.getElementById("donorForm").reset();
});

// ============ SEARCH FUNCTIONS ============

function searchDonors() {
    const bloodGroup = document.getElementById('searchBloodGroup').value;
    const resultsDiv = document.getElementById('searchResults');

    if (!bloodGroup) {
        alert('Please select a blood group!');
        return;
    }

    // Filter donors by blood group
    const matchingDonors = donors.filter(donor => donor.bloodGroup === bloodGroup);

    if (matchingDonors.length === 0) {
        resultsDiv.innerHTML = '<p class="no-results">No donors found for blood group ' + bloodGroup + '</p>';
    } else {
        let html = '<h3>Found ' + matchingDonors.length + ' donor(s) for ' + bloodGroup + '</h3>';
        html += '<div class="donor-cards">';

        matchingDonors.forEach(donor => {
            html += `
                <div class="donor-card">
                    <div class="blood-badge">${donor.bloodGroup}</div>
                    <h4>${donor.name}</h4>
                    <p><strong>Age:</strong> ${donor.age} years</p>
                    <p><strong>Gender:</strong> ${donor.gender}</p>
                    <p><strong>Address:</strong> ${donor.address}</p>
                    <p><strong>Contact:</strong> ${donor.contact}</p>
                </div>
            `;
        });

        html += '</div>';
        resultsDiv.innerHTML = html;
    }
}

// ============ EMERGENCY FUNCTIONS ============

function showEmergency() {
    const modal = document.getElementById('emergencyModal');
    const body = document.getElementById('emergencyBody');
    
    modal.style.display = 'flex';
    
    if (hospitals.length === 0) {
        body.innerHTML = '<p class="no-results">No hospital data available</p>';
        return;
    }
    
    let html = '<div class="hospital-list">';
    
    hospitals.forEach(hospital => {
        html += `
            <div class="hospital-card">
                <div class="hospital-header">
                    <h3>${hospital.name}</h3>
                    <span class="hospital-type">${hospital.type}</span>
                </div>
                <p class="hospital-location">📍 ${hospital.location}</p>
                <div class="ambulance-info">
                    <span class="ambulance-label">🚑 Ambulance:</span>
                    <a href="tel:${hospital.ambulance}" class="ambulance-number">${hospital.ambulance}</a>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    body.innerHTML = html;
}

function closeEmergency() {
    document.getElementById('emergencyModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('emergencyModal');
    if (event.target === modal) {
        closeEmergency();
    }
}

// ============ INITIALIZE ============

window.onload = function () {
    loadData();
    startAutoRefresh(); // Start polling for JSON updates
};
