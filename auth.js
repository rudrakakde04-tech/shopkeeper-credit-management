// auth.js
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    const loginBtn = document.getElementById('loginBtn');
    const signupSubmitBtn = document.getElementById('signupSubmitBtn');
    const resetBtn = document.getElementById('resetBtn');

    // Check if user is already logged in
    auth.onAuthStateChanged((user) => {
        if (user) {
            // User is signed in, redirect to index
            window.location.href = 'index.html';
        }
    });

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // Basic validation
            if (!email || !password) {
                showError("Please enter both email and password.");
                return;
            }

            loginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...';
            loginBtn.disabled = true;

            auth.signInWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    // Signed in 
                    window.location.href = 'index.html';
                })
                .catch((error) => {
                    loginBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Login';
                    loginBtn.disabled = false;
                    
                    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                        showError("Invalid email or password.");
                    } else {
                        showError(error.message);
                    }
                });
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            if (!email || !password) {
                showError("Please enter both email and password to sign up.");
                return;
            }
            if (password.length < 6) {
                showError("Password should be at least 6 characters.");
                return;
            }

            signupSubmitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating...';
            signupSubmitBtn.disabled = true;

            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    window.location.href = 'index.html';
                })
                .catch((error) => {
                    signupSubmitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Sign Up';
                    signupSubmitBtn.disabled = false;
                    
                    if (error.code === 'auth/email-already-in-use') {
                        showError("An account already exists for this email. Try logging in.");
                    } else {
                        showError(error.message);
                    }
                });
        });
    }

    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;

            if (!email) {
                showError("Please enter your email address.");
                return;
            }

            resetBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
            resetBtn.disabled = true;

            auth.sendPasswordResetEmail(email)
                .then(() => {
                    resetBtn.innerHTML = '<i class="fa-solid fa-envelope"></i> Send Reset Link';
                    resetBtn.disabled = false;
                    errorMessage.style.display = 'none';
                    if (successMessage) {
                        successMessage.textContent = "Password reset email sent! Check your inbox.";
                        successMessage.style.display = 'block';
                    }
                })
                .catch((error) => {
                    resetBtn.innerHTML = '<i class="fa-solid fa-envelope"></i> Send Reset Link';
                    resetBtn.disabled = false;
                    
                    if (error.code === 'auth/user-not-found') {
                        showError("No user found with this email address.");
                    } else {
                        showError(error.message);
                    }
                });
        });
    }
    
    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.style.display = 'block';
    }
});
