/* ==========================================
   GLOBAL STORAGE & STATE MANAGEMENT
   ========================================== */

// Store courses in localStorage (persists across pages)
const STORAGE_KEY = 'bts_academy_courses';
const AUTH_KEY = 'bts_academy_user';

// Credentials de connexion (fake auth)
const VALID_CREDENTIALS = {
    username: 'enseignant',
    password: '12345'
};

/* ==========================================
   UTILITY FUNCTIONS
   ========================================== */

/**
 * Get file icon based on file extension
 */
function getFileIcon(fileName) {
    const ext = fileName.split('.').pop().toLowerCase();
    const icons = {
        pdf: '📄',
        doc: '📝',
        docx: '📝',
        xls: '📊',
        xlsx: '📊',
        jpg: '🖼️',
        jpeg: '🖼️',
        png: '🖼️',
        gif: '🖼️',
        zip: '📦',
        txt: '📋'
    };
    return icons[ext] || '📎';
}

/**
 * Generate unique ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Format date
 */
function formatDate(date) {
    return new Date(date).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * Check if user is authenticated
 */
function isAuthenticated() {
    return localStorage.getItem(AUTH_KEY) !== null;
}

/**
 * Get authenticated user
 */
function getAuthenticatedUser() {
    const user = localStorage.getItem(AUTH_KEY);
    return user ? JSON.parse(user) : null;
}

/* ==========================================
   COURSE MANAGEMENT FUNCTIONS
   ========================================== */

/**
 * Get all courses from localStorage
 */
function getAllCourses() {
    const coursesJson = localStorage.getItem(STORAGE_KEY);
    return coursesJson ? JSON.parse(coursesJson) : [];
}

/**
 * Save courses to localStorage
 */
function saveCourses(courses) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

/**
 * Add a new course
 */
function addCourse(courseData) {
    const courses = getAllCourses();
    const newCourse = {
        id: generateId(),
        title: courseData.title,
        description: courseData.description,
        filiere: courseData.filiere,
        files: courseData.files || [],
        createdAt: new Date().toISOString(),
        createdBy: getAuthenticatedUser().username
    };
    courses.push(newCourse);
    saveCourses(courses);
    return newCourse;
}

/**
 * Delete a course
 */
function deleteCourse(courseId) {
    let courses = getAllCourses();
    courses = courses.filter(course => course.id !== courseId);
    saveCourses(courses);
}

/**
 * Filter courses
 */
function filterCourses(searchTerm = '', filiere = '') {
    let courses = getAllCourses();
    
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        courses = courses.filter(course =>
            course.title.toLowerCase().includes(term) ||
            course.description.toLowerCase().includes(term)
        );
    }
    
    if (filiere) {
        courses = courses.filter(course => course.filiere === filiere);
    }
    
    return courses;
}

/* ==========================================
   LOGIN PAGE (index.html)
   ========================================== */

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
});

/**
 * Handle login form submission
 */
function handleLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    // Clear previous error
    errorMessage.style.display = 'none';
    
    // Validate credentials
    if (username === VALID_CREDENTIALS.username && password === VALID_CREDENTIALS.password) {
        // Simulate successful login
        const userData = { username: username, loginTime: new Date().toISOString() };
        localStorage.setItem(AUTH_KEY, JSON.stringify(userData));
        
        // Add success message
        showSuccess(errorMessage.parentElement, 'Connexion réussie ! Redirection...');
        
        // Redirect after delay
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 800);
    } else {
        // Show error
        errorMessage.textContent = 'Identifiant ou mot de passe incorrect';
        errorMessage.style.display = 'block';
        
        // Shake animation
        const loginCard = document.querySelector('.login-card');
        loginCard.style.animation = 'none';
        setTimeout(() => {
            loginCard.style.animation = 'slideUp 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        }, 10);
    }
}

/**
 * Handle logout
 */
function logout() {
    localStorage.removeItem(AUTH_KEY);
    window.location.href = 'index.html';
}

/**
 * Check authentication on protected pages
 */
function checkAuthentication() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const protectedPages = ['dashboard.html'];
    
    if (protectedPages.includes(currentPage) && !isAuthenticated()) {
        window.location.href = 'index.html';
    }
}

/**
 * Initialize dashboard
 */
function initializeDashboard() {
    if (document.querySelector('.dashboard-page')) {
        checkAuthentication();
        const user = getAuthenticatedUser();
        
        if (user) {
            document.getElementById('teacherName').textContent = user.username;
        }
        
        setupCourseForm();
        displayTeacherCourses();
        updateCourseCount();
    }
}

/* ==========================================
   DASHBOARD COURSE FORM
   ========================================== */

/**
 * Setup course form handlers
 */
function setupCourseForm() {
    const courseForm = document.getElementById('courseForm');
    const fileUpload = document.getElementById('fileUpload');
    const fileList = document.getElementById('fileList');
    
    // Store selected files
    let selectedFiles = [];
    
    // File upload area click
    const uploadArea = document.querySelector('.file-upload-area');
    if (uploadArea) {
        uploadArea.addEventListener('click', () => fileUpload.click());
        
        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = 'var(--primary-blue)';
            uploadArea.style.background = '#eff6ff';
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '#d1d5db';
            uploadArea.style.background = '#f9fafb';
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#d1d5db';
            uploadArea.style.background = '#f9fafb';
            handleFileSelection(e.dataTransfer.files, fileList);
        });
    }
    
    // File input change
    if (fileUpload) {
        fileUpload.addEventListener('change', (e) => {
            handleFileSelection(e.target.files, fileList);
        });
    }
    
    // Form submission
    if (courseForm) {
        courseForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleAddCourse(selectedFiles);
            courseForm.reset();
            fileList.innerHTML = '';
            selectedFiles = [];
            fileUpload.value = '';
        });
    }
}

/**
 * Handle file selection
 */
function handleFileSelection(files, fileListElement) {
    const selectedFiles = Array.from(files).slice(0, 10); // Max 10 files
    
    fileListElement.innerHTML = '';
    selectedFiles.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-icon">${getFileIcon(file.name)}</div>
            <div class="file-name">${file.name}</div>
        `;
        fileListElement.appendChild(fileItem);
    });
    
    // Update global selectedFiles
    window.currentSelectedFiles = selectedFiles.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type
    }));
}

/**
 * Handle add course
 */
function handleAddCourse(files) {
    const title = document.getElementById('courseTitle').value;
    const description = document.getElementById('courseDescription').value;
    const filiere = document.getElementById('filiereSelect').value;
    
    // Validate form
    if (!title || !description || !filiere) {
        alert('Veuillez remplir tous les champs requis');
        return;
    }
    
    // Get file names
    const fileNames = window.currentSelectedFiles ? 
        window.currentSelectedFiles.map(f => f.name) : [];
    
    // Add course
    const course = addCourse({
        title: title,
        description: description,
        filiere: filiere,
        files: fileNames
    });
    
    // Reset form
    document.getElementById('courseForm').reset();
    document.getElementById('fileList').innerHTML = '';
    window.currentSelectedFiles = [];
    
    // Update display
    displayTeacherCourses();
    updateCourseCount();
    
    // Show success message
    showSuccess(document.querySelector('.form-section'), 'Cours créé avec succès!');
    
    // Scroll to new course
    setTimeout(() => {
        const courseCards = document.querySelectorAll('.course-card');
        if (courseCards.length > 0) {
            courseCards[courseCards.length - 1].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }, 300);
}

/**
 * Display courses in dashboard
 */
function displayTeacherCourses() {
    const coursesList = document.getElementById('coursesList');
    if (!coursesList) return;
    
    const courses = getAllCourses();
    const subtitle = document.getElementById('courseSubtitle');
    
    if (courses.length === 0) {
        coursesList.innerHTML = '';
        subtitle.textContent = 'Aucun cours créé pour le moment';
        return;
    }
    
    subtitle.textContent = `${courses.length} cours créé${courses.length > 1 ? 's' : ''}`;
    
    coursesList.innerHTML = courses.map((course, index) => `
        <div class="course-card" style="animation-delay: ${index * 100}ms">
            <div class="card-header">
                <h3 class="card-title">${escapeHtml(course.title)}</h3>
                <span class="card-filiere">${escapeHtml(course.filiere)}</span>
            </div>
            <p class="card-description">${escapeHtml(course.description)}</p>
            ${course.files && course.files.length > 0 ? `
                <div class="card-files">
                    <label class="card-files-label">Fichiers (${course.files.length}):</label>
                    <div class="files-list">
                        ${course.files.map(file => `
                            <div class="file-badge">
                                <span>${getFileIcon(file)}</span>
                                <span>${escapeHtml(file)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
            <div class="card-actions">
                <button class="btn-delete" onclick="deleteCourseAndRefresh('${course.id}')">
                    🗑️ Supprimer
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * Delete course and refresh
 */
function deleteCourseAndRefresh(courseId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce cours?')) {
        deleteCourse(courseId);
        displayTeacherCourses();
        updateCourseCount();
        showSuccess(document.querySelector('.courses-section'), 'Cours supprimé');
    }
}

/**
 * Update course count
 */
function updateCourseCount() {
    const courses = getAllCourses();
    const courseCount = document.getElementById('courseCount');
    if (courseCount) {
        courseCount.textContent = courses.length;
    }
}

/* ==========================================
   COURSES PAGE (courses.html)
   ========================================== */

/**
 * Initialize courses page
 */
function initializeCoursesPage() {
    if (document.querySelector('.courses-page')) {
        displayAllCourses();
        setupFilters();
        updateCoursesStats();
    }
}

/**
 * Display all courses
 */
function displayAllCourses(searchTerm = '', filiere = '') {
    const coursesGrid = document.getElementById('coursesDisplayGrid');
    if (!coursesGrid) return;
    
    let courses = filterCourses(searchTerm, filiere);
    
    if (courses.length === 0) {
        coursesGrid.innerHTML = `
            <div class="empty-state">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                    <path d="M20 15H60C62.2091 15 64 16.7909 64 19V65C64 67.2091 62.2091 69 60 69H20C17.7909 69 16 67.2091 16 65V19C16 16.7909 17.7909 15 20 15Z" stroke="currentColor" stroke-width="2" fill="none"/>
                    <path d="M24 25H56M24 40H56M24 55H40" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <h3>Aucun cours disponible</h3>
                <p>${searchTerm || filiere ? 'Essayez une autre recherche' : 'Les cours apparaîtront ici une fois créés par les enseignants'}</p>
            </div>
        `;
        return;
    }
    
    coursesGrid.innerHTML = courses.map((course, index) => `
        <div class="course-card" style="animation-delay: ${index * 50}ms">
            <div class="card-header">
                <h3 class="card-title">${escapeHtml(course.title)}</h3>
                <span class="card-filiere">${escapeHtml(course.filiere)}</span>
            </div>
            <p class="card-description">${escapeHtml(course.description)}</p>
            <div class="card-meta" style="font-size: 0.85rem; color: #9ca3af; margin-top: var(--spacing-md);">
                Créé par: <strong>${escapeHtml(course.createdBy)}</strong>
            </div>
            ${course.files && course.files.length > 0 ? `
                <div class="card-files">
                    <label class="card-files-label">Ressources (${course.files.length}):</label>
                    <div class="files-list">
                        ${course.files.map(file => `
                            <div class="file-badge">
                                <span>${getFileIcon(file)}</span>
                                <span>${escapeHtml(file)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `).join('');
}

/**
 * Setup filter handlers
 */
function setupFilters() {
    const searchInput = document.getElementById('searchInput');
    const filiereFilter = document.getElementById('filiereFilter');
    
    function applyFilters() {
        const search = searchInput ? searchInput.value : '';
        const filiere = filiereFilter ? filiereFilter.value : '';
        displayAllCourses(search, filiere);
        updateCoursesStats();
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }
    
    if (filiereFilter) {
        filiereFilter.addEventListener('change', applyFilters);
    }
}

/**
 * Update courses statistics
 */
function updateCoursesStats() {
    const courses = getAllCourses();
    const totalCoursesEl = document.getElementById('totalCourses');
    const totalFilieresEl = document.getElementById('totalFilieres');
    const totalFilesEl = document.getElementById('totalFiles');
    
    if (totalCoursesEl) totalCoursesEl.textContent = courses.length;
    
    if (totalFilieresEl) {
        const filieres = new Set(courses.map(c => c.filiere));
        totalFilieresEl.textContent = filieres.size;
    }
    
    if (totalFilesEl) {
        const totalFiles = courses.reduce((sum, course) => sum + (course.files ? course.files.length : 0), 0);
        totalFilesEl.textContent = totalFiles;
    }
}

/* ==========================================
   UI UTILITY FUNCTIONS
   ========================================== */

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Show success message
 */
function showSuccess(container, message) {
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
        background: #dcfce7;
        color: #166534;
        padding: 1rem;
        border-radius: 0.5rem;
        margin-bottom: 1rem;
        border-left: 4px solid #10b981;
        animation: slideUp 0.3s ease-out;
        font-weight: 500;
    `;
    successDiv.textContent = message;
    
    if (container) {
        container.insertBefore(successDiv, container.firstChild);
        setTimeout(() => {
            successDiv.style.opacity = '0';
            successDiv.style.transition = 'opacity 0.3s ease-out';
            setTimeout(() => successDiv.remove(), 300);
        }, 3000);
    }
}

/* ==========================================
   PAGE INITIALIZATION
   ========================================== */

// Initialize based on current page
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    initializeCoursesPage();
});

// Handle page visibility
document.addEventListener('visibilitychange', function() {
    if (!document.hidden && document.querySelector('.courses-page')) {
        displayAllCourses();
        updateCoursesStats();
    }
});