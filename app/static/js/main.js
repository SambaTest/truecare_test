/**
 * Financial Advisory Platform - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navbarNav = document.querySelector('.navbar-nav');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function () {
            navbarNav.classList.toggle('active');
        });

        // Close menu when a link is clicked
        const navLinks = navbarNav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navbarNav.classList.remove('active');
            });
        });
    }

    // Enquiry Modal Logic
    const modal = document.getElementById('enquiryModal');
    const openModalBtns = document.querySelectorAll('[data-open-modal]');
    const closeModalBtn = document.querySelector('.modal-close');
    const summaryContainer = document.getElementById('modal-property-summary');
    const summaryContent = document.getElementById('modal-summary-content');

    // Store current property details for WhatsApp
    let currentPropertyDetails = null;

    if (modal) {
        openModalBtns.forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                const serviceType = this.getAttribute('data-service') || '';
                const serviceInput = document.getElementById('service_type');

                // Extract Special Data Attributes
                const investment = this.getAttribute('data-investment');
                const rent = this.getAttribute('data-rent');
                const lease = this.getAttribute('data-lease');

                // Populate Hidden Input
                if (serviceInput && serviceType) {
                    serviceInput.value = 'property'; // Force type to property for logic
                    // If your backend needs specific name, maybe put it in message or a hidden field
                }

                // UI: Populate Summary Box
                if (investment && rent && lease && summaryContainer && summaryContent) {
                    summaryContainer.style.display = 'block';
                    summaryContent.innerHTML = `
                        <strong>${serviceType}</strong><br>
                        <span style="display:inline-block; margin-top:4px;">
                        💰 Investment: <strong>${investment}</strong><br>
                        📈 Monthly Rent: <strong>${rent}</strong><br>
                        🗓️ Lease Term: <strong>${lease}</strong>
                        </span>
                    `;
                    currentPropertyDetails = {
                        name: serviceType,
                        investment: investment,
                        rent: rent,
                        lease: lease
                    };
                } else {
                    if (summaryContainer) summaryContainer.style.display = 'none';
                    currentPropertyDetails = null;
                }

                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', function () {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            });
        }

        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // Form validation & WhatsApp Redirection
    const enquiryForm = document.getElementById('enquiryForm');
    if (enquiryForm) {
        enquiryForm.addEventListener('submit', function (e) {
            e.preventDefault(); // Always prevent default to handle via JS

            const mobile = document.getElementById('mobile');
            const mobileValue = mobile.value.trim();
            const fullName = document.getElementById('full_name').value.trim();
            const message = document.getElementById('message').value.trim();
            const serviceType = document.getElementById('service_type').value;

            // Validate mobile number (Indian format)
            if (!/^[6-9]\d{9}$/.test(mobileValue)) {
                alert('Please enter a valid 10-digit mobile number');
                mobile.focus();
                return false;
            }

            // WhatsApp Logic
            let waMessage = '';
            if (currentPropertyDetails) {
                // Property Specific Message
                waMessage = `Hello, I'm interested in *${currentPropertyDetails.name}*.\n\n` +
                    `*Property Details:*\n` +
                    `💰 Investment: ${currentPropertyDetails.investment}\n` +
                    `📈 Monthly Rent: ${currentPropertyDetails.rent}\n` +
                    `🗓️ Lease Term: ${currentPropertyDetails.lease}\n\n` +
                    `*My Details:*\n` +
                    `Name: ${fullName}\n` +
                    `Mobile: ${mobileValue}\n` +
                    `Message: ${message}`;
            } else {
                // Generic Message
                waMessage = `Hello, I'm interested in *${serviceType}* services.\n\n` +
                    `*My Details:*\n` +
                    `Name: ${fullName}\n` +
                    `Mobile: ${mobileValue}\n` +
                    `Message: ${message}`;
            }

            // Encode and Open WhatsApp
            const waNumber = '918333879899'; // Kapil Contact Number
            const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

            window.open(url, '_blank');

            // Optional: Close modal after sending
            if (modal) modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Admin sidebar toggle (for mobile)
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const adminSidebar = document.querySelector('.admin-sidebar');

    if (sidebarToggle && adminSidebar) {
        sidebarToggle.addEventListener('click', function () {
            adminSidebar.classList.toggle('active');
        });
    }

    // Auto-hide alerts after 5 seconds
    const alerts = document.querySelectorAll('.alert-dismissible');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 300);
        }, 5000);
    });
});


// Filter Logic for Chit Plans (Budget & Duration)
function filterByBudget() {
    const minVal = parseInt(document.getElementById('minBudget').value) || 0;
    const maxVal = parseInt(document.getElementById('maxBudget').value) || 999999999;
    const monthVal = document.getElementById('monthsFilter').value;

    let visibleCount = 0;

    // Iterate through all plan rows INSIDE the plansAccordion only
    // This prevents hiding "Fixed Interest" cards which are in a different section
    const container = document.getElementById('plansAccordion');
    if (!container) return;

    container.querySelectorAll('.acc-plan-row').forEach(row => {
        // Find parent group to get Chit Value
        const group = row.closest('.accordion-group');
        if (!group) return;

        const chitValue = parseInt(group.getAttribute('data-value')) || 0;
        const duration = parseInt(row.getAttribute('data-duration')) || 50;

        // Calculate Monthly Installment (Approx)
        const installment = chitValue / duration;

        // Check Logic
        const matchesBudget = installment >= minVal && installment <= maxVal;
        const matchesMonth = monthVal === 'all' || duration.toString() === monthVal;

        if (matchesBudget && matchesMonth) {
            row.style.display = 'flex';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });

    // Update Counter
    const countEl = document.getElementById('planCount');
    if (countEl) countEl.textContent = visibleCount;

    // Hide Empty Groups (Only inside the target container)
    container.querySelectorAll('.accordion-group').forEach(group => {
        // Check if any row inside THIS group is visible
        const visibleRows = Array.from(group.querySelectorAll('.acc-plan-row')).filter(r => r.style.display !== 'none');
        if (visibleRows.length > 0) {
            group.style.display = 'block';
        } else {
            group.style.display = 'none';
        }
    });
}
// Run once on load to set initial state
document.addEventListener('DOMContentLoaded', filterByBudget);
