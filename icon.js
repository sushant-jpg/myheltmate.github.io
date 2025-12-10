// Icon functionality and API integration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('authToken');

// Icon click handler
function handleIconClick(event) {
    console.log('Icon clicked'); // Debug log
    
    if (!authToken) {
        showLoginPrompt();
        return;
    }
    
    // Show loading state
    const icon = event.currentTarget;
    icon.classList.add('loading');
    
    // Get user profile
    fetchUserProfile()
        .then(profile => {
            // Update icon appearance based on user profile
            updateIconAppearance(profile);
        })
        .catch(error => {
            console.error('Error fetching profile:', error);
            showError('Failed to load profile');
        })
        .finally(() => {
            icon.classList.remove('loading');
        });
}

// Fetch user profile from backend
async function fetchUserProfile() {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    });
    
    if (!response.ok) {
        throw new Error('Failed to fetch profile');
    }
    
    const data = await response.json();
    return data.user;
}

// Update icon appearance based on user profile
function updateIconAppearance(profile) {
    const icon = document.querySelector('.app-icon');
    
    // Remove existing classes
    icon.classList.remove('has-dietary-restrictions', 'has-allergies');
    
    // Add user-specific classes
    if (profile.dietaryRestrictions?.length > 0) {
        icon.classList.add('has-dietary-restrictions');
    }
    
    if (profile.allergies?.length > 0) {
        icon.classList.add('has-allergies');
    }
    
    // Update icon tooltip with user info
    icon.title = `${profile.name}'s Health Profile\nDietary Restrictions: ${profile.dietaryRestrictions?.join(', ') || 'None'}\nAllergies: ${profile.allergies?.join(', ') || 'None'}`;
}

// Show login prompt
function showLoginPrompt() {
    const loginOverlay = document.getElementById('login-overlay');
    if (loginOverlay) {
        loginOverlay.style.display = 'block';
    } else {
        window.location.href = 'login.html';
    }
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 3000);
}

// Initialize icon functionality
function initializeIcon() {
    const icon = document.querySelector('.app-icon');
    if (icon) {
        console.log('Icon found, adding click listener'); // Debug log
        icon.addEventListener('click', handleIconClick);
    } else {
        console.error('Icon element not found'); // Debug log
    }
}

// Add click event listener to icon when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeIcon);

// Export functions for use in other files
export {
    handleIconClick,
    fetchUserProfile,
    updateIconAppearance,
    initializeIcon
}; 