/**
 * UI Controller for Hotel Search App
 */

// Initialize state
const state = {
    hotels: [],
    totalCount: 0,
    filters: {
        limit: 12,
        skip: 0,
        search: '',
        location: '',
        min_price: '',
        max_price: '',
        min_rating: '',
        order_by: ''
    },
    currentPage: 1,
    cities: [
        "Ahmedabad", "Bengaluru", "Chennai", "Delhi", 
        "Goa", "Gurgaon", "Hyderabad", "Jaipur", 
        "Kolkata", "Mumbai", "Noida", "Pune"
    ]
};

// DOM Elements
const els = {
    cityPills: document.getElementById('cityPills'),
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    sortSelect: document.getElementById('sortSelect'),
    minPrice: document.getElementById('minPrice'),
    maxPrice: document.getElementById('maxPrice'),
    applyFiltersBtn: document.getElementById('applyFiltersBtn'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    hotelGrid: document.getElementById('hotelGrid'),
    resultsTitle: document.getElementById('resultsTitle'),
    resultsCount: document.getElementById('resultsCount'),
    paginationContainer: document.getElementById('paginationContainer'),
    prevPageBtn: document.getElementById('prevPageBtn'),
    nextPageBtn: document.getElementById('nextPageBtn'),
    pageInfo: document.getElementById('pageInfo'),
    hotelModal: document.getElementById('hotelModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    modalBody: document.getElementById('modalBody')
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    renderCityPills();
    setupEventListeners();
    fetchAndRenderHotels();
});

// Setup Event Listeners
function setupEventListeners() {
    // Search
    els.searchBtn.addEventListener('click', () => {
        state.filters.search = els.searchInput.value.trim();
        resetPagination();
        fetchAndRenderHotels();
        scrollToResults();
    });

    els.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            state.filters.search = els.searchInput.value.trim();
            resetPagination();
            fetchAndRenderHotels();
            scrollToResults();
        }
    });

    // Filters Apply
    els.applyFiltersBtn.addEventListener('click', () => {
        // Get selected rating
        const selectedRating = document.querySelector('input[name="ratingFilter"]:checked').value;
        
        state.filters.order_by = els.sortSelect.value;
        state.filters.min_price = els.minPrice.value || '';
        state.filters.max_price = els.maxPrice.value || '';
        state.filters.min_rating = selectedRating || '';
        
        resetPagination();
        fetchAndRenderHotels();
        scrollToResults();
    });

    // Reset Filters
    els.resetFiltersBtn.addEventListener('click', () => {
        els.sortSelect.value = '';
        els.minPrice.value = '';
        els.maxPrice.value = '';
        els.searchInput.value = '';
        document.querySelector('input[name="ratingFilter"][value=""]').checked = true;
        
        // Reset location pills
        document.querySelectorAll('.city-pill').forEach(pill => pill.classList.remove('active'));
        
        // Reset state
        state.filters = {
            limit: 12,
            skip: 0,
            search: '',
            location: '',
            min_price: '',
            max_price: '',
            min_rating: '',
            order_by: ''
        };
        
        els.resultsTitle.textContent = "Popular Hotels";
        
        resetPagination();
        fetchAndRenderHotels();
    });

    // Pagination
    els.prevPageBtn.addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            state.filters.skip = (state.currentPage - 1) * state.filters.limit;
            fetchAndRenderHotels();
            scrollToResults();
        }
    });

    els.nextPageBtn.addEventListener('click', () => {
        const maxPages = Math.ceil(state.totalCount / state.filters.limit);
        if (state.currentPage < maxPages) {
            state.currentPage++;
            state.filters.skip = (state.currentPage - 1) * state.filters.limit;
            fetchAndRenderHotels();
            scrollToResults();
        }
    });

    // Modal close
    els.closeModalBtn.addEventListener('click', closeModal);
    els.hotelModal.addEventListener('click', (e) => {
        if (e.target === els.hotelModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && els.hotelModal.classList.contains('active')) {
            closeModal();
        }
    });
}

function scrollToResults() {
    setTimeout(() => {
        window.scrollTo({ top: document.querySelector('.results').offsetTop - 30, behavior: 'smooth' });
    }, 100);
}

function resetPagination() {
    state.currentPage = 1;
    state.filters.skip = 0;
}

// Render components
function renderCityPills() {
    els.cityPills.innerHTML = state.cities.map(city => 
        `<button class="city-pill" data-city="${city}">${city}</button>`
    ).join('');

    // Add click listeners to pills
    document.querySelectorAll('.city-pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            const city = e.target.dataset.city;
            
            // Toggle active state
            if (state.filters.location === city) {
                state.filters.location = '';
                e.target.classList.remove('active');
                els.resultsTitle.textContent = "Popular Hotels";
            } else {
                document.querySelectorAll('.city-pill').forEach(p => p.classList.remove('active'));
                e.target.classList.add('active');
                state.filters.location = city;
                els.resultsTitle.textContent = `Hotels in ${city}`;
            }
            
            resetPagination();
            fetchAndRenderHotels();
            scrollToResults();
        });
    });
}

function showSkeletons() {
    els.hotelGrid.innerHTML = Array(6).fill('<div class="skeleton-card glass"></div>').join('');
    els.resultsCount.innerHTML = '<i class="ri-loader-4-line ri-spin" style="margin-right: 5px;"></i> Searching...';
}

async function fetchAndRenderHotels() {
    showSkeletons();
    
    try {
        const response = await api.getHotels(state.filters);
        state.hotels = response.data;
        state.totalCount = response.count;
        
        renderHotels();
        updatePaginationInfo();
    } catch (error) {
        els.hotelGrid.innerHTML = `
            <div class="empty-state">
                <i class="ri-error-warning-line"></i>
                <h3>Oops! Something went wrong.</h3>
                <p>Failed to load hotels from the server. Check your connection or try again later.</p>
                <p style="font-size: 0.85rem; color: #64748b; margin-top: 1rem;">Error: ${error.message}</p>
            </div>
        `;
        els.resultsCount.textContent = '0 results';
        els.paginationContainer.classList.add('hidden');
    }
}

function renderHotels() {
    if (!state.hotels || state.hotels.length === 0) {
        els.hotelGrid.innerHTML = `
            <div class="empty-state">
                <i class="ri-search-line"></i>
                <h3>No hotels found</h3>
                <p>Try adjusting your filters or destination.</p>
            </div>
        `;
        els.paginationContainer.classList.add('hidden');
        els.resultsCount.textContent = '0 results';
        return;
    }

    els.resultsCount.textContent = `Showing ${state.hotels.length} of ${state.totalCount} results`;
    els.paginationContainer.classList.remove('hidden');

    const html = state.hotels.map((hotel, index) => {
        // Add random slight delay to stagger animation
        const delay = (index % 12) * 0.05;
        return `
        <article class="hotel-card glass" onclick="openHotelModal(${hotel.id})" style="animation: fadeIn 0.5s ease-out ${delay}s both;">
            <div class="card-img-wrap">
                <img src="${hotel.thumbnail || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&q=80'}" alt="${hotel.name}" loading="lazy">
                <div class="rating-badge">
                    <i class="ri-star-fill"></i> ${Number(hotel.rating).toFixed(1)}
                </div>
            </div>
            <div class="card-body">
                <h3 class="card-title">${hotel.name}</h3>
                <div class="card-location">
                    <i class="ri-map-pin-line"></i> ${hotel.location}
                </div>
                <!-- description short snippet
                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5;">${hotel.description}</p>
                -->
                <div class="card-price-row">
                    <div class="price">₹${parseFloat(hotel.price).toLocaleString('en-IN', {maximumFractionDigits: 0})}<span>/night</span></div>
                    <button class="btn btn-primary" style="padding: 0.5rem 1.2rem; font-size: 0.9rem;">View</button>
                </div>
            </div>
        </article>
        `;
    }).join('');

    els.hotelGrid.innerHTML = html;
}

function updatePaginationInfo() {
    const maxPages = Math.ceil(state.totalCount / state.filters.limit);
    
    if (maxPages <= 1) {
        els.paginationContainer.classList.add('hidden');
        return;
    }
    
    els.paginationContainer.classList.remove('hidden');
    els.pageInfo.textContent = `Page ${state.currentPage} of ${maxPages}`;
    
    els.prevPageBtn.disabled = state.currentPage === 1;
    els.nextPageBtn.disabled = state.currentPage === maxPages;
}

// Modal and Carousel Logic
async function openHotelModal(id) {
    els.modalBody.innerHTML = `
        <div style="padding: 4rem 2rem; text-align: center;">
            <i class="ri-loader-4-line" style="font-size: 3rem; color: var(--primary-gold); animation: spin 1s linear infinite; display: inline-block;"></i>
            <p style="margin-top: 1rem; color: var(--text-muted);">Fetching luxury details...</p>
        </div>
    `;
    els.hotelModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    try {
        const result = await api.getHotelById(id);
        const hotel = result.data || result; // Handle api returning either {data: {...}} or just {...}
        
        const photos = hotel.photos && hotel.photos.length > 0 ? hotel.photos : [hotel.thumbnail || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1080&q=80'];
        
        let carouselHtml = '';
        if (photos.length > 1) {
            carouselHtml = `
                <div class="carousel-container" id="modalCarousel">
                    <div class="carousel-track" id="carouselTrack">
                        ${photos.map(p => `
                            <div class="carousel-slide">
                                <img src="${p}" alt="${hotel.name} Photo" loading="lazy">
                            </div>
                        `).join('')}
                    </div>
                    <button class="carousel-btn carousel-prev" id="btnPrev"><i class="ri-arrow-left-s-line"></i></button>
                    <button class="carousel-btn carousel-next" id="btnNext"><i class="ri-arrow-right-s-line"></i></button>
                    ${photos.length <= 10 ? `
                    <div class="carousel-indicators" id="carouselDots">
                        ${photos.map((_, i) => `<div class="carousel-dot ${i===0?'active':''}" data-index="${i}"></div>`).join('')}
                    </div>
                    ` : ''}
                </div>
            `;
        } else {
            carouselHtml = `
                <div class="carousel-container">
                    <div class="carousel-slide">
                        <img src="${photos[0]}" alt="${hotel.name} Photo">
                    </div>
                </div>
            `;
        }

        els.modalBody.innerHTML = `
            <div class="modal-grid">
                <div class="modal-gallery">
                    ${carouselHtml}
                </div>
                <div class="modal-info">
                    <h2 class="modal-title">${hotel.name}</h2>
                    <div class="modal-meta">
                        <span><i class="ri-map-pin-line"></i> ${hotel.location}</span>
                        <span><i class="ri-star-fill"></i> ${Number(hotel.rating).toFixed(1)} / 5.0</span>
                    </div>
                    
                    <h4 style="margin-bottom: 0.8rem; color: #fff; font-family: var(--font-heading); font-size: 1.3rem;">About this hotel</h4>
                    <p class="modal-desc">${hotel.description || 'Experience ultimate luxury in the heart of ' + hotel.location + '. A perfect blend of comfort and style.'}</p>
                    
                    <div class="modal-price-box">
                        <div>
                            <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 0.2rem;">Price per night</div>
                            <div class="price">₹${parseFloat(hotel.price).toLocaleString('en-IN', {maximumFractionDigits: 0})}</div>
                        </div>
                        <button class="btn btn-primary" style="font-size: 1.1rem; padding: 1rem 2rem;" onclick="alert('Proceeding to booking for ${hotel.name}...')">Book Now</button>
                    </div>
                </div>
            </div>
        `;
        
        if (photos.length > 1) {
            setupCarousel(photos.length);
        }
        
    } catch (error) {
        console.error(error);
        els.modalBody.innerHTML = `
            <div style="padding: 4rem 2rem; text-align: center; color: var(--text-muted);">
                <i class="ri-error-warning-line" style="font-size: 3rem; color: var(--primary-gold); margin-bottom: 1rem; display: block;"></i>
                <h3>Unable to load details</h3>
                <p style="margin-top: 0.5rem;">There was an error fetching the hotel information.</p>
                <button class="btn btn-outline" style="margin-top: 1.5rem;" onclick="closeModal()">Close</button>
            </div>
        `;
    }
}

function setupCarousel(slidesCount) {
    const track = document.getElementById('carouselTrack');
    const nextBtn = document.getElementById('btnNext');
    const prevBtn = document.getElementById('btnPrev');
    const dots = document.querySelectorAll('.carousel-dot');
    let currentIndex = 0;

    function goToSlide(index) {
        if (index < 0) index = slidesCount - 1;
        if (index >= slidesCount) index = 0;
        
        track.style.transform = `translateX(-${index * 100}%)`;
        
        if (dots.length > 0) {
            dots.forEach(d => d.classList.remove('active'));
            dots[index].classList.add('active');
        }
        currentIndex = index;
    }

    if (nextBtn && prevBtn) {
        nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
        prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    }
    
    if (dots.length > 0) {
        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                goToSlide(parseInt(e.target.dataset.index));
            });
        });
    }
}

function closeModal() {
    els.hotelModal.classList.remove('active');
    document.body.style.overflow = '';
}
