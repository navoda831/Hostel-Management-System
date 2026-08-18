<?php
// home.php
require_once 'config/session.php';

$session = new SessionManager();
$session->requireLogin();
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>UniNest Dashboard</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body class="glass-bg1">

<div class="layout">

<aside class="sidebar">
    <h2>UniNest</h2>
    <ul>
        <li class="active" onclick="showSection('dashboard')">Dashboard</li>
        <li onclick="showSection('students')">Students</li>
        <li onclick="showSection('rooms')">Rooms</li>
        <li onclick="showSection('complaints')">Complaints</li>
        <li onclick="showSection('payment')">Payment</li>
        <li onclick="logout()">Logout</li>
    </ul>

    <div class="logo-container">
        <img src="images/lo.png" class="logo">
        <h5>University of Vavuniya</h5>
        <p>Welcome, <?php echo $_SESSION['full_name']; ?></p>
    </div>
</aside>

<main class="content">
    <section id="dashboard" class="section active">
        <h1>Dashboard</h1>
        <div class="cards">
            <div class="card"><li onclick="showSection('students')">Students<br><strong>Loading...</strong></li></div>
            <div class="card"><li onclick="showSection('rooms')">Rooms<br><strong>Loading...</strong></li></div>
            <div class="card"><li onclick="showSection('complaints')">Complaints<br><strong>Loading...</strong></li></div>
            <div class="card"><li onclick="showSection('payment')">Pending Fees<br><strong>Loading...</strong></li></div>
        </div>
    </section>

    <section id="students" class="section">
        <h1>Student Details</h1>
        <table>
            <thead>
                <tr><th>Reg No</th><th>Name</th><th>Room</th><th>Email</th></tr>
            </thead>
            <tbody id="studentsTable">
                <!-- Will be populated by JavaScript -->
            </tbody>
        </table>
    </section>

    <!-- Rooms Section -->
    <!-- Rooms Section -->
<section id="rooms" class="section">
    <h1>Room Availability</h1>
    <p>Browse and filter available rooms in the hostel</p>
    
    <div class="rooms-slider-container">
        <!-- Statistics Bar -->
        <div class="rooms-statistics">
            <div class="stat-card">
                <div>Total Rooms</div>
                <div class="stat-value" id="total-rooms">0</div>
                <div>All Floors</div>
            </div>
            <div class="stat-card">
                <div>Available</div>
                <div class="stat-value stat-available" id="available-rooms">0</div>
                <div>Ready to occupy</div>
            </div>
            <div class="stat-card">
                <div>Occupied</div>
                <div class="stat-value stat-occupied" id="occupied-rooms">0</div>
                <div>Currently in use</div>
            </div>
            <div class="stat-card">
                <div>Vacant Beds</div>
                <div class="stat-value stat-vacant" id="vacant-beds">0</div>
                <div>Available beds</div>
            </div>
        </div>
        
        <!-- Floor Filter -->
        <div class="floor-filter">
            <button class="filter-btn active" onclick="filterRooms('all')">All Floors</button>
            <button class="filter-btn" onclick="filterRooms(1)">1st Floor</button>
            <button class="filter-btn" onclick="filterRooms(2)">2nd Floor</button>
            <button class="filter-btn" onclick="filterRooms(3)">3rd Floor</button>
            <button class="filter-btn" onclick="filterRooms(4)">4th Floor</button>
        </div>
        
       
        
        <!-- Floor Students Section -->
        <div id="floorStudentsSection" style="display: none; margin-top: 30px;">
            <h2 id="floorStudentsTitle" style="color: var(--accent); margin-bottom: 15px;"></h2>
            <div id="floorStudentsTable" style="background: rgba(255,255,255,0.05); border-radius: 10px; padding: 15px; margin-top: 10px;">
                <!-- Students will be loaded here -->
            </div>
        </div>
        
        <!-- Slider Header -->
        <div class="slider-header">
            <h2 class="slider-title" id="sliderTitle">All Rooms</h2>
            <div class="slider-controls">
                <button class="slider-btn" onclick="scrollSlider(-300)">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <button class="slider-btn" onclick="scrollSlider(300)">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        </div>
        
        <!-- Rooms Slider -->
       
    </div>
    
    <!-- Quick Actions -->
    <div style="margin-top: 30px; display: flex; gap: 15px; justify-content: center;">
        <button class="action-btn" onclick="showRoomDetails()" style="background: var(--accent); color: #000; padding: 10px 20px;">
            <i class="fas fa-search"></i> Search Room
        </button>
        <button class="action-btn" onclick="requestRoomChange()" style="background: rgba(255,255,255,0.1); padding: 10px 20px;">
            <i class="fas fa-exchange-alt"></i> Request Room Change
        </button>
        <button class="action-btn" onclick="showAllStudents()" style="background: rgba(255,255,255,0.1); padding: 10px 20px;">
            <i class="fas fa-users"></i> View All Students
        </button>
    </div>
</section>

    <!-- Complaints Section -->
    <section id="complaints" class="section">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h1>Complaints</h1>
            <button id="newComplaintBtn" class="action-btn" 
                    style="background: var(--accent); color: #000; padding: 10px 20px;">
                <i class="fas fa-plus"></i> New Complaint
            </button>
        </div>
        
        <!-- Complaint Form -->
        <div id="complaintForm" style="display: none; margin-bottom: 30px;">
            <div style="background: rgba(35, 40, 11, 0.42); padding: 20px; border-radius: 10px;">
                <h3 style="margin-bottom: 20px;">Submit New Complaint</h3>
                <form id="newComplaintForm">
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; color: rgba(244, 233, 233, 0.8);">
                            Complaint Type
                        </label>
                        <select id="complaintType" style="width: 100%; padding: 12px; border-radius: 8px; font-size: 14px;color: rgba(49, 44, 44, 0.8);">
                            <option value="Electrical">Electrical Issue</option>
                            <option value="Plumbing">Plumbing Issue</option>
                            <option value="Cleaning">Cleaning Required</option>
                            <option value="Furniture">Furniture Repair</option>
                            <option value="Internet">Internet Problem</option>
                            <option value="Security">Security Concern</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 5px; color: rgba(237, 228, 228, 0.8);">
                            Description
                        </label>
                        <textarea id="complaintDesc" 
                                  placeholder="Describe your complaint in detail..." 
                                  rows="4" 
                                  style="width: 100%; padding: 12px; border-radius: 8px; font-size: 14px;color: rgba(237, 228, 228, 0.8)"></textarea>
                    </div>
                    
                    <div style="display: flex; gap: 10px;">
                        <button type="submit" class="action-btn" 
                                style="background: var(--accent); color: #000; flex: 1; padding: 12px;">
                            <i class="fas fa-paper-plane"></i> Submit Complaint
                        </button>
                        <button type="button" id="cancelComplaintBtn" class="action-btn" 
                                style="flex: 1; padding: 12px;">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    </div>
                    <p id="complaintError" class="error" style="margin-top: 15px; text-align: center;"></p>
                </form>
            </div>
        </div>
        
        <!-- Complaints List -->
        <div id="complaintsList">
            <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.5);">
                <i class="fas fa-spinner fa-spin" style="font-size: 24px; margin-bottom: 10px;"></i>
                <p>Loading complaints...</p>
            </div>
        </div>
    </section>

    <section id="payment" class="section">
        <h1>Payment</h1>
        <div id="paymentsList"></div>
    </section>
</main>
</div>

<script>
// Direct event listeners for complaint system
document.addEventListener('DOMContentLoaded', function() {
    console.log('Home page loaded - initializing complaint system');
    
    // New Complaint Button
    const newBtn = document.getElementById('newComplaintBtn');
    if (newBtn) {
        console.log('Found new complaint button');
        newBtn.addEventListener('click', function() {
            console.log('New complaint button clicked');
            document.getElementById('complaintForm').style.display = 'block';
            document.getElementById('newComplaintForm').reset();
            document.getElementById('complaintError').textContent = '';
            this.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    }
    
    // Cancel Complaint Button
    const cancelBtn = document.getElementById('cancelComplaintBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            document.getElementById('complaintForm').style.display = 'none';
        });
    }
    
    // Complaint Form Submission - SINGLE event listener
    const complaintForm = document.getElementById('newComplaintForm');
    if (complaintForm) {
        console.log('Setting up complaint form - single listener');
        
        // Remove any existing listeners first
        const newForm = complaintForm.cloneNode(true);
        complaintForm.parentNode.replaceChild(newForm, complaintForm);
        
        // Add single event listener
        newForm.addEventListener('submit', handleComplaintSubmit);
    }
    
    // Load complaints when page loads
    if (window.location.pathname.includes('home.php')) {
        loadComplaintsData();
    }
});

// Make loadComplaintsData globally accessible
window.loadComplaintsData = async function() {
    console.log('Loading complaints data...');
    try {
        const response = await fetch('api/complaints.php');
        const data = await response.json();
        console.log('Complaints data:', data);
        
        const list = document.getElementById('complaintsList');
        if (!list) return;
        
        if (data.success && data.data && data.data.length > 0) {
            let html = '<div style="display: grid; gap: 15px;">';
            data.data.forEach(complaint => {
                html += `
                    <div class="complaint-item" id="complaint-${complaint.id}">
                        <div class="complaint-header">
                            <div>
                                <h4 style="margin: 0 0 5px 0; color: var(--accent);">
                                    ${complaint.complaint_type}
                                </h4>
                                <p style="margin: 0; opacity: 0.9; font-size: 14px;">${complaint.description}</p>
                            </div>
                            <div style="text-align: right;">
                                <span class="complaint-status status-${complaint.status}" 
                                      style="display: inline-block; padding: 4px 10px; border-radius: 15px; font-size: 12px; font-weight: 600;">
                                    ${complaint.status}
                                </span>
                                <p class="complaint-date" style="margin: 5px 0 0 0; font-size: 12px; opacity: 0.7;">
                                    ${new Date(complaint.created_at).toLocaleDateString()}
                                </p>
                                ${complaint.status === 'pending' ? `
                                <button class="action-btn btn-danger" onclick="deleteComplaint(${complaint.id})" 
                                        style="margin-top: 10px; padding: 5px 10px; font-size: 12px; background: var(--danger); border: none; color: white; border-radius: 6px; cursor: pointer;">
                                    <i class="fas fa-trash"></i> Delete
                                </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
            list.innerHTML = html;
        } else {
            list.innerHTML = `
                <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.5);">
                    <i class="fas fa-inbox" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <h3>No Complaints Found</h3>
                    <p>You haven't submitted any complaints yet.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading complaints:', error);
        document.getElementById('complaintsList').innerHTML = 
            '<p class="error" style="color: var(--danger); text-align: center; padding: 20px;">Failed to load complaints. Please refresh.</p>';
    }
};
// Delete complaint function - UPDATED VERSION
window.deleteComplaint = async function(complaintId) {
    console.log('Attempting to delete complaint:', complaintId);
    
    if (!confirm('Are you sure you want to delete this complaint? This action cannot be undone.')) {
        return;
    }
    
    try {
        // Method 1: Using DELETE request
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
        console.log('Delete response:', data);
        
        if (data.success) {
            alert('✅ Complaint deleted successfully!');
            // Remove the complaint from the UI
            const complaintElement = document.getElementById(`complaint-${complaintId}`);
            if (complaintElement) {
                complaintElement.style.opacity = '0.5';
                complaintElement.style.transition = 'opacity 0.3s';
                setTimeout(() => {
                    complaintElement.remove();
                    // If no complaints left, show empty state
                    const complaintsList = document.getElementById('complaintsList');
                    const items = complaintsList.querySelectorAll('.complaint-item');
                    console.log('Remaining complaints:', items.length);
                    if (items.length === 0) {
                        // Check if we're already showing the empty state
                        const emptyState = complaintsList.querySelector('div[style*="text-align: center"]');
                        if (!emptyState) {
                            loadComplaintsData(); // Reload to show empty state
                        }
                    }
                }, 300);
            } else {
                // If element not found by ID, reload the list
                loadComplaintsData();
            }
        } else {
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error deleting complaint:', error);
        // Try method 2: Using POST with action parameter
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
            console.log('Alternative delete response:', data);
            
            if (data.success) {
                alert('✅ Complaint deleted successfully!');
                // Remove the complaint from the UI
                const complaintElement = document.getElementById(`complaint-${complaintId}`);
                if (complaintElement) {
                    complaintElement.style.opacity = '0.5';
                    complaintElement.style.transition = 'opacity 0.3s';
                    setTimeout(() => {
                        complaintElement.remove();
                        // If no complaints left, show empty state
                        const complaintsList = document.getElementById('complaintsList');
                        const items = complaintsList.querySelectorAll('.complaint-item');
                        if (items.length === 0) {
                            loadComplaintsData();
                        }
                    }, 300);
                } else {
                    loadComplaintsData();
                }
            } else {
                alert('❌ Error: ' + data.message);
            }
        } catch (postError) {
            console.error('Post method also failed:', postError);
            alert('❌ Network error. Please try again.');
        }
    }
}


// Helper functions for complaint status colors
function getComplaintStatusColor(status) {
    const colors = {
        'pending': '#fdcb6e',
        'in-progress': '#00b894',
        'resolved': '#4facfe'
    };
    return colors[status] || '#999';
}

function getComplaintStatusBgColor(status) {
    const colors = {
        'pending': 'rgba(253, 203, 110, 0.2)',
        'in-progress': 'rgba(0, 184, 148, 0.2)',
        'resolved': 'rgba(79, 172, 254, 0.2)'
    };
    return colors[status] || 'rgba(255, 255, 255, 0.1)';
}
</script>
<script src="script.js"></script>

</body>
</html>