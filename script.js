/**
 * ILLO'S BURGER SHOP - INTERACTIVE SCRIPTS
 * vanilla JavaScript implementing parallax, cart simulation, 
 * category filtering, and GDPR-compliant contact form submission.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. NAVIGATION AND SCROLL EFFECT
       ========================================================================== */
    const header = document.querySelector('.main-header');
    const sections = document.querySelectorAll('section, main');
    const navLinks = document.querySelectorAll('.nav-links a, .mobile-links a');
    
    // Add background color to header on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        highlightNavOnScroll();
    });

    // Highlight active link based on current section viewport position
    function highlightNavOnScroll() {
        let scrollPosition = window.scrollY + 120; // offset header height

        sections.forEach(section => {
            if (section.id) {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${section.id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            }
        });
    }

    /* ==========================================================================
       2. MOBILE DRAWER NAVIGATION
       ========================================================================== */
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    
    if (mobileMenuToggle && mobileNav) {
        mobileMenuToggle.addEventListener('click', () => {
            const isOpen = mobileNav.classList.toggle('open');
            mobileMenuToggle.setAttribute('aria-expanded', isOpen);
            mobileNav.setAttribute('aria-hidden', !isOpen);
            
            // Toggle hamburger icon animation
            const bars = mobileMenuToggle.querySelectorAll('.bar');
            if (isOpen) {
                bars[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
                bars[1].style.opacity = '0';
                bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            }
        });

        // Close drawer when link clicked
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.remove('open');
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
                mobileNav.setAttribute('aria-hidden', 'true');
                
                const bars = mobileMenuToggle.querySelectorAll('.bar');
                bars[0].style.transform = 'none';
                bars[1].style.opacity = '1';
                bars[2].style.transform = 'none';
            });
        });
    }

    /* ==========================================================================
       3. INTERACTIVE CURSOR MOUSEMOVE PARALLAX
       ========================================================================== */
    const burgerScene = document.getElementById('burger-scene');
    const parallaxElements = document.querySelectorAll('.parallax-element');
    
    let isMobile = window.matchMedia("(max-width: 992px)").matches;
    window.addEventListener('resize', () => {
        isMobile = window.matchMedia("(max-width: 992px)").matches;
        if (isMobile) {
            resetParallaxElements();
        }
    });

    // We track mouse move inside the hero container for smooth wide-area parallax
    const heroSection = document.querySelector('.hero-section');
    
    if (heroSection && !isMobile) {
        let tX = 0, tY = 0; // Target position
        let cX = 0, cY = 0; // Current position (interpolated)
        
        heroSection.addEventListener('mousemove', (e) => {
            if (isMobile) return;
            
            // Get boundaries of the hero section
            const rect = heroSection.getBoundingClientRect();
            
            // Calculate cursor offset from center of hero section
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            // Normalize offsets to a range of [-1, 1]
            tX = (e.clientX - centerX) / (rect.width / 2);
            tY = (e.clientY - centerY) / (rect.height / 2);
        });

        // Smooth out the movement using Linear Interpolation (lerp) inside an animation loop
        function updateParallax() {
            if (!isMobile) {
                // Lerp current values towards target values for high-end cinematic smoothness
                cX += (tX - cX) * 0.08;
                cY += (tY - cY) * 0.08;
                
                parallaxElements.forEach(el => {
                    const depth = parseFloat(el.getAttribute('data-depth')) || 0.5;
                    // Max shift in pixels
                    const maxShiftX = 40; 
                    const maxShiftY = 40;
                    
                    const shiftX = cX * depth * maxShiftX;
                    const shiftY = cY * depth * maxShiftY;
                    
                    // Keep original element rotation if any
                    let originalRotation = '';
                    if (el.classList.contains('layer-bg-onion-1')) originalRotation = 'rotate(15deg)';
                    if (el.classList.contains('layer-bg-basil-1')) originalRotation = 'rotate(-35deg)';
                    if (el.classList.contains('layer-bg-tomato-1')) originalRotation = 'rotate(-15deg)';
                    if (el.classList.contains('layer-fg-onion-2')) originalRotation = 'rotate(45deg)';
                    if (el.classList.contains('layer-fg-basil-2')) originalRotation = 'rotate(45deg)';
                    if (el.classList.contains('layer-fg-bacon-crumb')) originalRotation = 'rotate(-25deg)';
                    
                    el.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) ${originalRotation}`;
                });
            }
            requestAnimationFrame(updateParallax);
        }
        
        // Start animation loop
        requestAnimationFrame(updateParallax);

        // Reset positions when mouse leaves hero
        heroSection.addEventListener('mouseleave', () => {
            tX = 0;
            tY = 0;
        });
    }

    function resetParallaxElements() {
        parallaxElements.forEach(el => {
            el.style.transform = '';
        });
    }

    /* ==========================================================================
       4. CATEGORIES SELECTOR FILTER
       ========================================================================== */
    const categoryCards = document.querySelectorAll('.category-card');
    const productCards = document.querySelectorAll('.product-card');

    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            
            // Update active category tab
            categoryCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            // Filter products in grid
            productCards.forEach(product => {
                const productCategory = product.getAttribute('data-category');
                
                // Animating out/in
                if (category === 'a-tu-gusto' || productCategory === category) {
                    product.style.display = 'flex';
                    setTimeout(() => {
                        product.style.opacity = '1';
                        product.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    product.style.opacity = '0';
                    product.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        product.style.display = 'none';
                    }, 300); // match fade out transition
                }
            });
        });
        
        // Accessibility keyboard support
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });

    /* ==========================================================================
       5. SIMULATED ECOLOGICAL CART & WHATSAPP INTEGRATION
       ========================================================================== */
    let cart = [];
    const cartWidget = document.getElementById('cart-widget');
    const cartCountEl = document.getElementById('cart-count');
    const cartTotalEl = document.getElementById('cart-total');
    const cartDropdown = document.getElementById('cart-dropdown');
    const cartToggleBtn = document.getElementById('cart-toggle-btn');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartDropdownSubtotal = document.getElementById('cart-dropdown-subtotal');
    const cartDropdownTotal = document.getElementById('cart-dropdown-total');
    const finalizeOrderBtn = document.getElementById('btn-finalizar-pedido');
    
    // Add to cart event listeners
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const name = btn.getAttribute('data-product');
            const price = parseFloat(btn.getAttribute('data-price'));
            
            addToCart(name, price);
            showNotification(`🌱 ${name} añadida al pedido eco!`);
            
            // Small button bounce effect
            btn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 150);
        });
    });

    function addToCart(name, price) {
        // Check if item already exists
        const existingItemIndex = cart.findIndex(item => item.name === name);
        
        if (existingItemIndex > -1) {
            cart[existingItemIndex].quantity += 1;
        } else {
            cart.push({ name, price, quantity: 1 });
        }
        
        updateCartUI();
    }

    function updateCartUI() {
        if (cart.length === 0) {
            cartWidget.style.display = 'none';
            cartDropdown.classList.remove('open');
            return;
        }
        
        cartWidget.style.display = 'block';
        
        // Calculate totals
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        cartCountEl.textContent = totalItems;
        cartTotalEl.textContent = `${subtotal.toFixed(2)}€`;
        cartDropdownSubtotal.textContent = `${subtotal.toFixed(2)}€`;
        cartDropdownTotal.textContent = `${subtotal.toFixed(2)}€`;
        
        // Render dropdown items list
        cartItemsContainer.innerHTML = '';
        cart.forEach((item, index) => {
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <span class="cart-item-name">${item.quantity}x ${item.name}</span>
                <div>
                    <span class="cart-item-price">${(item.price * item.quantity).toFixed(2)}€</span>
                    <button class="remove-item-btn" style="background:none; border:none; color:var(--accent-red); margin-left:10px; cursor:pointer;" data-index="${index}" aria-label="Quitar ${item.name}">✕</button>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
        
        // Add event listeners to remove buttons
        cartItemsContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(btn.getAttribute('data-index'));
                cart[index].quantity -= 1;
                if (cart[index].quantity <= 0) {
                    cart.splice(index, 1);
                }
                updateCartUI();
            });
        });
    }

    // Toggle dropdown view
    if (cartToggleBtn) {
        cartToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            cartDropdown.classList.toggle('open');
        });
    }
    
    // Close dropdown on outside click
    document.addEventListener('click', () => {
        if (cartDropdown) {
            cartDropdown.classList.remove('open');
        }
    });

    if (cartDropdown) {
        cartDropdown.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent closing
        });
    }

    // Finalize order via WhatsApp redirect
    if (finalizeOrderBtn) {
        finalizeOrderBtn.addEventListener('click', () => {
            if (cart.length === 0) return;
            
            let message = `¡Hola, Illo's Burger Shop! 🌱🍔\nMe gustaría realizar un pedido ecológico:\n\n`;
            cart.forEach(item => {
                message += `• ${item.quantity}x ${item.name} (${(item.price * item.quantity).toFixed(2)}€)\n`;
            });
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            message += `\n*Total a pagar: ${total.toFixed(2)}€*\n\nPor favor, confirmadme el pedido y tiempo estimado de entrega. ¡Gracias!`;
            
            // Encode message for URL
            const url = `https://wa.me/34912345678?text=${encodeURIComponent(message)}`;
            
            // Clear cart
            cart = [];
            updateCartUI();
            
            // Redirect
            window.open(url, '_blank');
        });
    }

    /* ==========================================================================
       6. CONTACT FORM & MOCK STORAGE WITH WEB3FORMS INTEGRATION
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const successModal = document.getElementById('success-modal');
    const closeBtnModal = document.getElementById('btn-cerrar-modal');
    const modalNoteLocal = document.getElementById('modal-note-local');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Intercept submission
            
            const submitBtn = contactForm.querySelector('.btn-submit');
            submitBtn.textContent = 'Enviando...';
            submitBtn.disabled = true;

            const accessKeyInput = contactForm.querySelector('input[name="access_key"]');
            const hasRealKey = accessKeyInput && accessKeyInput.value !== 'YOUR_ACCESS_KEY_HERE';
            
            const formData = new FormData(contactForm);
            const formObject = {};
            formData.forEach((value, key) => {
                formObject[key] = value;
            });
            
            // Add current timestamp
            formObject.timestamp = new Date().toLocaleString();

            // Store message locally in LocalStorage as a fallback/mock data list
            let storedMessages = [];
            try {
                const rawMessages = localStorage.getItem('illos_messages');
                if (rawMessages) {
                    storedMessages = JSON.parse(rawMessages);
                }
            } catch (err) {
                console.error("Local storage access failed", err);
            }
            
            storedMessages.push(formObject);
            localStorage.setItem('illos_messages', JSON.stringify(storedMessages));

            if (hasRealKey) {
                // Submit to real API endpoint Web3Forms
                try {
                    const response = await fetch(contactForm.action, {
                        method: 'POST',
                        body: formData
                    });
                    
                    if (response.ok) {
                        modalNoteLocal.style.display = 'none'; // real success
                    } else {
                        // fallback to local if web service fails
                        modalNoteLocal.style.display = 'block';
                    }
                } catch (error) {
                    console.error("Error submitting form online:", error);
                    modalNoteLocal.style.display = 'block';
                }
            } else {
                // No real key provided, simulated save local
                modalNoteLocal.style.display = 'block';
            }

            // Reset form fields
            contactForm.reset();
            
            // Show Success Modal Dialog
            successModal.style.display = 'flex';
            successModal.setAttribute('aria-hidden', 'false');
            
            // Restore button text
            submitBtn.textContent = 'Enviar Mensaje';
            submitBtn.disabled = false;
        });
    }

    if (closeBtnModal && successModal) {
        closeBtnModal.addEventListener('click', () => {
            successModal.style.display = 'none';
            successModal.setAttribute('aria-hidden', 'true');
        });
        
        // Close modal clicking outside the card
        successModal.addEventListener('click', (e) => {
            if (e.target === successModal) {
                closeBtnModal.click();
            }
        });
    }

    /* ==========================================================================
       7. GLOBAL NOTIFICATION SYSTEM UTILITY
       ========================================================================== */
    function showNotification(message) {
        const container = document.getElementById('notification-container');
        if (!container) return;
        
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `<span>${message}</span>`;
        
        container.appendChild(notification);
        
        // Remove from DOM after transition finishes (3 seconds total)
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
});
