// script.js

// Import Three.js core and addons
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Post-processing imports
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

document.addEventListener('DOMContentLoaded', () => {

    // --- Data Definition ---
    const dropdownOptionsData = [
        { label: 'Standard Edition (Pre-order)', value: 'standard' },
        { label: 'Deluxe Edition (Limited)', value: 'deluxe' },
        { label: 'Collector\'s Edition (Exclusive)', value: 'collector' },
        { label: 'Developer Kit (Coming Soon)', value: 'dev-kit' },
    ];

    const accordionItemsData = [
        {
            title: 'Revolutionary Core Technology',
            content: `
                <p>
                    At the heart of our new device lies the <strong>Quasar Engine</strong>, a proprietary AI chip
                    delivering unparalleled processing speed and efficiency. Experience seamless multitasking,
                    lightning-fast rendering, and adaptive performance that learns from your usage patterns.
                </p>
            `,
        },
        {
            title: 'Immersive Holographic Interface',
            content: `
                <ul>
                    <li><strong>True 3D Visualization:</strong> Interact with virtual objects as if they're real.</li>
                    <li><strong>Intuitive Gesture Control:</strong> Navigate with natural hand movements.</li>
                    <li><strong>Dynamic Spatial Audio:</strong> Soundscapes that adapt to your environment.</li>
                </ul>
            `,
        },
        {
            title: 'Sustainable Power & Design',
            content: `
                <p>
                    Crafted from recycled aerospace-grade alloys, our gadget is not only durable but also
                    environmentally conscious. Powered by an advanced <strong>Kinetic Energy Harvester</strong>,
                    it offers weeks of battery life on a single charge, making external power sources
                    a thing of the past.
                </p>
            `,
        },
        {
            title: 'Connectivity & Ecosystem',
            content: `
                <p>
                    Equipped with <strong>Hyper-Wifi 7</strong> and <strong>Sub-ethernet ports</strong>, ensuring you're always connected.
                    Seamlessly integrates with existing smart home devices and offers a growing ecosystem
                    of exclusive apps and experiences.
                </p>
            `,
        },
    ];

    const autoTextMessagesData = [
        'Unveiling the Future of Interaction.',
        'Experience the Unseen, Touch the Untouchable.',
        'Innovation Reimagined. Redefining Possibilities.',
        'Your Next-Gen Journey Starts Here.',
    ];

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 14); // 14 days from now
    const countdownTargetDate = futureDate.toISOString();

    // --- AutoTextEffect Component ---
    const autoTextEffectElement = document.getElementById('auto-text-effect');
    const typingCursorElement = document.querySelector('.typing-cursor');
    let messageIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typingSpeed = 90;
    const deletingSpeed = 45;
    const delayBetweenMessages = 2000;
    const initialDelay = 1000;

    function typeText() {
        const currentMessage = autoTextMessagesData[messageIndex];
        if (isDeleting) {
            autoTextEffectElement.textContent = currentMessage.substring(0, charIndex - 1);
            charIndex--;
        } else {
            autoTextEffectElement.textContent = currentMessage.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting? deletingSpeed : typingSpeed;

        if (!isDeleting && charIndex === currentMessage.length) {
            speed = delayBetweenMessages;
            isDeleting = true;
            typingCursorElement.style.display = 'inline-block'; // Show cursor
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            messageIndex = (messageIndex + 1) % autoTextMessagesData.length;
            speed = 500; // Small pause before typing next message
            typingCursorElement.style.display = 'inline-block'; // Show cursor
        } else {
            typingCursorElement.style.display = 'inline-block'; // Ensure cursor is visible while typing
        }

        setTimeout(typeText, speed);
    }
    setTimeout(typeText, initialDelay); // Start after initial delay

    // --- AnimatedCountdown Component (with flip animation) ---
    const countdownElement = document.getElementById('animated-countdown');
    const launchSound = document.getElementById('launch-sound');
    const countdownUnits = {}; // Store references to countdown unit elements

    function calculateTimeLeft(targetDate) {
        const difference = +new Date(targetDate) - +new Date();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    }

    function createCountdownUnit(label) {
        const unitDiv = document.createElement('div');
        unitDiv.className = 'countdown-unit';
        unitDiv.innerHTML = `
            <div class="countdown-value">
                <span class="current-value">00</span>
                <span class="next-value">00</span>
            </div>
            <div class="countdown-label">${label}</div>
        `;
        return unitDiv;
    }

    function updateCountdownValue(unitId, newValue) {
        const unit = countdownUnits[unitId];
        if (!unit) return;

        const currentValueElement = unit.querySelector('.current-value');
        const nextValueElement = unit.querySelector('.next-value');
        const currentValue = currentValueElement.textContent;
        const formattedNewValue = String(newValue).padStart(2, '0');

        if (currentValue === formattedNewValue) return; // No change, no flip

        nextValueElement.textContent = formattedNewValue;
        unit.querySelector('.countdown-value').classList.add('flip');

        setTimeout(() => {
            currentValueElement.textContent = formattedNewValue;
            unit.querySelector('.countdown-value').classList.remove('flip');
        }, 500); // Duration of the flip animation
    }

    function initCountdownDisplay() {
        ['Days', 'Hours', 'Minutes', 'Seconds'].forEach(label => {
            const unit = createCountdownUnit(label);
            countdownElement.appendChild(unit);
            countdownUnits[label.toLowerCase()] = unit; // Store reference
        });
    }

    let previousTimeLeft = {};
    function updateCountdown() {
        const timeLeft = calculateTimeLeft(countdownTargetDate);
        if (Object.keys(timeLeft).length > 0) {
            for (const unit in timeLeft) {
                if (timeLeft[unit]!== previousTimeLeft[unit]) {
                    updateCountdownValue(unit, timeLeft[unit]);
                }
            }
            previousTimeLeft = timeLeft; // Store for next comparison
        } else {
            // Countdown finished
            if (launchSound &&!launchSound.playing) { // Check if sound is not already playing
                launchSound.play().catch(e => console.error("Error playing sound:", e));
            }
            countdownElement.innerHTML = '<span class="countdown-complete-message">Launch Initiated! Access Granted.</span>';
            clearInterval(countdownInterval); // Stop countdown
        }
    }

    initCountdownDisplay(); // Create initial elements
    const countdownInterval = setInterval(updateCountdown, 1000);
    updateCountdown(); // Initial call to render immediately

    // --- ThreeDBox Component (Three.js setup with Post-processing) ---
    const threeDBoxContainer = document.getElementById('three-d-box');

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(
        75, // fov
        threeDBoxContainer.offsetWidth / threeDBoxContainer.offsetHeight, // aspect
        0.1, // near
        1000 // far
    );
    camera.position.set(0, 0, 3); // Position the camera

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(threeDBoxContainer.offsetWidth, threeDBoxContainer.offsetHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // For better bloom
    renderer.toneMappingExposure = 0.5; // Adjust exposure for bloom
    threeDBoxContainer.appendChild(renderer.domElement);

    // Post-processing Composer
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85); // strength, radius, threshold
    bloomPass.threshold = 0.0; // Lower threshold to make more things bloom
    bloomPass.strength = 0.8; // Adjust bloom strength
    bloomPass.radius = 0.5; // Adjust bloom radius
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass()); // Required for outputting final result

    // Environment (for lighting and reflections)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(renderer), 0.04).texture;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); // soft white light
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // an animation loop is required when damping is enabled
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 1;
    controls.maxDistance = 5;

    // Model Loader
    const loader = new GLTFLoader();
    let model;

    loader.load(
        'gadget.gltf', // Path to your GLTF model in the same directory as index.html
        (gltf) => {
            model = gltf.scene;
            model.traverse((child) => {
                // Adjust emissive properties for bloom effect
                if (child.isMesh) {
                    child.material.emissiveIntensity = 0.5; // Make it glow more
                    child.material.emissive = new THREE.Color(0x00ffff); // Cyan glow
                }
            });
            model.scale.set(1, 1, 1); // Adjust scale if needed
            model.position.set(0, 0, 0); // Center the model
            scene.add(model);
        },
        (xhr) => {
            console.log((xhr.loaded / xhr.total * 100) + '% loaded');
        },
        (error) => {
            console.error('An error occurred loading the GLTF model:', error);
            // Fallback: if GLTF fails, display a simple glowing box
            const geometry = new THREE.BoxGeometry(1, 1, 1);
            const material = new THREE.MeshStandardMaterial({
                color: 0xff00ff, // Magenta
                emissive: 0x00ffff, // Cyan glow
                emissiveIntensity: 1 // Stronger glow for fallback
            });
            model = new THREE.Mesh(geometry, material);
            scene.add(model);
        }
    );

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        controls.update(); // only required if controls.enableDamping is set to true

        if (model) {
            model.rotation.y += 0.005;
            model.rotation.x += 0.002;
        }

        // Render with composer for post-processing effects
        composer.render();
    }
    animate();

    // Handle window resize
    window.addEventListener('resize', () => {
        const width = threeDBoxContainer.offsetWidth;
        const height = threeDBoxContainer.offsetHeight;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
        composer.setSize(width, height); // Also update composer size
    });

    // --- Dropdown Menu Component (with Keyboard Navigation) ---
    const dropdownToggle = document.getElementById('dropdown-toggle');
    const dropdownList = document.getElementById('dropdown-list');
    const selectedOptionText = document.getElementById('selected-option-text');
    const dropdownContainer = document.getElementById('dropdown-menu-container');

    let isDropdownOpen = false;
    let selectedDropdownValue = dropdownOptionsData[0]?.value || null;
    let focusedItemIndex = -1; // For keyboard navigation

    // Populate dropdown list
    function populateDropdown() {
        dropdownList.innerHTML = '';
        dropdownOptionsData.forEach((option, index) => {
            const li = document.createElement('li');
            li.className = 'dropdown-item';
            li.textContent = option.label;
            li.dataset.value = option.value;
            li.dataset.index = index; // Store index for keyboard navigation
            li.setAttribute('role', 'option');

            if (option.value === selectedDropdownValue) {
                li.classList.add('selected');
                selectedOptionText.textContent = option.label;
                selectedOptionText.dataset.text = option.label; // For glitch effect
            }
            li.addEventListener('click', () => handleDropdownSelect(option));
            li.addEventListener('mouseenter', () => {
                removeFocusedState();
                li.classList.add('focused');
                focusedItemIndex = index;
            });
            li.addEventListener('mouseleave', () => {
                li.classList.remove('focused');
                focusedItemIndex = -1;
            });
            dropdownList.appendChild(li);
        });
    }

    function removeFocusedState() {
        dropdownList.querySelectorAll('.dropdown-item').forEach(item => {
            item.classList.remove('focused');
        });
    }

    function toggleDropdown(event) {
        if (event) event.stopPropagation(); // Prevent document click from closing immediately
        isDropdownOpen =!isDropdownOpen;
        dropdownList.style.display = isDropdownOpen? 'block' : 'none';
        dropdownToggle.classList.toggle('active', isDropdownOpen);
        dropdownToggle.setAttribute('aria-expanded', isDropdownOpen);

        if (isDropdownOpen) {
            // Set focus to the currently selected item, or the first one
            const selectedItem = dropdownList.querySelector('.dropdown-item.selected') || dropdownList.firstChild;
            if (selectedItem) {
                selectedItem.classList.add('focused');
                focusedItemIndex = parseInt(selectedItem.dataset.index);
                selectedItem.focus(); // Focus on the element for keyboard interaction
            }
        } else {
            dropdownToggle.focus(); // Return focus to toggle button when closing
            removeFocusedState();
            focusedItemIndex = -1;
        }
    }

    function handleDropdownSelect(option) {
        selectedDropdownValue = option.value;
        selectedOptionText.textContent = option.label;
        selectedOptionText.dataset.text = option.label;
        console.log('Selected Edition:', option.value); // Mimics onSelect prop
        toggleDropdown();

        // Activate glitch effect
        selectedOptionText.classList.add('glitch-effect');
        setTimeout(() => {
            selectedOptionText.classList.remove('glitch-effect');
        }, 500);
        // Update selected class in the list
        dropdownList.querySelectorAll('.dropdown-item').forEach(item => {
            item.classList.toggle('selected', item.dataset.value === selectedDropdownValue);
        });
    }

    // Event Listeners for Dropdown
    dropdownToggle.addEventListener('click', toggleDropdown);

    document.addEventListener('click', (event) => {
        if (!dropdownContainer.contains(event.target) && isDropdownOpen) {
            toggleDropdown(); // No event passed, won't stop propagation
        }
    });

    // Keyboard navigation for dropdown
    dropdownContainer.addEventListener('keydown', (event) => {
        const items = Array.from(dropdownList.children);
        if (items.length === 0) return;

        if (event.key === 'Escape') {
            if (isDropdownOpen) {
                toggleDropdown();
                event.preventDefault();
            }
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault(); // Prevent scrolling the page
            if (!isDropdownOpen) {
                toggleDropdown();
                return;
            }

            removeFocusedState();
            if (event.key === 'ArrowDown') {
                focusedItemIndex = (focusedItemIndex + 1) % items.length;
            } else { // ArrowUp
                focusedItemIndex = (focusedItemIndex - 1 + items.length) % items.length;
            }
            items[focusedItemIndex].classList.add('focused');
            items[focusedItemIndex].focus(); // Move browser focus
        } else if (event.key === 'Enter') {
            if (isDropdownOpen && focusedItemIndex!== -1) {
                items[focusedItemIndex].click(); // Simulate click on focused item
                event.preventDefault();
            }
        }
    });

    populateDropdown(); // Initial population

    // --- Accordion Component ---
    const accordionContainer = document.getElementById('accordion-container');
    let openAccordionIndexes = new Set(); // Use a Set for multiple open

    function renderAccordion() {
        accordionContainer.innerHTML = ''; // Clear previous content
        accordionItemsData.forEach((item, index) => {
            const isOpen = openAccordionIndexes.has(index);
            const accordionItemDiv = document.createElement('div');
            accordionItemDiv.className = 'accordion-item';

            const button = document.createElement('button');
            button.className = `accordion-header ${isOpen? 'open' : ''}`;
            button.setAttribute('aria-expanded', isOpen);
            button.innerHTML = `
                <span>${item.title}</span>
                <span class="accordion-icon">${isOpen? '−' : '+'}</span>
            `;
            button.addEventListener('click', () => toggleAccordion(index));

            const contentWrapper = document.createElement('div');
            contentWrapper.className = 'accordion-content-wrapper';
            contentWrapper.innerHTML = `<div class="accordion-content">${item.content}</div>`;
            accordionItemDiv.appendChild(button);
            accordionItemDiv.appendChild(contentWrapper);

            // Use requestAnimationFrame for safer DOM updates and accurate scrollHeight
            requestAnimationFrame(() => {
                if (isOpen) {
                    contentWrapper.style.maxHeight = `${contentWrapper.scrollHeight}px`;
                } else {
                    contentWrapper.style.maxHeight = '0px';
                }
            });

            accordionContainer.appendChild(accordionItemDiv);
        });
    }

    function toggleAccordion(index) {
        const itemElement = accordionContainer.children[index];
        if (!itemElement) return; // Guard against non-existent item

        const button = itemElement.querySelector('.accordion-header');
        const contentWrapper = itemElement.querySelector('.accordion-content-wrapper');

        const wasOpen = openAccordionIndexes.has(index);

        if (wasOpen) {
            openAccordionIndexes.delete(index);
            button.classList.remove('open');
            button.setAttribute('aria-expanded', 'false');
            contentWrapper.style.maxHeight = '0px';
        } else {
            openAccordionIndexes.add(index);
            button.classList.add('open');
            button.setAttribute('aria-expanded', 'true');

            // Use requestAnimationFrame for safer DOM updates and accurate scrollHeight
            requestAnimationFrame(() => {
                contentWrapper.style.maxHeight = `${contentWrapper.scrollHeight}px`;
            });
        }
    }

    renderAccordion(); // Initial render

    // --- CTA Button ---
    const ctaButton = document.getElementById('cta-button');
    ctaButton.addEventListener('click', () => {
        alert('Pre-order functionality coming soon!');
    });
});

// Add this at the end of your script.js, inside the DOMContentLoaded listener

    // --- Footer Enhancement: Dynamic Year ---
    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }