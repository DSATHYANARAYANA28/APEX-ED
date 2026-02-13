document.addEventListener("DOMContentLoaded", () => {
    console.log("Website Loaded");
    const cards = document.querySelectorAll(".card");
    cards.forEach(card => {
        card.addEventListener("click", () => {
            alert("You clicked on " + card.querySelector(".card-title").textContent);
        });
    });
});

/* ================================================
   AUTHENTICATION FUNCTIONS
   ================================================ */

// Initialize users in localStorage if not exists
function initUsers() {
    if (!localStorage.getItem('users')) {
        const defaultUsers = [
            {
                id: 1,
                name: 'Admin User',
                email: 'admin@apex.com',
                password: 'admin123',
                company: 'Apex Ed-Skilling',
                role: 'admin',
                status: 'active'
            }
        ];
        localStorage.setItem('users', JSON.stringify(defaultUsers));
    }
}

// Initialize session
function initSession() {
    if (!localStorage.getItem('currentUser')) {
        localStorage.setItem('currentUser', JSON.stringify(null));
    }
}

// Login Function
function login(email, password, rememberMe) {
    initUsers();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        if (user.status === 'inactive') {
            return { success: false, message: 'Your account has been deactivated. Please contact admin.' };
        }
        
        if (rememberMe) {
            localStorage.setItem('currentUser', JSON.stringify(user));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(user));
        }
        
        return { success: true, message: 'Login successful!', user: user };
    }
    
    return { success: false, message: 'Invalid email or password.' };
}

// Register Function
function register(name, email, phone, company, password) {
    initUsers();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Check if email already exists
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Email already registered.' };
    }
    
    // Create new user
    const newUser = {
        id: users.length + 1,
        name: name,
        email: email,
        phone: phone,
        company: company || '',
        password: password,
        role: 'user',
        status: 'active',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    return { success: true, message: 'Registration successful! Please login.' };
}

// Logout Function
function logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Get Current User
function getCurrentUser() {
    let user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
        user = JSON.parse(sessionStorage.getItem('currentUser'));
    }
    return user;
}

// Check if logged in
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Password Reset (Simulated)
function resetPassword(email) {
    initUsers();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    const user = users.find(u => u.email === email);
    
    if (user) {
        // In a real application, send email with reset link
        // For demo purposes, we'll just return success
        return { success: true, message: 'Password reset link sent to your email.' };
    }
    
    return { success: false, message: 'Email not found.' };
}

// Handle Login Form Submit
document.addEventListener('DOMContentLoaded', function() {
    initUsers();
    initSession();
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const rememberMe = document.getElementById('rememberMe') ? document.getElementById('rememberMe').checked : false;
            
            const result = login(email, password, rememberMe);
            
            if (result.success) {
                alert(result.message);
                if (result.user.role === 'admin') {
                    window.location.href = 'admin-dashboard.html';
                } else {
                    window.location.href = 'index.html';
                }
            } else {
                alert(result.message);
            }
        });
    }
    
    // Handle Register Form Submit
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const phone = document.getElementById('registerPhone').value;
            const company = document.getElementById('registerCompany').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            
            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }
            
            if (password.length < 6) {
                alert('Password must be at least 6 characters!');
                return;
            }
            
            const result = register(name, email, phone, company, password);
            
            if (result.success) {
                alert(result.message);
                window.location.href = 'login.html';
            } else {
                alert(result.message);
            }
        });
    }
    
    // Handle Forgot Password Form Submit
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('resetEmail').value;
            const result = resetPassword(email);
            
            if (result.success) {
                document.getElementById('forgotPasswordForm').style.display = 'none';
                document.getElementById('successMessage').style.display = 'block';
            } else {
                alert(result.message);
            }
        });
    }
    
    // Handle Logout Click
    const logoutLinks = document.querySelectorAll('a[href="login.html"].logout');
    logoutLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    });
});

// Feedback functions (moved from client-feedback.html inline script)
const feedbacks = [];

function submitFeedback(event) {
    event.preventDefault();
    const company = document.getElementById('clientCompany').value;
    const name = document.getElementById('clientName').value;
    const feedback = document.getElementById('clientFeedback').value;
    const photo = document.getElementById('clientPhoto').files[0];

    const feedbackItem = {
        company: company,
        name: name,
        feedback: feedback,
        photo: photo ? URL.createObjectURL(photo) : null,
        date: new Date().toISOString()
    };

    // Save to localStorage
    const storedFeedbacks = JSON.parse(localStorage.getItem('feedbacks')) || [];
    storedFeedbacks.push(feedbackItem);
    localStorage.setItem('feedbacks', JSON.stringify(storedFeedbacks));
    
    // Also add to local array for display
    feedbacks.push(feedbackItem);
    displayFeedbacks();
    document.querySelector('form').reset();
}

function displayFeedbacks() {
    const feedbackList = document.getElementById('feedbackList');
    if (!feedbackList) return;
    
    feedbackList.innerHTML = '';

    // Get from localStorage
    const storedFeedbacks = JSON.parse(localStorage.getItem('feedbacks')) || [];
    
    storedFeedbacks.forEach((item, index) => {
        const feedbackItem = document.createElement('div');
        feedbackItem.className = 'feedback-item animate__animated animate__fadeIn';
        feedbackItem.innerHTML = `
            <strong>${item.company} - ${item.name}</strong>: ${item.feedback}
            ${item.photo ? `<img src="${item.photo}" alt="Client Photo" class="client-photo" />` : ''}
            <button class="btn btn-danger btn-sm" onclick="deleteFeedback(${index})">Delete</button>
            <button class="btn btn-warning btn-sm" onclick="editFeedback(${index})">Edit</button>
        `;
        feedbackList.appendChild(feedbackItem);
    });
}

function deleteFeedback(index) {
    if (confirm('Are you sure you want to delete this feedback?')) {
        const storedFeedbacks = JSON.parse(localStorage.getItem('feedbacks')) || [];
        storedFeedbacks.splice(index, 1);
        localStorage.setItem('feedbacks', JSON.stringify(storedFeedbacks));
        displayFeedbacks();
    }
}

function editFeedback(index) {
    const storedFeedbacks = JSON.parse(localStorage.getItem('feedbacks')) || [];
    const item = storedFeedbacks[index];
    document.getElementById('clientCompany').value = item.company;
    document.getElementById('clientName').value = item.name;
    document.getElementById('clientFeedback').value = item.feedback;
    storedFeedbacks.splice(index, 1);
    localStorage.setItem('feedbacks', JSON.stringify(storedFeedbacks));
    displayFeedbacks();
}
