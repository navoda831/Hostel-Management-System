// script.js - Updated with delete complaint functionality

// Login with API
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async e => {
        e.preventDefault();
        const reg = document.getElementById("regno").value;
        const pass = document.getElementById("password").value;
        const err = document.getElementById("loginError");

        if (!reg || !pass) {
            err.textContent = "All fields are required";
            return;
        }

        try {
            const response = await fetch('auth/login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    reg_no: reg,
                    password: pass
                })
            });

            const data = await response.json();
            
            if (data.success) {
                window.location.href = "home.php";
            } else {
                err.textContent = data.message;
            }
        } catch (error) {
            err.textContent = "Network error. Please try again.";
        }
    });
}

// Registration with API
// Registration with API - UPDATED VERSION
const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async e => {
        e.preventDefault();
        
        const reg = document.getElementById("regno").value;
        const pass = document.getElementById("pass").value;
        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const room = document.getElementById("room").value;
        const floor = document.getElementById("floor").value;
        const err = document.getElementById("regError");

        if (!reg || !pass || !name || !email || !floor) {
            err.textContent = "All fields are required";
            return;
        }

        if (pass.length < 6) {
            err.textContent = "Password must be at least 6 characters";
            return;
        }

        try {
            const response = await fetch('auth/register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    reg_no: reg,
                    password: pass,
                    full_name: name,
                    email: email,
                    room: room,
                    floor: floor
                })
            });

            const data = await response.json();
            
            if (data.success) {
                alert("Registration successful!");
                window.location.href = data.redirect;
            } else {
                err.textContent = data.message;
            }
        } catch (error) {
            err.textContent = "Network error. Please try again.";
        }
    });
}
// Load dashboard data
async function loadDashboardData() {
    try {
        const response = await fetch('api/dashboard.php');
        const data = await response.json();
        
        if (data.success) {
            // Update dashboard cards
            document.querySelector('.card:nth-child(1) strong').textContent = data.data.total_students;
            document.querySelector('.card:nth-child(2) strong').textContent = data.data.total_rooms;
            document.querySelector('.card:nth-child(3) strong').textContent = data.data.pending_complaints;
            document.querySelector('.card:nth-child(4) strong').textContent = 'Rs' + data.data.pending_payments;
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Load student data
async function loadStudentData() {
    try {
        const response = await fetch('api/students.php');
        const data = await response.json();
        
        if (data.success) {
            const table = document.querySelector('#students table');
            // Clear existing rows except header
            while (table.rows.length > 1) {
                table.deleteRow(1);
            }
            
            // Add new rows
            data.data.forEach(student => {
                const row = table.insertRow();
                row.innerHTML = `
                    <td>${student.reg_no}</td>
                    <td>${student.full_name}</td>
                    <td>${student.room_number}</td>
                    <td>${student.email|| 'N/A'}</td>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading student data:', error);
    }
}
// Load floor students
async function loadFloorStudents(floor) {
    try {
        const response = await fetch('api/get_floor_students.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                floor: floor
            })
        });
        
        const data = await response.json();
        const section = document.getElementById('floorStudentsSection');
        const title = document.getElementById('floorStudentsTitle');
        const table = document.getElementById('floorStudentsTable');
        
        if (data.success && data.students.length > 0) {
            title.textContent = `Students on Floor ${getOrdinal(floor)}`;
            
            let html = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: rgba(255,255,255,0.1);">
                            <th style="padding: 10px; text-align: left;">Reg No</th>
                            <th style="padding: 10px; text-align: left;">Name</th>
                            <th style="padding: 10px; text-align: left;">Room</th>
                            <th style="padding: 10px; text-align: left;">Email</th>
                            <th style="padding: 10px; text-align: left;">Phone</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            data.students.forEach(student => {
                html += `
                    <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                        <td style="padding: 10px;">${student.reg_no}</td>
                        <td style="padding: 10px;">${student.full_name}</td>
                        <td style="padding: 10px;">${student.room_number || 'N/A'}</td>
                        <td style="padding: 10px;">${student.email}</td>
                        <td style="padding: 10px;">${student.phone || 'N/A'}</td>
                    </tr>
                `;
            });
            
            html += `
                    </tbody>
                </table>
                <p style="margin-top: 10px; opacity: 0.8; font-size: 14px;">
                    Total students: ${data.students.length}
                </p>
            `;
            
            table.innerHTML = html;
            section.style.display = 'block';
            
            // Scroll to the students section
            section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            title.textContent = `Floor ${getOrdinal(floor)}`;
            table.innerHTML = `
                <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.5);">
                    <i class="fas fa-users" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <h3>No Students Found</h3>
                    <p>There are no students assigned to this floor yet.</p>
                </div>
            `;
            section.style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading floor students:', error);
        const table = document.getElementById('floorStudentsTable');
        table.innerHTML = '<p style="color: var(--danger); text-align: center;">Error loading students</p>';
    }
}

// Show all students
async function showAllStudents() {
    try {
        const response = await fetch('api/get_students.php');
        const data = await response.json();
        
        const section = document.getElementById('floorStudentsSection');
        const title = document.getElementById('floorStudentsTitle');
        const table = document.getElementById('floorStudentsTable');
        
        if (data.success && data.data.length > 0) {
            title.textContent = 'All Students in Hostel';
            
            // Group students by floor
            const studentsByFloor = {};
            data.data.forEach(student => {
                const floor = student.floor || 'Unassigned';
                if (!studentsByFloor[floor]) {
                    studentsByFloor[floor] = [];
                }
                studentsByFloor[floor].push(student);
            });
            
            let html = '';
            
            // Display each floor's students
            Object.keys(studentsByFloor).sort().forEach(floor => {
                const students = studentsByFloor[floor];
                const floorName = floor === 'Unassigned' ? 'Unassigned' : `${getOrdinal(parseInt(floor))} Floor`;
                
                html += `
                    <div style="margin-bottom: 30px;">
                        <h3 style="color: var(--accent); margin-bottom: 10px; padding-bottom: 5px; border-bottom: 1px solid rgba(255,255,255,0.1);">
                            ${floorName} (${students.length} student${students.length !== 1 ? 's' : ''})
                        </h3>
                        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                            <thead>
                                <tr style="background: rgba(255,255,255,0.1);">
                                    <th style="padding: 10px; text-align: left;">Reg No</th>
                                    <th style="padding: 10px; text-align: left;">Name</th>
                                    <th style="padding: 10px; text-align: left;">Room</th>
                                    <th style="padding: 10px; text-align: left;">Email</th>
                                    <th style="padding: 10px; text-align: left;">Phone</th>
                                </tr>
                            </thead>
                            <tbody>
                `;
                
                students.forEach(student => {
                    html += `
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                            <td style="padding: 10px;">${student.reg_no}</td>
                            <td style="padding: 10px;">${student.full_name}</td>
                            <td style="padding: 10px;">${student.room_number || 'N/A'}</td>
                            <td style="padding: 10px;">${student.email}</td>
                            <td style="padding: 10px;">${student.phone || 'N/A'}</td>
                        </tr>
                    `;
                });
                
                html += `
                            </tbody>
                        </table>
                    </div>
                `;
            });
            
            table.innerHTML = html;
            section.style.display = 'block';
            section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    } catch (error) {
        console.error('Error loading all students:', error);
    }
}

// Helper function for ordinal numbers
function getOrdinal(n) {
    if (n === 1) return '1st';
    if (n === 2) return '2nd';
    if (n === 3) return '3rd';
    if (n === 4) return '4th';
    return n + 'th';
}
// Update room statistics
function updateRoomStatistics(rooms) {
    let totalRooms = rooms.length;
    let availableRooms = 0;
    let occupiedRooms = 0;
    let vacantBeds = 0;
    
    rooms.forEach(room => {
        if (room.status === 'available' && room.occupied < room.capacity) {
            availableRooms++;
        }
        if (room.status === 'occupied') {
            occupiedRooms++;
        }
        vacantBeds += (room.capacity - room.occupied);
    });
    
    document.getElementById('total-rooms').textContent = totalRooms;
    document.getElementById('available-rooms').textContent = availableRooms;
    document.getElementById('occupied-rooms').textContent = occupiedRooms;
    document.getElementById('vacant-beds').textContent = vacantBeds;
}

// Update filterRooms function to also show floor students
function filterRooms(floor) {
    // Update active button
    document.querySelectorAll('#rooms .floor-filter:first-child .filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Update slider title
    const title = document.getElementById('sliderTitle');
    if (floor === 'all') {
        title.textContent = 'All Rooms';
    } else {
        title.textContent = `Floor ${getOrdinal(floor)} Rooms`;
    }
    
    // Load filtered rooms
    loadRoomsData(floor === 'all' ? null : floor);
    
    // Show/hide floor students section
    const floorSection = document.getElementById('floorStudentsSection');
    if (floor === 'all') {
        floorSection.style.display = 'none';
    } else {
        loadFloorStudents(floor);
    }
}

// Update room loading function to accept floor parameter
async function loadRoomsData(floor = null) {
    try {
        let url = 'api/rooms.php';
        if (floor) {
            url += `?floor=${floor}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        // Update statistics
        updateRoomStatistics(data.data);
        
        // Update rooms slider
        const slider = document.getElementById('roomsSlider');
        if (data.success && data.data.length > 0) {
            let html = '';
            data.data.forEach(room => {
                const vacancy = room.capacity - room.occupied;
                const occupancyPercent = (room.occupied / room.capacity) * 100;
                
                // Determine occupancy level for color
                let occupancyClass = 'occupancy-low';
                if (occupancyPercent > 50 && occupancyPercent < 80) {
                    occupancyClass = 'occupancy-medium';
                } else if (occupancyPercent >= 80) {
                    occupancyClass = 'occupancy-high';
                }
                
                html += `
                    <div class="room-card ${room.status}">
                        <div class="room-number">${room.room_number}</div>
                        <div class="room-status status-${room.status}">
                            ${room.status}
                        </div>
                        <div class="room-details">
                            <div><i class="fas fa-layer-group"></i> Floor ${room.floor}</div>
                            <div><i class="fas fa-building"></i> Block ${room.hostel_block}</div>
                            <div><i class="fas fa-users"></i> ${room.occupied}/${room.capacity}</div>
                        </div>
                        
                        <div class="room-occupancy">
                            <div style="font-size: 12px; margin-bottom: 5px;">Occupancy</div>
                            <div class="occupancy-bar">
                                <div class="occupancy-fill ${occupancyClass}" style="width: ${occupancyPercent}%"></div>
                            </div>
                        </div>
                        
                        <div class="room-actions">
                            <button class="action-btn" onclick="viewRoomStudents('${room.room_number}')">
                                <i class="fas fa-eye"></i> View Students
                            </button>
                        </div>
                    </div>
                `;
            });
            slider.innerHTML = html;
        } else {
            slider.innerHTML = `
                <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.5); width: 100%;">
                    <i class="fas fa-door-closed" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <h3>No Rooms Found</h3>
                    <p>${floor ? `No rooms available on Floor ${getOrdinal(floor)}` : 'No rooms available in the system'}</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading rooms:', error);
        document.getElementById('roomsSlider').innerHTML = 
            '<div style="text-align: center; padding: 40px; color: var(--danger);">Error loading rooms</div>';
    }
}

// Function to view students in a specific room
async function viewRoomStudents(roomNumber) {
    try {
        const response = await fetch(`api/get_room_occupants.php?room_number=${roomNumber}`);
        const data = await response.json();
        
        const section = document.getElementById('floorStudentsSection');
        const title = document.getElementById('floorStudentsTitle');
        const table = document.getElementById('floorStudentsTable');
        
        if (data.success) {
            title.textContent = `Students in Room ${roomNumber}`;
            
            if (data.occupants && data.occupants.length > 0) {
                let html = `
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: rgba(255,255,255,0.1);">
                                <th style="padding: 10px; text-align: left;">Reg No</th>
                                <th style="padding: 10px; text-align: left;">Name</th>
                                <th style="padding: 10px; text-align: left;">Email</th>
                                <th style="padding: 10px; text-align: left;">Phone</th>
                                <th style="padding: 10px; text-align: left;">Faculty</th>
                            </tr>
                        </thead>
                        <tbody>
                `;
                
                data.occupants.forEach(student => {
                    html += `
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <td style="padding: 10px;">${student.reg_no}</td>
                            <td style="padding: 10px;">${student.full_name}</td>
                            <td style="padding: 10px;">${student.email}</td>
                            <td style="padding: 10px;">${student.phone || 'N/A'}</td>
                            <td style="padding: 10px;">${student.faculty || 'N/A'}</td>
                        </tr>
                    `;
                });
                
                html += `
                        </tbody>
                    </table>
                    <p style="margin-top: 10px; opacity: 0.8; font-size: 14px;">
                        Total occupants: ${data.occupants.length}
                    </p>
                `;
            } else {
                html = `
                    <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.5);">
                        <i class="fas fa-bed" style="font-size: 48px; margin-bottom: 15px;"></i>
                        <h3>Room is Empty</h3>
                        <p>No students are currently assigned to this room.</p>
                    </div>
                `;
            }
            
            table.innerHTML = html;
            section.style.display = 'block';
            section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    } catch (error) {
        console.error('Error loading room occupants:', error);
    }
}

function showSection(id) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    
    // Load data for the active section
    switch(id) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'students':
            loadStudentData();
            break;
        case 'rooms':
            loadRoomsData();
            break;
        case 'complaints':
            loadComplaintsData();
            break;
        case 'payment':
            loadPaymentData();
            break;
    }
}

function logout() {
    window.location.href = "auth/logout.php";
}

// Load dashboard data on page load
if (window.location.pathname.includes('home.php') || window.location.pathname.includes('home.html')) {
    document.addEventListener('DOMContentLoaded', loadDashboardData);
}

// Complaint Functions
function showComplaintForm() {
    document.getElementById('complaintForm').style.display = 'block';
    document.getElementById('newComplaintForm').reset();
    document.getElementById('complaintError').textContent = '';
}

function hideComplaintForm() {
    document.getElementById('complaintForm').style.display = 'none';
}

// Load complaints data
async function loadComplaintsData() {
    try {
        const response = await fetch('api/complaints.php');
        const data = await response.json();
        
        const complaintsList = document.getElementById('complaintsList');
        
        if (data.success && data.data && data.data.length > 0) {
            let html = `
                <div style="display: grid; gap: 15px;">
                    ${data.data.map(complaint => `
                        <div class="complaint-item" id="complaint-${complaint.id}">
                            <div class="complaint-header">
                                <div>
                                    <h4 style="margin: 0 0 5px 0; color: var(--accent);">
                                        ${complaint.complaint_type}
                                    </h4>
                                    <p style="margin: 0; opacity: 0.9;">${complaint.description}</p>
                                </div>
                                <div style="text-align: right;">
                                    <span class="complaint-status status-${complaint.status}">
                                        ${complaint.status}
                                    </span>
                                    <p class="complaint-date">
                                        ${new Date(complaint.created_at).toLocaleDateString()}
                                    </p>
                                    ${complaint.status === 'pending' ? `
                                    <button class="action-btn btn-danger" onclick="deleteComplaint(${complaint.id})" 
                                            style="margin-top: 10px; padding: 5px 10px; font-size: 12px;">
                                        <i class="fas fa-trash"></i> Delete
                                    </button>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            
            complaintsList.innerHTML = html;
        } else if (data.success && data.data.length === 0) {
            complaintsList.innerHTML = `
                <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.5);">
                    <i class="fas fa-inbox" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <h3>No Complaints Found</h3>
                    <p>You haven't submitted any complaints yet.</p>
                    <button class="action-btn" onclick="showComplaintForm()" 
                            style="background: var(--accent); color: #000; margin-top: 10px;">
                        Submit Your First Complaint
                    </button>
                </div>
            `;
        } else {
            complaintsList.innerHTML = `<p class="error">${data.message || 'Failed to load complaints'}</p>`;
        }
    } catch (error) {
        console.error('Error loading complaints:', error);
        document.getElementById('complaintsList').innerHTML = 
            `<p class="error">Error loading complaints. Please try again.</p>`;
    }
}

// Delete complaint function
// Delete complaint function - UPDATED
async function deleteComplaint(complaintId) {
    if (!confirm('Are you sure you want to delete this complaint? This action cannot be undone.')) {
        return;
    }
    
    try {
        // Try DELETE method first
        const response = await fetch('api/complaints.php', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                complaint_id: complaintId
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Complaint deleted successfully!');
            // Remove the complaint from the UI
            const complaintElement = document.getElementById(`complaint-${complaintId}`);
            if (complaintElement) {
                complaintElement.style.opacity = '0.5';
                complaintElement.style.transition = 'opacity 0.3s';
                setTimeout(() => {
                    complaintElement.remove();
                    // If no complaints left, show empty state
                    const complaintsList = document.getElementById('complaintsList');
                    if (complaintsList.children.length === 1 && complaintsList.children[0].classList.contains('complaint-item')) {
                        loadComplaintsData(); // Reload to show empty state
                    }
                }, 300);
            }
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('DELETE method failed, trying POST:', error);
        // Fallback to POST method
        try {
            const response = await fetch('api/complaints.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'delete',
                    complaint_id: complaintId
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                alert('Complaint deleted successfully!');
                // Remove the complaint from the UI
                const complaintElement = document.getElementById(`complaint-${complaintId}`);
                if (complaintElement) {
                    complaintElement.style.opacity = '0.5';
                    complaintElement.style.transition = 'opacity 0.3s';
                    setTimeout(() => {
                        complaintElement.remove();
                        // If no complaints left, show empty state
                        const complaintsList = document.getElementById('complaintsList');
                        if (complaintsList.children.length === 1 && complaintsList.children[0].classList.contains('complaint-item')) {
                            loadComplaintsData(); // Reload to show empty state
                        }
                    }, 300);
                }
            } else {
                alert('Error: ' + data.message);
            }
        } catch (postError) {
            console.error('Error deleting complaint:', postError);
            alert('Network error. Please try again.');
        }
    }
}
// SINGLE Complaint submission handler
async function handleComplaintSubmit(e) {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling
    
    console.log('Complaint form submitted - single handler');
    
    const type = document.getElementById('complaintType').value;
    const description = document.getElementById('complaintDesc').value.trim();
    const errorEl = document.getElementById('complaintError');
    
    if (!description) {
        errorEl.textContent = 'Please enter a description';
        return;
    }
    
    if (description.length < 10) {
        errorEl.textContent = 'Description must be at least 10 characters';
        return;
    }
    
    // Disable submit button to prevent multiple submissions
    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    }
    
    try {
        console.log('Submitting complaint:', { type, description });
        const response = await fetch('api/complaints.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                type: type,
                description: description
            })
        });
        
        const data = await response.json();
        console.log('Response:', data);
        
        if (data.success) {
            alert('✅ Complaint submitted successfully!');
            hideComplaintForm();
            loadComplaintsData(); // Refresh list
        } else {
            errorEl.style.color = 'var(--danger)';
            errorEl.textContent = data.message || 'Failed to submit complaint';
            // Re-enable button on error
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Complaint';
            }
        }
    } catch (error) {
        console.error('Error submitting complaint:', error);
        errorEl.style.color = 'var(--danger)';
        errorEl.textContent = 'Network error. Please try again.';
        // Re-enable button on error
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Complaint';
        }
    }
}

// Helper functions
function getStatusColor(status, light = false) {
    const colors = {
        'pending': light ? 'rgba(253, 203, 110, 0.2)' : '#fdcb6e',
        'in-progress': light ? 'rgba(0, 184, 148, 0.2)' : '#00b894',
        'resolved': light ? 'rgba(255, 255, 255, 0.3)' : '#4facfe'
    };
    return colors[status] || '#999';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showSection(id) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    
    // Update sidebar active state
    document.querySelectorAll(".sidebar li").forEach(li => li.classList.remove("active"));
    const activeLi = Array.from(document.querySelectorAll(".sidebar li")).find(li => 
        li.textContent.toLowerCase().includes(id.toLowerCase()) || 
        (id === 'dashboard' && li.textContent.toLowerCase() === 'dashboard')
    );
    if (activeLi) activeLi.classList.add("active");
    
    // Load data for the active section
    switch(id) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'students':
            loadStudentData();
            break;
        case 'rooms':
            loadRoomsData();
            break;
        case 'complaints':
            loadComplaintsData();
            break;
        case 'payment':
            loadPaymentData();
            break;
    }
}

// Initialize complaint system
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded - initializing complaint system');
    
    // Check if we're on home.php
    if (window.location.pathname.includes('home.php') || window.location.pathname.includes('home.html')) {
        // Initialize complaint form
        const complaintForm = document.getElementById('newComplaintForm');
        if (complaintForm) {
            console.log('Found complaint form - setting up single listener');
            
            // Remove any existing listeners by cloning the form
            const newForm = complaintForm.cloneNode(true);
            complaintForm.parentNode.replaceChild(newForm, complaintForm);
            
            // Add single event listener to the new form
            newForm.addEventListener('submit', handleComplaintSubmit);
        }
    }
});

// Admin Login
const adminLoginForm = document.getElementById("adminLoginForm");
if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", async e => {
        e.preventDefault();
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;
        const err = document.getElementById("loginError");

        if (!username || !password) {
            err.textContent = "All fields are required";
            return;
        }

        try {
            const response = await fetch('auth/admin_login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const data = await response.json();
            
            if (data.success) {
                window.location.href = data.redirect;
            } else {
                err.textContent = data.message;
            }
        } catch (error) {
            err.textContent = "Network error. Please try again.";
        }
    });
}