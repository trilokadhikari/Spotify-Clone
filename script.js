document.addEventListener("DOMContentLoaded", () => {
    const allCards = [...document.querySelectorAll(".cards1")];

    const TRACKS = allCards.map(card => ({
        index: parseInt(card.dataset.index, 10),
        title: card.dataset.title || card.querySelector(".cardTitle").textContent || "Unknown Title",
        artist: card.dataset.artist || card.querySelector(".cardDescription")?.textContent || "",
        img: card.dataset.img || "",
        card,
    }));

    function hashSimple(str) {
        let h = 5381;
        for (let i = 0; i < str.length; i++) {
            h = (h * 33) ^ str.charCodeAt(i);
        }
        return (h >>> 0).toString(16);
    }

    function getUsers() {
        return JSON.parse(localStorage.getItem("sp_users") || "{}");
    }
    function saveUsers(u) {
        localStorage.setItem("sp_users", JSON.stringify(u));
    }
    function getCurrentUser() {
        return JSON.parse(localStorage.getItem("sp_session") || "null");
    }
    function setCurrentUser(u) {
        localStorage.setItem("sp_session", JSON.stringify(u));
    }
    function clearCurrentUser() {
        localStorage.removeItem("sp_session");
    }

    const toast = document.getElementById("toast");
    let toastTimer;

    function showToast(msg, duration = 2800) {
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, duration);
    }

    const loginModel = document.getElementById("loginModel");
    const signupModel = document.getElementById("signupModel");

    function openModel(el) {
        el.classList.add("active");
        document.body.style.overflow = "hidden";
    }
    function closeModel(el) {
        el.classList.remove("active");
        document.body.style.overflow = "";
    }
    function closeAllModels(e) {
        [loginModel, signupModel].forEach(closeModel);
    }

    [loginModel, signupModel].forEach(m => {
        m.addEventListener("click", (e) => {
            if (e.target === m) {
                closeAllModels();
            }
        });
    });

    document.getElementById("loginClose")?.addEventListener("click", () => closeModel(loginModel));
    document.getElementById("signupClose")?.addEventListener("click", () => closeModel(signupModel));

    document.getElementById("switchToSignup")?.addEventListener("click", e => {
        e.preventDefault();
        closeModel(loginModel);
        openModel(signupModel);
    });
    document.getElementById("switchToLogin")?.addEventListener("click", e => {
        e.preventDefault();
        closeModel(signupModel);
        openModel(loginModel);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeAllModels();
        }
    });

    const authButtons = document.getElementById("authButtons");
    const userMenu = document.getElementById("userMenu");
    const userAvatar = document.getElementById("userAvatar");
    const userDropdown = document.getElementById("userDropdown");
    const userDropdownName = document.getElementById("userDropdownName");
    const promoBanner = document.getElementById("promoBanner");

    function applyAuthUI() {
        const user = getCurrentUser();
        if (user) {
            authButtons.style.display = "none";
            userMenu.style.display = "flex";
            promoBanner.style.display = "none";
            const initial = (user.username[0] || user.email[0] || "U"[0].toUpperCase());
            userAvatar.textContent = initial;
            userDropdownName.textContent = user.username;
        } else {
            authButtons.style.display = "flex";
            userMenu.style.display = "none";
            promoBanner.style.display = "flex";
        }
    }

    applyAuthUI();

    userAvatar.addEventListener("click", e => {
        e.stopPropagation();
        userDropdown.classList.toggle("active");
    });
    document.addEventListener("click", () => userDropdown.classList.remove("active"));

    document.getElementById("dorpdownLogout")?.addEventListener("click", e => {
        e.preventDefault();
        clearCurrentUser();
        applyAuthUI();
        showToast("You have been logged out");
        userDropdown.classList.remove("active");
    });

    document.getElementById("dropdownProfile")?.addEventListener("click", e => {
        e.preventDefault();
        showToast("Profile page coming soon!");
    });
    document.getElementById("dropdownSettings")?.addEventListener("click", e => {
        e.preventDefault();
        showToast("Settings coming soon!");
    });

    const loginError = document.getElementById("loginError");

    document.getElementById("loginSubmit")?.addEventListener("click", () => {
        const email = document.getElementById("loginEmail").value.trim();
        const pass = document.getElementById("loginPassword").value;
        loginError.textContent = "";

        if (!email || !pass) {
            loginError.textContent = "Please fill in all fields.";
            return;
        }

        const users = getUsers();

        const key = Object.keys(users).find(k => k === email || users[k].username === email);
        const user = key ? users[key] : null;

        if (!user || user.passwordHash != hashSimple(pass)) {
            loginError.textContent = "Incorrect email or password.";
            return;
        }

        setCurrentUser({
            email: key,
            username: user.username
        });
        closeModel(loginModel);
        applyAuthUI();
        showToast(`Welcome back, ${user.username || key}! 🎵`);
    });

    const signupError = document.getElementById("signupError");

    document.getElementById("signupSubmit")?.addEventListener("click", () => {
        const email = document.getElementById("signupEmail").value.trim();
        const pass = document.getElementById("signupPassword").value;
        const username = document.getElementById("signupUsername").value.trim();
        signupError.textContent = "";

        if (!email || !pass || !username) {
            signupError.textContent = "Please fill in all fields.";
            return;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            signupError.textContent = "Enter a valid email address.";
            return;
        }
        if (pass.length < 8) {
            signupError.textContent = "Password must be at least 8 characters.";
            return;
        }
        if (username.length < 2) {
            signupError.textContent = "Username must be at least 2 characters.";
            return;
        }

        const users = getUsers();
        if (users[email]) {
            signupError.textContent = "An account with this email already exists.";
            return;
        }

        users[email] = { username, passwordHash: hashSimple(pass) };
        saveUsers(users);
        setCurrentUser({ email, username });
        closemodal(signupmodel);
        applyAuthUI();
        showToast(`Account created! Welcome, ${username}! 🎉`);
    });

    document.querySelectorAll(".socialAuthBtn").forEach(btn => {
        btn.addEventListener("click", () => showToast("Delete all social media !!"));
    });

    document.getElementById("navLogInBtn")?.addEventListener("click", () => { closeAllmodals(); openmodal(loginmodel); });
    document.getElementById("navSignUpBtn")?.addEventListener("click", () => { closeAllmodals(); openmodal(signupmodel); });
    document.getElementById("promoSignUpBtn")?.addEventListener("click", () => { closeAllmodals(); openmodal(signupmodel); });

    document.getElementById("navPremiumBtn")?.addEventListener("click", () => showToast("You are too broke!!"));
    document.getElementById("navSupportBtn")?.addEventListener("click", () => showToast("First, support yourself🙂"));
    document.getElementById("navDownloadBtn")?.addEventListener("click", () => showToast("Download the Spotify app from spotify.com"));
    document.getElementById("installBtn")?.addEventListener("click", () => showToast("Install the Spotify app from spotify.com"));

    document.querySelector(".create")?.addEventListener("click", () => {
        if (getCurrentUser()) {
            showToast("You can only create fake scenarios 🙂");
        }
        else {
            openmodal(signupmodel);
        }
    });

    const playerBar = document.getElementById("playerBar");
    const playerThumb = document.getElementById("playerThumb");
    const playerTitle = document.getElementById("playerTitle");
    const playerArtist = document.getElementById("playerArtist");
    const playerPlayPause = document.getElementById("playerPlayPause");
    const playIcon = document.getElementById("playIcon");
    const pauseIcon = document.getElementById("pauseIcon");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const shuffleBtn = document.getElementById("shuffleBtn");
    const repeatBtn = document.getElementById("repeatBtn");
    const heartBtn = document.getElementById("heartBtn");
    const muteBtn = document.getElementById("muteBtn");
    const volIcon = document.getElementById("volIcon");
    const muteIcon = document.getElementById("muteIcon");
    const volumeSlider = document.getElementById("volumeSlider");
    const progressBarTrack = document.getElementById("progressBarTrack");
    const progressBarFill = document.getElementById("progressBarFill");
    const progressBarThumb = document.getElementById("progressBarThumb");
    const currentTimeEl = document.getElementById("currentTime");
    const totalTimeEl = document.getElementById("totalTime");

    const player = {
        trackIndex: -1,
        isPlaying: false,
        isShuffle: false,
        repeatMode: 0,
        isMuted: false,
        volume: 80,
        progress: 0,
        duration: 210,
        elapsed: 0,
        liked: new Set(),
        intervalId: null,
    };

    const DURATIONS = [
        214, 198, 232, 187, 245, 201, 178, 223, 196, 210,
        194, 207, 226, 183, 215, 203, 218, 191, 224, 209,
    ];

    function fmtTime(sec) {
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s.toString().padStart(2, "0")}`;
    }
    function setActiveCard(trackIdx) {
        allCards.forEach(c => c.classList.remove("is-playing"));
        if (trackIdx >= 0 && TRACKS[trackIdx]) {
            TRACKS[trackIdx].card.classList.add("is-playing");
            updateCardPlayBtn(trackIdx, true);
        }
    }

    function updateCardPlayBtn(trackIdx, playing) {
        TRACKS.forEach((t, i) => {
            const btn = t.card.querySelector(".play");
            if (!btn) return;
            btn.innerHTML = playing && i === trackIdx
                ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none"><circle cx="12" cy="12" r="10" fill="#1ed760"></circle><path d="M8 7h2v10H8zm6 0h2v10h-2z" fill="black"></path></svg>`
                : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none"><circle cx="12" cy="12" r="10" fill="#1ed760"></circle><path d="M10 8L16 12L10 16V8Z" fill="black"></path></svg>`;
        });
    }

    function loadTrack(trackIdx, autoPlay = true) {
        if (trackIdx < 0 || trackIdx >= TRACKS.length) {
            return;
        }
        const t = TRACKS[trackIdx];
        player.trackIndex = trackIdx;
        player.elapsed    = 0;
        player.duration   = DURATIONS[trackIdx] || 210;

        playerThumb.src      = t.img;
        playerTitle.textContent  = t.title;
        playerArtist.textContent = t.artist;
        updateProgress();
        totalTimeEl.textContent = fmtTime(player.duration);

        heartBtn.classList.toggle("liked", player.liked.has(trackIdx));

        playerBar.classList.add("visible");

        if (autoPlay) {
            startPlay();
        } 
        else {
            pausePlay();
        }
        setActiveCard(trackIdx);
    }

    function startPlay() {
        player.isPlaying = true;
        playIcon.style.display  = "none";
        pauseIcon.style.display = "";

        clearInterval(player.intervalId);
        player.intervalId = setInterval(() => {
            if (!player.isPlaying) return;
            player.elapsed = Math.min(player.elapsed + 1, player.duration);
            updateProgress();
            if (player.elapsed >= player.duration) {
                onTrackEnd();
            }
        }, 1000);

        updateCardPlayBtn(player.trackIndex, true);
    }

    function pausePlay() {
        player.isPlaying = false;
        playIcon.style.display  = "";
        pauseIcon.style.display = "none";
        clearInterval(player.intervalId);
        updateCardPlayBtn(player.trackIndex, false);
    }

    function togglePlayPause() {
        if (player.trackIndex < 0) {
            loadTrack(0);
            return;
        }
        if (player.isPlaying) {
            pausePlay(); 
        }
        else {
            startPlay();
        }
    }

    function updateProgress() {
        const pct = player.duration > 0 ? (player.elapsed / player.duration) * 100 : 0;
        progressBarFill.style.width        = `${pct}%`;
        progressBarThumb.style.left        = `${pct}%`;
        currentTimeEl.textContent          = fmtTime(player.elapsed);
    }

    function onTrackEnd() {
        clearInterval(player.intervalId);
        if (player.repeatMode === 2) {
            player.elapsed = 0;
            startPlay();
        } 
        else {
            playNext();
        }
    }

    function playNext() {
        let next;
        if (player.isShuffle) {
            next = Math.floor(Math.random() * TRACKS.length);
        } 
        else {
            next = (player.trackIndex + 1) % TRACKS.length;
        }
        if (player.repeatMode === 0 && player.trackIndex === TRACKS.length - 1 && !player.isShuffle) {
            pausePlay();
            return;
        }
        loadTrack(next);
    }

    function playPrev() {
        if (player.elapsed > 3) {
            player.elapsed = 0;
            updateProgress();
            return;
        }
        let prev;
        if (player.isShuffle) {
            prev = Math.floor(Math.random() * TRACKS.length);
        } 
        else {
            prev = (player.trackIndex - 1 + TRACKS.length) % TRACKS.length;
        }
        loadTrack(prev);
    }

    function toggleShuffle() {
        player.isShuffle = !player.isShuffle;
        shuffleBtn.classList.toggle("active", player.isShuffle);
        showToast(player.isShuffle ? "Shuffle on" : "Shuffle off");
    }

    function cycleRepeat() {
        player.repeatMode = (player.repeatMode + 1) % 3;
        const labels = ["Repeat off", "Repeat all", "Repeat one"];
        showToast(labels[player.repeatMode]);
        repeatBtn.classList.toggle("active", player.repeatMode > 0);
        repeatBtn.querySelector("svg path:last-child") && (() => {})();
        if (player.repeatMode === 2) {
            repeatBtn.title = "Repeat: One";
        } 
        else if (player.repeatMode === 1) {
            repeatBtn.title = "Repeat: All";
        } 
        else {
            repeatBtn.title = "Repeat: Off";
        }
    }

    function toggleHeart() {
        const idx = player.trackIndex;
        if (idx < 0) return;
        if (player.liked.has(idx)) {
            player.liked.delete(idx);
            heartBtn.classList.remove('liked');
            showToast('Removed from Liked Songs');
        } else {
            player.liked.add(idx);
            heartBtn.classList.add('liked');
            showToast('Added to Liked Songs ♥');
        }
    }

    function setVolume(val) {
        player.volume = val;
        volumeSlider.value = val;
        if (val === 0) {
            player.isMuted = true;
            volIcon.style.display  = "none";
            muteIcon.style.display = "";
        } 
        else {
            player.isMuted = false;
            volIcon.style.display  = "";
            muteIcon.style.display = "none";
        }
    }
    function toggleMute() {
        if (player.isMuted) {
            setVolume(player.volume || 80);
        } 
        else {
            setVolume(0);
        }
    }
    let isDragging = false;

    function scrubFromEvent(e) {
        const rect = progressBarTrack.getBoundingClientRect();
        const x    = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
        const pct  = x / rect.width;
        player.elapsed = Math.round(pct * player.duration);
        updateProgress();
    }

    progressBarTrack.addEventListener("mousedown", e => {
        isDragging = true;
        scrubFromEvent(e);
        if (!player.isPlaying && player.trackIndex >= 0) {
            startPlay();
        }
    });
    document.addEventListener("mousemove", e => { 
        if (isDragging) {
            scrubFromEvent(e); 
        }
    });
    document.addEventListener("mouseup",   ()=> { 
        isDragging = false; 
    });
    progressBarTrack.addEventListener("touchstart", e => { isDragging = true; scrubFromEvent(e.touches[0]); }, { passive: true });
    document.addEventListener("touchmove",  e => { if (isDragging) scrubFromEvent(e.touches[0]); }, { passive: true });
    document.addEventListener("touchend",   ()=> { isDragging = false; });

    playerPlayPause.addEventListener("click", togglePlayPause);
    prevBtn.addEventListener("click",   playPrev);
    nextBtn.addEventListener("click",   playNext);
    shuffleBtn.addEventListener("click", toggleShuffle);
    repeatBtn.addEventListener("click",  cycleRepeat);
    heartBtn.addEventListener("click",   toggleHeart);
    muteBtn.addEventListener("click",    toggleMute);
    volumeSlider.addEventListener("input", e => setVolume(parseInt(e.target.value, 10)));

    TRACKS.forEach((t, i) => {
        const btn = t.card.querySelector(".play");
        if (!btn) return;

        btn.addEventListener("click", e => {
            e.stopPropagation();
            if (player.trackIndex === i) {
                togglePlayPause();
            } 
            else {
                loadTrack(i);
            }
        });

        t.card.addEventListener("click", () => {
            if (player.trackIndex === i) {
                togglePlayPause();
            } 
            else {
                loadTrack(i);
            }
        });
    });

    document.addEventListener("keydown", e => {
        if (["INPUT","TEXTAREA"].includes(e.target.tagName)) return;
        if (e.key === " ") { e.preventDefault(); togglePlayPause(); }
        if (e.key === "ArrowRight") { e.preventDefault(); playNext(); }
        if (e.key === "ArrowLeft")  { e.preventDefault(); playPrev(); }
        if (e.key === "s") toggleShuffle();
        if (e.key === "r") cycleRepeat();
        if (e.key === "m") toggleMute();
    });

    initSliders();


    const hamburger = document.getElementById("hamburger");
    const aside     = document.querySelector("aside");
    const overlay   = document.getElementById("mobileOverlay");

    hamburger?.addEventListener("click", () => {
        aside.classList.toggle("open");
        overlay.classList.toggle("active");
        hamburger.classList.toggle("active");
        document.body.style.overflow = aside.classList.contains("open") ? "hidden" : "";
    });

    overlay?.addEventListener("click", closeSidebar);

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") closeSidebar();
    });

    function closeSidebar() {
        aside?.classList.remove("open");
        overlay?.classList.remove("active");
        hamburger?.classList.remove("active");
        document.body.style.overflow = "";
    }

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) closeSidebar();
    });

    const searchInput = document.querySelector(".searchInput");
    searchInput?.addEventListener("input", debounce(e => {
        const q = e.target.value.toLowerCase().trim();
        document.querySelectorAll(".cards1, .cards2").forEach(card => {
            const title = card.querySelector(".cardTitle")?.textContent.toLowerCase()       ?? "";
            const desc  = card.querySelector(".cardDescription")?.textContent.toLowerCase() ?? "";
            card.style.opacity   = (!q || title.includes(q) || desc.includes(q)) ? "1" : "0.2";
            card.style.transform = (!q || title.includes(q) || desc.includes(q)) ? ""    : "scale(0.95)";
        });
    }, 250));

    searchInput?.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            searchInput.value = "";
            searchInput.dispatchEvent(new Event("input"));
            searchInput.blur();
        }
    });

    document.querySelector(".home")?.addEventListener("click", () => {
        if (searchInput) {
            searchInput.value = "";
            searchInput.dispatchEvent(new Event("input"));
        }
        document.querySelector(".right")?.scrollTo({ top: 0, behavior: "smooth" });
    });

}); 

function initSliders() {
    document.querySelectorAll(".slider").forEach(slider => {
        const sliderCard = slider.querySelector(".sliderCard");
        if (!sliderCard) return;

        const wrapper = document.createElement("div");
        wrapper.className = "sliderWrapper";
        sliderCard.parentNode.insertBefore(wrapper, sliderCard);
        wrapper.appendChild(sliderCard);

        const prevBtn = buildNavBtn("prev");
        const nextBtn = buildNavBtn("next");
        wrapper.appendChild(prevBtn);
        wrapper.appendChild(nextBtn);

        const SCROLL_PX = 600;

        prevBtn.addEventListener("click", e => {
            e.stopPropagation();
            sliderCard.scrollBy({ left: -SCROLL_PX, behavior: "smooth" });
        });

        nextBtn.addEventListener("click", e => {
            e.stopPropagation();
            sliderCard.scrollBy({ left: SCROLL_PX, behavior: "smooth" });
        });

        function syncBtns() {
            const atStart = sliderCard.scrollLeft <= 4;
            const atEnd   = sliderCard.scrollLeft >= sliderCard.scrollWidth - sliderCard.clientWidth - 4;
            prevBtn.classList.toggle("is-hidden", atStart);
            nextBtn.classList.toggle("is-hidden", atEnd);
        }

        sliderCard.addEventListener("scroll", syncBtns, { passive: true });
        window.addEventListener("resize", debounce(syncBtns, 120));
        requestAnimationFrame(syncBtns);

        slider.addEventListener("mouseenter", () => wrapper.classList.add("is-hovered"));
        slider.addEventListener("mouseleave", () => wrapper.classList.remove("is-hovered"));
    });
}

function buildNavBtn(dir) {
    const btn = document.createElement("button");
    btn.type      = "button";
    btn.className = `sliderNavBtn sliderNavBtn--${dir}`;
    btn.setAttribute("aria-label", dir === "prev" ? "Scroll left" : "Scroll right");

    const path = dir === "prev" ? "M15 18L9 12L15 6" : "M9 18L15 12L9 6";

    btn.innerHTML = `
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none"
             xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="${path}" stroke="white" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    return btn;
}

function debounce(fn, delay) {
    let t;
    return function (...args) {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(this, args), delay);
    };
}
