document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.querySelector('.toggle-password');
    const passwordInput = document.getElementById('password');
    const rememberMe = document.getElementById('remember');

    // Toggle password visibility
    togglePassword.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        togglePassword.classList.toggle('fa-eye');
        togglePassword.classList.toggle('fa-eye-slash');
    });

    // Handle form submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = passwordInput.value;
        const remember = rememberMe.checked;

        // Basic validation
        if (!email || !password) {
            showError('Please fill in all fields');
            return;
        }

        // Email validation
        if (!isValidEmail(email)) {
            showError('Please enter a valid email address');
            return;
        }

        // Simulate login process
        simulateLogin(email, password, remember);
    });

    // Social login buttons
    document.querySelectorAll('.social-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const provider = btn.classList.contains('google') ? 'Google' : 'Apple';
            showMessage(`Logging in with ${provider}...`);
        });
    });

    // Forgot password link
    document.querySelector('.forgot-password').addEventListener('click', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        if (email && isValidEmail(email)) {
            showMessage('Password reset instructions sent to your email');
        } else {
            showError('Please enter a valid email address first');
        }
    });
});

// Helper functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(message) {
    // Create error element if it doesn't exist
    let errorElement = document.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        document.querySelector('.form-header').appendChild(errorElement);
    }

    // Show error message
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    errorElement.style.color = '#e74c3c';
    errorElement.style.marginTop = '1rem';
    errorElement.style.padding = '0.5rem';
    errorElement.style.backgroundColor = '#fde8e8';
    errorElement.style.borderRadius = '0.5rem';
    errorElement.style.textAlign = 'center';

    // Remove error message after 3 seconds
    setTimeout(() => {
        errorElement.style.display = 'none';
    }, 3000);
}

function showMessage(message) {
    // Create message element if it doesn't exist
    let messageElement = document.querySelector('.success-message');
    if (!messageElement) {
        messageElement = document.createElement('div');
        messageElement.className = 'success-message';
        document.querySelector('.form-header').appendChild(messageElement);
    }

    // Show message
    messageElement.textContent = message;
    messageElement.style.display = 'block';
    messageElement.style.color = '#2ecc71';
    messageElement.style.marginTop = '1rem';
    messageElement.style.padding = '0.5rem';
    messageElement.style.backgroundColor = '#e8f8e8';
    messageElement.style.borderRadius = '0.5rem';
    messageElement.style.textAlign = 'center';

    // Remove message after 3 seconds
    setTimeout(() => {
        messageElement.style.display = 'none';
    }, 3000);
}

function simulateLogin(email, password, remember) {
    // Show loading state
    const loginBtn = document.querySelector('.login-btn');
    const originalContent = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    loginBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // For demo purposes, accept any email/password
        if (email && password) {
            // Store login state if remember me is checked
            if (remember) {
                localStorage.setItem('rememberedEmail', email);
            } else {
                localStorage.removeItem('rememberedEmail');
            }

            // Redirect to dashboard
            showMessage('Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            showError('Invalid email or password');
            loginBtn.innerHTML = originalContent;
            loginBtn.disabled = false;
        }
    }, 2000);
}

// Check for remembered email
window.addEventListener('load', () => {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('remember').checked = true;
    }
}); 