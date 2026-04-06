$(document).ready(function () {
    const $content = $("#content");
    const $overlay = $("#mobile-menu-overlay");
    const githubUsername = 'nengayuwulandari64-prog'; 

    // ==========================================
    // --- 1. CORE SPA NAVIGATION ENGINE ---
    // ==========================================
    
    function loadPage(pageUrl) {
        // A. Animasi Fade Out (Efek Transisi Halus)
        $content.css({
            'opacity': '0',
            'transform': 'translateY(10px)'
        });
        
        setTimeout(function() {
            // B. Muat konten via AJAX
            $content.load(pageUrl, function (response, status, xhr) {
                if (status == "error") {
                    $content.html(`
                        <div class='text-center py-20 italic text-[#d4a3a3]/50 uppercase text-[10px] tracking-[0.4em]'>
                            Halaman sedang disiapkan...
                        </div>
                    `);
                }
                
                // C. Animasi Fade In (Muncul kembali)
                setTimeout(() => {
                    $content.css({
                        'opacity': '1',
                        'transform': 'translateY(0)'
                    });
                    $content.addClass("fade-in");
                }, 50);
                
                // D. Scroll ke atas otomatis
                window.scrollTo({ top: 0, behavior: 'smooth' });
  
                // E. LOGIKA KHUSUS HALAMAN
                if (pageUrl.includes("github.html")) {
                    window.fetchGithub(githubUsername);
                }
                
                if (pageUrl.includes("contact.html")) {
                    checkContactLocalStorage();
                }
            });
        }, 400); 
    }

    // --- Inisialisasi Awal ---
    $(`[data-page="home.html"]`).addClass("nav-active active");
    loadPage("home.html");

    // ==========================================
    // --- 2. NAVIGASI & BURGER MENU ---
    // ==========================================

    // --- LOGIKA BURGER MENU ---
$(document).on("click", "#burger-btn, #close-menu", function() {
    $overlay.toggleClass("active");
    $("body").toggleClass("overflow-hidden");
});

// --- LOGIKA NAVIGASI (DESKTOP & MOBILE) ---
$(document).on("click", ".nav-item, .mobile-nav-item", function (e) {
    // Mencegah aksi default jika elemen adalah tag <a>
    e.preventDefault();

    const $this = $(this);
    const pageToLoad = $this.data("page");

    // PERBAIKAN: Hapus atau komentari baris 'return' di bawah ini 
    // agar halaman tetap bisa diklik/dimuat ulang meski sedang aktif.
    // if ($this.hasClass("nav-active") || $this.hasClass("active")) return;

    // 1. Reset semua status aktif (Desktop & Mobile)
    $(".nav-item").removeClass("nav-active");
    $(".mobile-nav-item").removeClass("active");
    
    // 2. Aktifkan item yang dipilih (Sinkronisasi Desktop & Mobile)
    $(`[data-page="${pageToLoad}"]`).each(function() {
        const $el = $(this);
        if ($el.hasClass("nav-item")) {
            $el.addClass("nav-active");
        } 
        if ($el.hasClass("mobile-nav-item")) {
            $el.addClass("active");
        }
    });
    
    // 3. Tutup menu mobile jika sedang terbuka
    if ($overlay.hasClass("active")) {
        $overlay.removeClass("active");
        $("body").removeClass("overflow-hidden");
    }

    // 4. Jalankan fungsi muat halaman
    if (pageToLoad) {
        loadPage(pageToLoad);
    }
});
    // ==========================================
    // --- 3. GITHUB API ---
    // ==========================================
    
    window.fetchGithub = (username) => {
        const $projectContainer = $('#github-projects');
        if ($projectContainer.length === 0) return;
  
        $.ajax({
            url: `https://api.github.com/users/${username}/repos?sort=updated&per_page=6`,
            method: "GET",
            timeout: 10000,
            beforeSend: function() {
                $projectContainer.html('<div class="col-span-full text-center py-10 animate-pulse text-[#d4a3a3] text-[10px] uppercase tracking-widest">Menghubungkan ke GitHub...</div>');
            },
            success: function (repos) {
                let cardsHtml = "";
                $projectContainer.empty(); 
  
                if (repos.length === 0) {
                    $projectContainer.html('<p class="col-span-full text-center text-[#d4a3a3]/40 italic py-10 uppercase text-[10px] tracking-widest">Belum ada project publik.</p>');
                    return;
                }
  
                repos.forEach(repo => {
                    const desc = repo.description || "Project kreatif yang dikembangkan dengan dedikasi.";
                    const lang = repo.language || "Web Project";
                    
                    cardsHtml += `
                        <a href="${repo.html_url}" target="_blank" class="group bg-white/50 border border-[#d4a3a3]/10 p-7 rounded-[2.5rem] hover:shadow-2xl hover:bg-white transition-all duration-500 flex flex-col justify-between">
                            <div>
                                <div class="flex justify-between items-center mb-6">
                                    <div class="w-10 h-10 bg-[#fdf8f7] rounded-2xl flex items-center justify-center text-[#d4a3a3]/30 group-hover:text-[#d4a3a3] transition-colors">
                                        <i class="fa-solid fa-code"></i>
                                    </div>
                                    <span class="text-[9px] font-black text-[#d4a3a3] uppercase tracking-widest bg-[#f2e1df]/40 px-3 py-1 rounded-full border border-[#d4a3a3]/10">${lang}</span>
                                </div>
                                <h3 class="text-lg font-bold text-[#5a4444] mb-3 lowercase tracking-tight group-hover:text-[#d4a3a3] transition-colors italic">/${repo.name}</h3>
                                <p class="text-stone-500 text-xs leading-relaxed line-clamp-3 mb-8 font-light">${desc}</p>
                            </div>
                            <div class="flex items-center gap-4 text-[9px] font-bold text-[#b4a1a1] uppercase tracking-[0.2em] border-t border-[#f2e1df] pt-4">
                                <span class="group-hover:text-[#d4a3a3] transition-colors"><i class="fa-regular fa-star mr-1"></i> ${repo.stargazers_count}</span>
                                <span class="group-hover:text-[#d4a3a3] transition-colors"><i class="fa-solid fa-code-fork mr-1"></i> ${repo.forks_count}</span>
                            </div>
                        </a>`;
                });
                $projectContainer.html(cardsHtml);
            },
            error: function () {
                $projectContainer.html('<div class="col-span-full text-center py-10"><p class="text-[#d4a3a3] font-bold uppercase text-[10px] tracking-widest italic">Gagal mengambil data GitHub.</p></div>');
            }
        });
    };

    // ==========================================
    // --- 4. CONTACT FORM LOGIC ---
    // ==========================================
  
    function checkContactLocalStorage() {
        const savedName = localStorage.getItem("Ayu_cv_name");
        const savedEmail = localStorage.getItem("Ayu_cv_email");
        if (savedName) $("#name").val(savedName);
        if (savedEmail) $("#email").val(savedEmail);
    }
  
    // Gunakan Delegation agar tetap jalan meski halaman dimuat dinamis
    $(document).off("submit", "#contactForm").on("submit", "#contactForm", function (e) {
        e.preventDefault();
        
        const $form = $(this);
        const name = $("#name").val().trim();
        const email = $("#email").val().trim();
        const message = $("#message").val().trim();
        let isValid = true;
  
        $(".error-msg").addClass("hidden").text("");
        $("input, textarea").removeClass("border-[#d4a3a3]");
  
        if (name === "") {
            $("#name").addClass("border-[#d4a3a3]").next(".error-msg").removeClass("hidden").text("Nama jangan kosong ya! ✨");
            isValid = false;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            $("#email").addClass("border-[#d4a3a3]").next(".error-msg").removeClass("hidden").text("Format email kurang tepat..");
            isValid = false;
        }
  
        if (isValid) {
            localStorage.setItem("Ayu_cv_name", name);
            localStorage.setItem("Ayu_cv_email", email);
  
            const $btn = $("#btnKirim");
            const originalText = $btn.html();
            $btn.html("Mengirim... 💌").prop("disabled", true).addClass("opacity-60");
  
            // Simulasi pengiriman (Ganti dengan AJAX sesungguhnya jika ada backend)
            setTimeout(function () {
                $("#successMsg").fadeIn().removeClass("hidden");
                $form[0].reset();
                $btn.html(originalText).prop("disabled", false).removeClass("opacity-60");
                checkContactLocalStorage();
            }, 1500);
        }
    });
  
    $(document).on("click", "#btnKirimLagi", function() {
        $("#successMsg").fadeOut().addClass("hidden");
    });
});