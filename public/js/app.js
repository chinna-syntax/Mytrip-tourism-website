document.addEventListener('DOMContentLoaded', () => {
    
    // --- AUTHENTICATION STATE ---
    const checkAuth = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const navAuth = document.getElementById('nav-auth');
        const navLogout = document.getElementById('nav-logout');
        const navUser = document.getElementById('nav-user');

        if (user) {
            if(navAuth) navAuth.style.display = 'none';
            if(navLogout) navLogout.style.display = 'block';
            if(navUser) {
                navUser.textContent = `Hi, ${user.name}`;
                navUser.style.display = 'block';
            }
        } else {
            if(navAuth) navAuth.style.display = 'block';
            if(navLogout) navLogout.style.display = 'none';
            if(navUser) navUser.style.display = 'none';
        }
    };

    const navLogout = document.getElementById('nav-logout');
    if (navLogout) {
        navLogout.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('user');
            window.location.href = '/index.html';
        });
    }

    checkAuth();

    // --- HOME PAGE SEARCH ---
    const searchForm = document.getElementById('search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const from = document.getElementById('from-input').value;
            const to = document.getElementById('to-input').value;
            window.location.href = `/results.html?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
        });
    }

    // --- AUTH PAGE TABS & FORMS ---
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const authError = document.getElementById('auth-error');

    if (tabLogin && tabSignup) {
        tabLogin.addEventListener('click', () => {
            tabLogin.classList.add('active');
            tabSignup.classList.remove('active');
            loginForm.style.display = 'flex';
            signupForm.style.display = 'none';
            authError.textContent = '';
        });

        tabSignup.addEventListener('click', () => {
            tabSignup.classList.add('active');
            tabLogin.classList.remove('active');
            signupForm.style.display = 'flex';
            loginForm.style.display = 'none';
            authError.textContent = '';
        });

        const handleAuth = async (url, body) => {
            try {
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                });
                const data = await res.json();
                
                if (res.ok) {
                    if (data.user) {
                        localStorage.setItem('user', JSON.stringify(data.user));
                    }
                    window.location.href = '/index.html';
                } else {
                    authError.textContent = data.error || 'Authentication failed';
                }
            } catch (err) {
                authError.textContent = 'Network error. Please try again later.';
            }
        };

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleAuth('/api/login', {
                email: document.getElementById('login-email').value,
                password: document.getElementById('login-password').value
            });
        });

        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleAuth('/api/signup', {
                name: document.getElementById('signup-name').value,
                email: document.getElementById('signup-email').value,
                password: document.getElementById('signup-password').value
            });
        });

        // Dummy Social Buttons
        document.querySelectorAll('.social-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                alert("Third-party OAuth integration (Google/Facebook) would trigger here.");
            });
        });
    }

    // --- RENDER HELPERS ---
    const renderTransportCard = (t) => `
        <div class="card transport-card" data-cost="${t.cost}">
            <div class="transport-info">
                <h3>${t.airline} (${t.mode})</h3>
                <p style="font-size:0.9rem; color:var(--gray);">${t.from} to ${t.to}</p>
                <p>Departs: ${t.departure} • Duration: ${t.duration}</p>
                <span style="display:inline-block; margin-top:5px; padding:3px 8px; background:var(--bg-light); border-radius:4px; font-size:0.8rem; color:var(--secondary-blue); font-weight:bold;">${t.budgetCategory}</span>
            </div>
            <div class="transport-price">$${t.cost}</div>
        </div>
    `;

    const renderHotelCard = (h) => `
        <div class="card hotel-card" data-cost="${h.costPerNight}">
            <div style="overflow:hidden;"><img src="${h.image}" alt="${h.name}" class="hotel-img"></div>
            <div class="hotel-details">
                <h3>${h.name}</h3>
                <p style="font-size:0.9rem; color:var(--gray);">City: ${h.city}</p>
                <p>⭐ ${h.rating} Stars</p>
                <span style="display:inline-block; margin-top:5px; padding:3px 8px; background:var(--bg-light); border-radius:4px; font-size:0.8rem; color:var(--secondary-blue); font-weight:bold;">${h.budgetCategory}</span>
                <div class="hotel-price">$${h.costPerNight} <span style="font-size:0.8rem; color:var(--gray)">/ night</span></div>
            </div>
        </div>
    `;

    // --- RESULTS PAGE LOGIC ---
    const routeTitle = document.getElementById('route-title');
    if (routeTitle) {
        const urlParams = new URLSearchParams(window.location.search);
        const from = urlParams.get('from');
        const to = urlParams.get('to');
        
        routeTitle.textContent = `${from} to ${to}`;

        let selectedTransportCost = 0;
        let selectedHotelCost = 0;

        const updateSummary = () => {
            document.getElementById('sum-transport-cost').textContent = `$${selectedTransportCost}`;
            document.getElementById('sum-hotel-cost').textContent = `$${selectedHotelCost}`;
            document.getElementById('sum-total').textContent = `$${selectedTransportCost + selectedHotelCost}`;
        };

        const fetchResults = async () => {
            try {
                const res = await fetch(`/api/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
                const data = await res.json();
                
                const transportList = document.getElementById('transport-list');
                const hotelList = document.getElementById('hotel-list');

                if (data.transports.length === 0) {
                    transportList.innerHTML = '<p>No transports found for this route.</p>';
                } else {
                    transportList.innerHTML = data.transports.map(renderTransportCard).join('');
                }

                if (data.hotels.length === 0) {
                    hotelList.innerHTML = '<p>No hotels found in this destination.</p>';
                } else {
                    hotelList.innerHTML = data.hotels.map(renderHotelCard).join('');
                }

                // Add selection handlers
                document.querySelectorAll('.transport-card').forEach(card => {
                    card.addEventListener('click', function() {
                        document.querySelectorAll('.transport-card').forEach(c => c.classList.remove('selected'));
                        this.classList.add('selected');
                        selectedTransportCost = parseInt(this.dataset.cost);
                        updateSummary();
                    });
                });

                document.querySelectorAll('.hotel-card').forEach(card => {
                    card.addEventListener('click', function() {
                        document.querySelectorAll('.hotel-card').forEach(c => c.classList.remove('selected'));
                        this.classList.add('selected');
                        selectedHotelCost = parseInt(this.dataset.cost);
                        updateSummary();
                    });
                });

            } catch (err) {
                console.error("Failed to fetch results", err);
            }
        };

        fetchResults();
    }

    // --- HOTELS PAGE LOGIC ---
    const hotelsContainer = document.getElementById('hotels-container');
    if (hotelsContainer) {
        const fetchHotels = async () => {
            try {
                const res = await fetch('/api/hotels');
                const hotels = await res.json();
                
                const expensive = hotels.filter(h => h.budgetCategory === 'Expensive');
                const medium = hotels.filter(h => h.budgetCategory === 'Medium');
                const low = hotels.filter(h => h.budgetCategory === 'Low Budget');

                hotelsContainer.innerHTML = `
                    <div class="category-section">
                        <h3>Luxury Resorts (Expensive)</h3>
                        <div class="grid-layout">${expensive.map(renderHotelCard).join('')}</div>
                    </div>
                    <div class="category-section">
                        <h3>Premium Hotels (Medium)</h3>
                        <div class="grid-layout">${medium.map(renderHotelCard).join('')}</div>
                    </div>
                    <div class="category-section">
                        <h3>Budget Stays (Low Budget)</h3>
                        <div class="grid-layout">${low.map(renderHotelCard).join('')}</div>
                    </div>
                `;
            } catch (err) {
                console.error("Failed to fetch hotels", err);
            }
        };
        fetchHotels();
    }

    // --- TRANSPORT PAGE LOGIC ---
    const transportContainer = document.getElementById('transport-container');
    if (transportContainer) {
        const fetchTransports = async () => {
            try {
                const res = await fetch('/api/transport');
                const transports = await res.json();
                
                const expensive = transports.filter(t => t.budgetCategory === 'Expensive');
                const medium = transports.filter(t => t.budgetCategory === 'Medium');
                const low = transports.filter(t => t.budgetCategory === 'Low Budget');

                transportContainer.innerHTML = `
                    <div class="category-section">
                        <h3>1st Class & High-Speed (Expensive)</h3>
                        <div class="list-container">${expensive.map(renderTransportCard).join('')}</div>
                    </div>
                    <div class="category-section">
                        <h3>Standard & Economy (Medium)</h3>
                        <div class="list-container">${medium.map(renderTransportCard).join('')}</div>
                    </div>
                    <div class="category-section">
                        <h3>Coaches & Sleepers (Low Budget)</h3>
                        <div class="list-container">${low.map(renderTransportCard).join('')}</div>
                    </div>
                `;
            } catch (err) {
                console.error("Failed to fetch transports", err);
            }
        };
        fetchTransports();
    }

    // --- BUDGET PLANNER LOGIC ---
    const plannerForm = document.getElementById('planner-form');
    if (plannerForm) {
        plannerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const from = document.getElementById('plan-from').value;
            const to = document.getElementById('plan-to').value;
            const tTier = document.getElementById('plan-transport-tier').value;
            const hTier = document.getElementById('plan-hotel-tier').value;
            const nights = parseInt(document.getElementById('plan-nights').value);

            const resultsDiv = document.getElementById('planner-results');
            resultsDiv.innerHTML = '<p>Calculating...</p>';

            try {
                // Fetch standard data to simulate real engine
                const [tRes, hRes] = await Promise.all([
                    fetch('/api/transport'),
                    fetch('/api/hotels')
                ]);
                const transports = await tRes.json();
                const hotels = await hRes.json();

                // Find matching options based on budget
                const tMatch = transports.find(t => t.budgetCategory === tTier) || { cost: tTier === 'Expensive' ? 1000 : tTier === 'Medium' ? 300 : 50 };
                const hMatch = hotels.find(h => h.budgetCategory === hTier) || { costPerNight: hTier === 'Expensive' ? 800 : hTier === 'Medium' ? 200 : 40 };

                const totalTransport = tMatch.cost;
                const totalHotel = hMatch.costPerNight * nights;
                const grandTotal = totalTransport + totalHotel;

                resultsDiv.innerHTML = `
                    <div style="background: rgba(255,255,255,0.1); padding: 1.5rem; border-radius: 8px;">
                        <h3 style="margin-bottom:1rem; border-bottom:1px solid rgba(255,255,255,0.2); padding-bottom:0.5rem;">Estimated Summary for ${from} to ${to}</h3>
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
                            <span>Transport (${tTier} Tier):</span>
                            <span>$${totalTransport}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.8rem;">
                            <span>Hotel (${hTier} Tier x ${nights} nights):</span>
                            <span>$${totalHotel}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; font-size:1.3rem; font-weight:bold; color:var(--accent-orange); border-top:1px solid rgba(255,255,255,0.2); padding-top:1rem;">
                            <span>Total Grand Estimate:</span>
                            <span>$${grandTotal}</span>
                        </div>
                        <button class="btn btn-primary full-width mt-1" style="background:var(--white); color:var(--primary-blue);" onclick="window.location.href='/results.html?from=${from}&to=${to}'">Proceed to Booking</button>
                    </div>
                `;

            } catch (err) {
                resultsDiv.innerHTML = '<p style="color:red;">Error calculating estimate.</p>';
            }
        });
    }

});
