// Create floating particles
        function createParticles() {
            const particlesContainer = document.getElementById('particles');
            const particleCount = 25;
            for (let i = 0; i < particleCount; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                // Random properties
                const size = Math.random() * 8 + 2;
                const posX = Math.random() * 100;
                const posY = Math.random() * 100;
                const delay = Math.random() * 15;
                const duration = 15 + Math.random() * 10;
                const color = Math.random() > 0.5 ? 'var(--neon-blue)' : 'var(--neon-green)';
                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.left = `${posX}%`;
                particle.style.top = `${posY}%`;
                particle.style.animationDelay = `${delay}s`;
                particle.style.animationDuration = `${duration}s`;
                particle.style.background = color;
                particle.style.boxShadow = `0 0 ${size * 2}px ${color}, 0 0 ${size * 4}px ${color}`;
                particlesContainer.appendChild(particle);
            }
        }
        // Theme toggle functionality
        function toggleTheme() {
            const body = document.body;
            const themeToggle = document.getElementById('themeToggle');
            const icon = themeToggle.querySelector('i');
            if (body.classList.contains('dark-theme')) {
                body.classList.remove('dark-theme');
                body.classList.add('light-theme');
                icon.className = 'fas fa-sun';
                localStorage.setItem('theme', 'light');
            } else {
                body.classList.remove('light-theme');
                body.classList.add('dark-theme');
                icon.className = 'fas fa-moon';
                localStorage.setItem('theme', 'dark');
            }
            // Recreate particles only in dark mode
            const particlesContainer = document.getElementById('particles');
            particlesContainer.innerHTML = '';
            if (body.classList.contains('dark-theme')) {
                createParticles();
            }
        }
        // Load items from localStorage or use initial data
        let items = JSON.parse(localStorage.getItem('campusLostFoundItems')) || [
           
        ];
        // Load notifications from localStorage
        let notifications = JSON.parse(localStorage.getItem('campusNotifications')) || [];
        // Save items to localStorage
        function saveItemsToStorage() {
            localStorage.setItem('campusLostFoundItems', JSON.stringify(items));
        }
        // Save notifications to localStorage
        function saveNotificationsToStorage() {
            localStorage.setItem('campusNotifications', JSON.stringify(notifications));
        }
        // Add notification with detailed information
        function addNotification(message, type = 'info', details = {}) {
            const notification = {
                id: Date.now(),
                message: message,
                type: type,
                timestamp: new Date().toISOString(),
                read: false,
                details: details // Store additional details like item info, action type, etc.
            };
            notifications.unshift(notification);
            saveNotificationsToStorage();
            updateNotificationsUI();
        }
        // Mark notification as read
        function markNotificationAsRead(id) {
            const notification = notifications.find(n => n.id === id);
            if (notification) {
                notification.read = true;
                saveNotificationsToStorage();
                updateNotificationsUI();
            }
        }
        // Clear all notifications
        function clearAllNotifications() {
            notifications = [];
            saveNotificationsToStorage();
            updateNotificationsUI();
        }
        // Update notifications UI with enhanced details
        function updateNotificationsUI() {
            const unreadCount = notifications.filter(n => !n.read).length;
            const notificationCount = document.getElementById('notificationCount');
            const notificationsList = document.getElementById('notificationsList');
            if (unreadCount > 0) {
                notificationCount.textContent = unreadCount > 99 ? '99+' : unreadCount;
                notificationCount.classList.add('show');
            } else {
                notificationCount.classList.remove('show');
            }
            if (notifications.length === 0) {
                notificationsList.innerHTML = `
                    <div class="empty-notifications">
                        <i class="fas fa-bell-slash"></i>
                        <h3>No notifications</h3>
                        <p>You're all caught up!</p>
                    </div>
                `;
                return;
            }
            notificationsList.innerHTML = notifications.map(notification => {
                const timeAgo = formatTimeAgo(notification.timestamp);
                let detailsHTML = '';
                if (notification.details && Object.keys(notification.details).length > 0) {
                    detailsHTML = '<div class="notification-details">';
                    const detailItems = [];
                    if (notification.details.itemTitle) {
                        detailItems.push({label: 'Item', value: notification.details.itemTitle});
                    }
                    if (notification.details.itemType) {
                        detailItems.push({label: 'Type', value: notification.details.itemType});
                    }
                    if (notification.details.location) {
                        detailItems.push({label: 'Location', value: notification.details.location});
                    }
                    if (notification.details.action) {
                        detailItems.push({label: 'Action', value: notification.details.action});
                    }
                    if (notification.details.contact) {
                        detailItems.push({label: 'Contact', value: notification.details.contact});
                    }
                    detailItems.forEach(item => {
                        detailsHTML += `
                            <div class="notification-detail-item">
                                <span class="detail-label">${item.label}</span>
                                <span class="detail-value">${item.value}</span>
                            </div>
                        `;
                    });
                    detailsHTML += '</div>';
                }
                const typeClass = notification.type === 'success' ? 'notification-type-success' : 
                                notification.type === 'warning' ? 'notification-type-warning' : 
                                notification.type === 'error' ? 'notification-type-error' : '';
                return `
                    <div class="notification-item ${notification.read ? '' : 'unread'} ${typeClass}" data-id="${notification.id}">
                        <div class="notification-content">${notification.message}</div>
                        ${detailsHTML}
                        <div class="notification-time"><i class="far fa-clock"></i> ${timeAgo}</div>
                    </div>
                `;
            }).join('');
        }
        // Format time ago
        function formatTimeAgo(timestamp) {
            const now = new Date();
            const then = new Date(timestamp);
            const seconds = Math.floor((now - then) / 1000);
            if (seconds < 60) return 'Just now';
            if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
            if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
            return `${Math.floor(seconds / 86400)}d ago`;
        }
        // DOM Elements
        const itemForm = document.getElementById('itemForm');
        const itemsContainer = document.getElementById('itemsContainer');
        const filterButtonsContainer = document.getElementById('filterButtonsContainer');
        const lostBtn = document.getElementById('lostBtn');
        const foundBtn = document.getElementById('foundBtn');
        const itemStatusInput = document.getElementById('itemStatus');
        // Authentication elements
        const authModal = document.getElementById('authModal');
        const authHeader = document.getElementById('authHeader');
        const authTitle = document.getElementById('authTitle');
        const authSubtitle = document.getElementById('authSubtitle');
        const authForm = document.getElementById('authForm');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const authSubmitBtn = document.getElementById('authSubmitBtn');
        const switchToSignup = document.getElementById('switchToSignup');
        const closeModal = document.getElementById('closeModal');
        const userProfile = document.getElementById('userProfile');
        const userAvatar = document.getElementById('userAvatar');
        const userName = document.getElementById('userName');
        const logoutBtn = document.getElementById('logoutBtn');
        // Notification elements
        const notificationBell = document.getElementById('notificationBell');
        const notificationDropdown = document.getElementById('notificationDropdown');
        const clearNotifications = document.getElementById('clearNotifications');
        // Permission elements
        const loginRequired = document.getElementById('loginRequired');
        const loginBtn = document.getElementById('loginBtn');
        const itemFormSection = document.getElementById('itemFormSection');
        // Category modal elements
        const categoryModal = document.getElementById('categoryModal');
        const categoryFilterBtn = document.getElementById('categoryFilterBtn');
        const closeCategoryModal = document.getElementById('closeCategoryModal');
        const categoryList = document.getElementById('categoryList');
        // Theme toggle element
        const themeToggle = document.getElementById('themeToggle');
        // Profile picture elements
        const profilePicInput = document.getElementById('profilePicInput');
        // Search elements
        const searchInput = document.getElementById('searchInput');
        const searchClear = document.getElementById('searchClear');
        // Image upload elements
        const itemImageInput = document.getElementById('itemImageInput');
        const imagePreview = document.getElementById('imagePreview');
        const previewImage = document.getElementById('previewImage');
        const itemImageUrl = document.getElementById('itemImageUrl');
        // Current user
        let currentUser = null;
        let currentCategoryFilter = null;
        let currentSearchTerm = '';
        let currentFilter = 'all';
        // Initialize the app
        document.addEventListener('DOMContentLoaded', () => {
            // Load saved theme preference
            const savedTheme = localStorage.getItem('theme') || 'dark';
            document.body.className = savedTheme + '-theme';
            const icon = themeToggle.querySelector('i');
            icon.className = savedTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
            // Create particles only in dark mode
            if (savedTheme === 'dark') {
                createParticles();
            }
            // Check if user is already logged in
            const loggedInUser = localStorage.getItem('loggedInUser');
            if (loggedInUser) {
                currentUser = JSON.parse(loggedInUser);
                showUserProfile(currentUser);
                showItemForm();
                updateNotificationsUI();
                // Load profile picture if available
                const savedProfilePic = localStorage.getItem('profilePic');
                if (savedProfilePic) {
                    userAvatar.style.backgroundImage = `url(${savedProfilePic})`;
                    userAvatar.style.backgroundSize = 'cover';
                    userAvatar.style.backgroundPosition = 'center';
                    userAvatar.textContent = '';
                }
            } else {
                showLoginRequired();
                showAuthModal();
            }
            // Set initial active state
            lostBtn.classList.add('active');
            renderItems();
            setupEventListeners();
            // Trigger entrance animations
            setTimeout(() => {
                document.querySelector('header').classList.add('visible');
                setTimeout(() => {
                    document.querySelector('.form-section').classList.add('visible');
                    document.querySelector('.items-section').classList.add('visible');
                    setTimeout(() => {
                        document.querySelector('.office-contact').classList.add('visible');
                        document.querySelector('footer').classList.add('visible');
                    }, 200);
                }, 200);
            }, 100);
        });
        // Handle profile picture upload
        function handleProfilePicUpload(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    // Save to localStorage
                    localStorage.setItem('profilePic', e.target.result);
                    // Update the avatar in the header
                    userAvatar.style.backgroundImage = `url(${e.target.result})`;
                    userAvatar.style.backgroundSize = 'cover';
                    userAvatar.style.backgroundPosition = 'center';
                    userAvatar.textContent = '';
                    // Show success notification
                    addNotification('Profile picture updated successfully!', 'success', {
                        action: 'Profile Picture Updated'
                    });
                };
                reader.readAsDataURL(file);
            }
        }
        // Handle item image upload
        function handleItemImageUpload(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    previewImage.src = e.target.result;
                    imagePreview.classList.add('has-image');
                    itemImageUrl.value = e.target.result;
                };
                reader.readAsDataURL(file);
            } else {
                imagePreview.classList.remove('has-image');
                itemImageUrl.value = '';
            }
        }
        // Populate category list in modal
        function populateCategoryList() {
            const categories = [...new Set(items.map(item => item.type))];
            categoryList.innerHTML = '';
            categories.forEach(category => {
                const categoryItem = document.createElement('div');
                categoryItem.className = 'category-item';
                if (currentCategoryFilter === category) {
                    categoryItem.classList.add('active');
                }
                categoryItem.textContent = category;
                categoryItem.dataset.category = category;
                categoryItem.addEventListener('click', () => {
                    document.querySelectorAll('.category-item').forEach(item => item.classList.remove('active'));
                    categoryItem.classList.add('active');
                    currentCategoryFilter = category;
                    currentFilter = 'category';
                    renderItems();
                });
                categoryList.appendChild(categoryItem);
            });
        }
        // Set up event listeners
        function setupEventListeners() {
            // Theme toggle
            themeToggle.addEventListener('click', toggleTheme);
            // Profile picture upload
            userAvatar.addEventListener('click', () => {
                profilePicInput.click();
            });
            profilePicInput.addEventListener('change', handleProfilePicUpload);
            // Item image upload
            imagePreview.addEventListener('click', () => {
                itemImageInput.click();
            });
            itemImageInput.addEventListener('change', handleItemImageUpload);
            // Form submission
            itemForm.addEventListener('submit', (e) => {
                e.preventDefault();
                addItem();
            });
            // Filter buttons
            document.querySelectorAll('.filter-btn:not(.category-filter-btn)').forEach(button => {
                button.addEventListener('click', () => {
                    // Update active button
                    document.querySelectorAll('.filter-btn:not(.category-filter-btn)').forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');
                    currentCategoryFilter = null;
                    currentFilter = button.dataset.filter;
                    renderItems();
                });
            });
            // Category filter button
            categoryFilterBtn.addEventListener('click', () => {
                populateCategoryList();
                categoryModal.classList.add('active');
            });
            // Close category modal
            closeCategoryModal.addEventListener('click', () => {
                categoryModal.classList.remove('active');
            });
            categoryModal.addEventListener('click', (e) => {
                if (e.target === categoryModal) {
                    categoryModal.classList.remove('active');
                }
            });
            // Lost/Found toggle buttons
            lostBtn.addEventListener('click', () => {
                lostBtn.classList.add('active');
                foundBtn.classList.remove('active');
                itemStatusInput.value = 'lost';
            });
            foundBtn.addEventListener('click', () => {
                foundBtn.classList.add('active');
                lostBtn.classList.remove('active');
                itemStatusInput.value = 'found';
            });
            // Authentication events
            authForm.addEventListener('submit', handleAuth);
            switchToSignup.addEventListener('click', switchToSignupForm);
            closeModal.addEventListener('click', hideAuthModal);
            logoutBtn.addEventListener('click', logout);
            loginBtn.addEventListener('click', showAuthModal);
            // Close modal when clicking outside
            authModal.addEventListener('click', (e) => {
                if (e.target === authModal) {
                    hideAuthModal();
                }
            });
            // Add enter key support for login
            passwordInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') {
                    authForm.dispatchEvent(new Event('submit'));
                }
            });
            // Notification events
            notificationBell.addEventListener('click', (e) => {
                e.stopPropagation();
                notificationDropdown.classList.toggle('show');
                // Mark all as read when opening
                notifications.forEach(n => {
                    if (!n.read) {
                        n.read = true;
                    }
                });
                saveNotificationsToStorage();
                updateNotificationsUI();
            });
            document.addEventListener('click', (e) => {
                if (!notificationBell.contains(e.target)) {
                    notificationDropdown.classList.remove('show');
                }
            });
            clearNotifications.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to clear all notifications?')) {
                    clearAllNotifications();
                }
            });
            // Notification click handler (delegated)
            document.getElementById('notificationsList').addEventListener('click', (e) => {
                const notificationItem = e.target.closest('.notification-item');
                if (notificationItem) {
                    const id = parseInt(notificationItem.dataset.id);
                    markNotificationAsRead(id);
                    notificationDropdown.classList.remove('show');
                }
            });
            // SEARCH FUNCTIONALITY
            searchInput.addEventListener('input', () => {
                currentSearchTerm = searchInput.value.trim();
                renderItems();
            });
            searchClear.addEventListener('click', () => {
                searchInput.value = '';
                currentSearchTerm = '';
                renderItems();
                searchInput.focus();
            });
        }
        // Authentication functions
        function showAuthModal() {
            authModal.classList.add('active');
            // Reset form to login state
            switchToLoginForm();
            // Focus on email field
            setTimeout(() => {
                emailInput.focus();
            }, 600);
        }
        function hideAuthModal() {
            authModal.classList.remove('active');
        }
        function switchToSignupForm() {
            authHeader.classList.add('signup');
            authTitle.textContent = 'Create Your Account';
            authSubtitle.textContent = 'Join the Campus Compass community';
            authSubmitBtn.textContent = 'Create Account';
            authSubmitBtn.classList.remove('btn-login');
            authSubmitBtn.classList.add('btn-signup');
            switchToSignup.textContent = 'Already have an account? Sign in';
            switchToSignup.href = '#';
            switchToSignup.removeEventListener('click', switchToSignupForm);
            switchToSignup.addEventListener('click', switchToLoginForm);
            // Add floating elements for signup
            const floating1 = document.createElement('div');
            floating1.className = 'floating';
            floating1.style.cssText = 'position: absolute; top: 20px; right: 30px; font-size: 2rem; opacity: 0.3;';
            floating1.innerHTML = '<i class="fas fa-user-plus"></i>';
            const floating2 = document.createElement('div');
            floating2.className = 'floating';
            floating2.style.cssText = 'position: absolute; bottom: 20px; left: 30px; font-size: 1.8rem; opacity: 0.3;';
            floating2.innerHTML = '<i class="fas fa-shield-alt"></i>';
            authHeader.appendChild(floating1);
            authHeader.appendChild(floating2);
        }
        function switchToLoginForm() {
            authHeader.classList.remove('signup');
            authTitle.textContent = 'Welcome Back!';
            authSubtitle.textContent = 'Sign in to access your account';
            authSubmitBtn.textContent = 'Sign In';
            authSubmitBtn.classList.remove('btn-signup');
            authSubmitBtn.classList.add('btn-login');
            switchToSignup.textContent = "Don't have an account? Create one now";
            switchToSignup.href = '#';
            switchToSignup.removeEventListener('click', switchToLoginForm);
            switchToSignup.addEventListener('click', switchToSignupForm);
            // Remove floating elements
            const floatingElements = authHeader.querySelectorAll('.floating');
            floatingElements.forEach(el => el.remove());
            // Add floating elements for login
            const floating1 = document.createElement('div');
            floating1.className = 'floating';
            floating1.style.cssText = 'position: absolute; top: 20px; right: 30px; font-size: 2rem; opacity: 0.3;';
            floating1.innerHTML = '<i class="fas fa-lock"></i>';
            const floating2 = document.createElement('div');
            floating2.className = 'floating';
            floating2.style.cssText = 'position: absolute; bottom: 20px; left: 30px; font-size: 1.8rem; opacity: 0.3;';
            floating2.innerHTML = '<i class="fas fa-user"></i>';
            authHeader.appendChild(floating1);
            authHeader.appendChild(floating2);
            // Clear errors
            document.getElementById('emailError').style.display = 'none';
            document.getElementById('passwordError').style.display = 'none';
        }
        function handleAuth(e) {
            e.preventDefault();
            const email = emailInput.value.trim();
            const password = passwordInput.value;
            const isSignup = authSubmitBtn.classList.contains('btn-signup');
            // Reset errors
            document.getElementById('emailError').style.display = 'none';
            document.getElementById('passwordError').style.display = 'none';
            // Basic validation
            let isValid = true;
            if (!email) {
                showError('emailError', 'Email is required');
                isValid = false;
            } else if (!isValidEmail(email)) {
                showError('emailError', 'Please enter a valid university email address');
                isValid = false;
            }
            if (!password) {
                showError('passwordError', 'Password is required');
                isValid = false;
            } else if (password.length < 6) {
                showError('passwordError', 'Password must be at least 6 characters long');
                isValid = false;
            }
            if (!isValid) return;
            if (isSignup) {
                // In a real app, you would send this to a server
                // For this demo, we'll store in localStorage
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                // Check if user already exists
                if (users.some(user => user.email === email)) {
                    showError('emailError', 'Email already registered. Please sign in.');
                    return;
                }
                // Add new user
                users.push({ email, password });
                localStorage.setItem('users', JSON.stringify(users));
                // Show success message with animation
                authSubmitBtn.textContent = 'Account Created!';
                authSubmitBtn.style.background = 'linear-gradient(45deg, var(--secondary), #e74c3c)';
                authSubmitBtn.disabled = true;
                setTimeout(() => {
                    switchToLoginForm();
                    authSubmitBtn.disabled = false;
                    addNotification('Account created successfully! Welcome to Campus Compass.', 'success', {
                        action: 'Account Creation'
                    });
                }, 1500);
            } else {
                // Login
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const user = users.find(u => u.email === email && u.password === password);
                if (user) {
                    // Save logged in user
                    localStorage.setItem('loggedInUser', JSON.stringify({ email }));
                    currentUser = { email };
                    showUserProfile(currentUser);
                    showItemForm();
                    hideAuthModal();
                    // Show success feedback
                    authSubmitBtn.textContent = 'Signing In...';
                    authSubmitBtn.style.background = 'linear-gradient(45deg, var(--secondary), #27ae60)';
                    setTimeout(() => {
                        authSubmitBtn.textContent = 'Sign In';
                        authSubmitBtn.style.background = 'linear-gradient(45deg, var(--primary), #8e44ad)';
                        addNotification('Welcome back! You are now signed in.', 'success', {
                            action: 'Login'
                        });
                    }, 1000);
                } else {
                    showError('passwordError', 'Invalid email or password. Please try again.');
                    // Shake animation for error
                    authForm.style.animation = 'shake 0.6s';
                    setTimeout(() => {
                        authForm.style.animation = '';
                    }, 600);
                }
            }
        }
        function showError(elementId, message) {
            const errorElement = document.getElementById(elementId);
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        function isValidEmail(email) {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email);
        }
        function showUserProfile(user) {
            userProfile.style.display = 'flex';
            const name = user.email.split('@')[0];
            userName.textContent = name.charAt(0).toUpperCase() + name.slice(1);
            // Add entrance animation
            userProfile.classList.add('visible');
        }
        function logout() {
            localStorage.removeItem('loggedInUser');
            localStorage.removeItem('profilePic');
            currentUser = null;
            userProfile.style.display = 'none';
            userProfile.classList.remove('visible');
            // Reset avatar to default
            userAvatar.style.backgroundImage = '';
            userAvatar.textContent = 'U';
            showLoginRequired();
            showAuthModal();
            addNotification('You have been signed out.', 'info', {
                action: 'Logout'
            });
        }
        // Permission management functions
        function showLoginRequired() {
            loginRequired.classList.add('show');
            itemFormSection.style.display = 'none';
        }
        function showItemForm() {
            loginRequired.classList.remove('show');
            itemFormSection.style.display = 'block';
        }
        // Add new item
        function addItem() {
            // Only allow if user is logged in
            if (!currentUser) {
                showAuthModal();
                return;
            }
            const newItem = {
                id: Date.now(), // Unique ID
                type: document.getElementById('itemType').value,
                title: document.getElementById('itemTitle').value,
                description: document.getElementById('itemDescription').value,
                location: document.getElementById('itemLocation').value,
                status: itemStatusInput.value,
                contact: document.getElementById('contactInfo').value,
                date: new Date().toISOString().split('T')[0],
                returned: false,
                owner: currentUser.email, // Store the owner's email
                imageUrl: document.getElementById('itemImageUrl').value || ""
            };
            items.push(newItem);
            saveItemsToStorage(); // Save to localStorage
            renderItems();
            // Reset form but keep the status selection
            const currentStatus = itemStatusInput.value;
            itemForm.reset();
            itemStatusInput.value = currentStatus;
            // Reset image preview
            imagePreview.classList.remove('has-image');
            itemImageUrl.value = '';
            // Update button states after reset
            if (currentStatus === 'lost') {
                lostBtn.classList.add('active');
                foundBtn.classList.remove('active');
            } else {
                foundBtn.classList.add('active');
                lostBtn.classList.remove('active');
            }
            // Show success message via notification with detailed info
            addNotification(`Item "${newItem.title}" reported successfully!`, 'success', {
                itemTitle: newItem.title,
                itemType: newItem.type,
                location: newItem.location,
                action: newItem.status === 'lost' ? 'Lost Item Reported' : 'Found Item Reported',
                contact: newItem.contact
            });
        }
        // Remove item - only allow owner to delete
        function removeItem(id) {
            if (!currentUser) {
                alert('You need to be logged in to delete items.');
                showAuthModal();
                return;
            }
            const item = items.find(item => item.id === id);
            if (!item) return;
            // Check if current user is the owner
            if (item.owner !== currentUser.email) {
                alert('You can only delete items you have posted.');
                return;
            }
            if (confirm('Are you sure you want to remove this item?')) {
                const itemName = item.title;
                const itemType = item.type;
                const itemLocation = item.location;
                const itemContact = item.contact;
                items = items.filter(item => item.id !== id);
                saveItemsToStorage(); // Save to localStorage
                renderItems();
                addNotification(`Item "${itemName}" has been removed.`, 'info', {
                    itemTitle: itemName,
                    itemType: itemType,
                    location: itemLocation,
                    action: 'Item Removed',
                    contact: itemContact
                });
            }
        }
        // Mark item as returned - only allow owner to mark as returned
        function markAsReturned(id) {
            if (!currentUser) {
                alert('You need to be logged in to mark items as returned.');
                showAuthModal();
                return;
            }
            const item = items.find(item => item.id === id);
            if (!item) return;
            // Check if current user is the owner
            if (item.owner !== currentUser.email) {
                alert('You can only mark your own items as returned.');
                return;
            }
            const previousStatus = item.status;
            item.returned = true;
            saveItemsToStorage(); // Save to localStorage
            renderItems();
            addNotification(`Item "${item.title}" marked as returned!`, 'success', {
                itemTitle: item.title,
                itemType: item.type,
                location: item.location,
                action: 'Item Marked as Returned',
                contact: item.contact
            });
        }
        // Search function - case-insensitive partial match
        function searchItems(items, searchTerm) {
            if (!searchTerm) return items;
            const term = searchTerm.toLowerCase();
            return items.filter(item => 
                item.title.toLowerCase().includes(term) ||
                (item.description && item.description.toLowerCase().includes(term)) ||
                item.type.toLowerCase().includes(term) ||
                item.location.toLowerCase().includes(term)
            );
        }
        // Render items based on filter and search
        function renderItems() {
            // Filter items by status/category
            let filteredItems = items;
            if (currentFilter === 'lost') {
                filteredItems = items.filter(item => item.status === 'lost' && !item.returned);
            } else if (currentFilter === 'found') {
                filteredItems = items.filter(item => item.status === 'found' && !item.returned);
            } else if (currentFilter === 'returned') {
                filteredItems = items.filter(item => item.returned);
            } else if (currentFilter === 'category' && currentCategoryFilter) {
                filteredItems = items.filter(item => item.type === currentCategoryFilter && !item.returned);
            } else {
                // 'all' - show everything except returned items in main view
                filteredItems = items.filter(item => !item.returned);
            }
            // Apply search filter
            const searchedItems = searchItems(filteredItems, currentSearchTerm);
            // Render items
            if (searchedItems.length === 0) {
                itemsContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <h3>No items found</h3>
                        <p>${currentSearchTerm ? `No items match your search: "${currentSearchTerm}"` : 
                          currentFilter === 'all' ? 'Report an item to get started!' : 
                          currentFilter === 'category' ? `No ${currentCategoryFilter} items to display.` :
                          `No ${currentFilter} items to display.`}</p>
                    </div>
                `;
                return;
            }
            itemsContainer.innerHTML = searchedItems.map(item => {
                // Determine if current user can manage this item
                const canManage = currentUser && item.owner === currentUser.email;
                // Get image URL or placeholder
                const imageUrl = item.imageUrl || `https://placehold.co/600x400/3498db/ffffff?text=${encodeURIComponent(item.type)}`;
                return `
                <div class="item-card">
                    <div class="item-image-container">
                        <img class="item-image" src="${imageUrl}" alt="${item.title}">
                        ${!item.imageUrl ? `<div class="item-image-placeholder"><i class="fas fa-box"></i></div>` : ''}
                    </div>
                    <div class="item-header">
                        <div class="item-type">${item.type}</div>
                        <span class="item-status status-${item.returned ? 'returned' : item.status}">
                            ${item.returned ? 'Returned' : (item.status === 'lost' ? 'Lost' : 'Found')}
                        </span>
                    </div>
                    <div class="item-body">
                        <h3 class="item-title">${item.title}</h3>
                        <p class="item-description">${item.description || 'No description provided'}</p>
                        <div class="item-meta">
                            <span><i class="fas fa-map-marker-alt"></i> ${item.location}</span>
                            <span><i class="far fa-calendar"></i> ${formatDate(item.date)}</span>
                        </div>
                        <div class="item-meta" style="border-top: none; padding-top: 8px;">
                            <span><i class="fas fa-user"></i> Contact: ${item.contact || 'Not provided'}</span>
                        </div>
                        ${item.owner ? `<div class="item-meta" style="border-top: none; padding-top: 5px; font-size: 0.85rem; color: var(--text-secondary);">
                            <span>Posted by: ${item.owner.split('@')[0]}</span>
                        </div>` : ''}
                    </div>
                    <div class="item-actions">
                        ${item.returned ? 
                            '<button class="btn" disabled><i class="fas fa-check-circle"></i> Returned</button>' : 
                            (canManage ? 
                                `<button class="btn btn-returned" onclick="markAsReturned(${item.id})">
                                    <i class="fas fa-check"></i> Mark as Returned
                                </button>` : 
                                '<button class="btn" disabled><i class="fas fa-check"></i> Mark as Returned</button>'
                            )
                        }
                        ${canManage ? 
                            `<button class="btn btn-remove" onclick="removeItem(${item.id})">
                                <i class="fas fa-trash"></i> Remove
                            </button>` : 
                            '<button class="btn btn-remove" disabled><i class="fas fa-trash"></i> Remove</button>'
                        }
                    </div>
                </div>
                `;
            }).join('');
            // Add entrance animations to new cards
            setTimeout(() => {
                const cards = itemsContainer.querySelectorAll('.item-card');
                cards.forEach((card, index) => {
                    setTimeout(() => {
                        card.classList.add('visible');
                    }, index * 100);
                });
            }, 100);
        }
        // Helper function to format date
        function formatDate(dateString) {
            const options = { year: 'numeric', month: 'short', day: 'numeric' };
            return new Date(dateString).toLocaleDateString(undefined, options);
        }
        // Make functions available globally for inline onclick
        window.removeItem = removeItem;
        window.markAsReturned = markAsReturned;
    window.markAsReturned = markAsReturned;