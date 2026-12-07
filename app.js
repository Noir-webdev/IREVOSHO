const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let currentRole = "Student";
let currentName = "Jordan Doe";
const toast = (message) => { const t=$("#toast"); t.textContent=message; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600); };
function setTheme(theme){document.body.dataset.theme=theme;localStorage.setItem("irevosho-theme",theme);const icon=theme==="dark"?"bi-sun":"bi-moon-stars";["#topTheme i","#loginTheme i"].forEach(s=>{if($(s))$(s).className=`bi ${icon}`});$$(".theme-choice").forEach(b=>b.classList.toggle("active",b.dataset.setTheme===theme));}
setTheme(localStorage.getItem("irevosho-theme")||"light");
function showApp(role,name){currentRole=role;currentName=name|| (role==="Lecturer"?"Dr. Jordan Doe":"Jordan Doe");$("#loginView").classList.add("hidden");$("#appView").classList.remove("hidden");$("#userName").textContent=currentName;$("#userRole").textContent=role;$("#welcomeName").textContent=currentName.split(" ")[0];$("#userInitials").textContent=currentName.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();$$(".lecturer-only").forEach(el=>el.style.display=role==="Lecturer"?"":"none");if(role==="Lecturer"){$(".welcome-row .muted").textContent="Here's what's happening in your teaching space.";$("#welcomeName").textContent=currentName.split(" ")[0];}goTo("overview");}
function goTo(page){$$(".page").forEach(p=>p.classList.remove("active"));const target=$("#page-"+page);if(target)target.classList.add("active");$$(".nav-link[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#pageCrumb").textContent=page==="manage"?"Class studio":page.replace(/^\w/,c=>c.toUpperCase()).replace(/([A-Z])/g," $1").trim();$("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});}
$("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();

    const email = $("#email").value.trim();
    const password = $("#password").value;

    try {
        const response = await fetch("login.php", {
            method: "POST",
            body: new URLSearchParams({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            toast(result.message || "Login failed.");
            return;
        }

        const role = result.user.role.charAt(0).toUpperCase() +
             result.user.role.slice(1);

showApp(role, result.user.name);
        toast("Welcome back, " + result.user.name + "!");

    } catch (error) {
        toast("Unable to connect to the server. Please try again.");
        console.error(error);
    }
});
// SWITCH BETWEEN LOGIN AND REGISTRATION

const loginView = document.querySelector(".login-form-wrap");
const registerView = document.getElementById("registerView");

const createAccountLink = document.createElement("p");
createAccountLink.className = "login-legal";
createAccountLink.innerHTML = `Don't have an account? <a href="#" id="showRegister">Create account</a>`;

loginView.appendChild(createAccountLink);

document.getElementById("showRegister").addEventListener("click", e => {
    e.preventDefault();
    loginView.classList.add("hidden");
    registerView.classList.remove("hidden");
});

document.getElementById("showLogin").addEventListener("click", e => {
    e.preventDefault();
    registerView.classList.add("hidden");
    loginView.classList.remove("hidden");
});
// CONNECT REGISTRATION TO DATABASE

document.getElementById("registerForm").addEventListener("submit", async e => {
    e.preventDefault();

    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        toast("Your passwords do not match.");
        return;
    }

    const formData = new URLSearchParams({
        first_name: document.getElementById("firstName").value.trim(),
        last_name: document.getElementById("lastName").value.trim(),
        other_names: document.getElementById("otherNames").value.trim(),
        email: document.getElementById("regEmail").value.trim(),
        role: document.getElementById("regRole").value,
        password: password,
        confirm_password: confirmPassword
    });

    try {
        const response = await fetch("register.php", {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            toast(result.message || "Registration failed.");
            return;
        }

        toast("Account created successfully!");

        document.getElementById("email").value =
            document.getElementById("regEmail").value.trim();

        document.getElementById("registerForm").reset();

        registerView.classList.add("hidden");
        loginView.classList.remove("hidden");

    } catch (error) {
        toast("Unable to connect to the server. Please try again.");
        console.error(error);
    }
});
$("#logoutBtn").addEventListener("click", async () => {
    try {
        const response = await fetch("logout.php", {
            method: "POST"
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            toast("Unable to log out. Please try again.");
            return;
        }

        $("#appView").classList.add("hidden");
        $("#loginView").classList.remove("hidden");

        $("#loginForm").reset();

        currentRole = "";
        currentName = "";

        toast("You have been logged out.");

    } catch (error) {
        toast("Unable to connect to the server.");
        console.error(error);
    }
});// SETTINGS: LIGHT AND DARK THEME

document.querySelectorAll("[data-set-theme]").forEach(button => {
    button.addEventListener("click", () => {
        const theme = button.dataset.setTheme;

        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("irevosho-theme", theme);

        document.querySelectorAll("[data-set-theme]").forEach(choice => {
            choice.classList.toggle("active", choice === button);
        });

        toast(theme === "dark" ? "Dark mode enabled." : "Light mode enabled.");
    });
});

// RESTORE SAVED THEME

const savedTheme = localStorage.getItem("irevosho-theme") || "light";

document.documentElement.setAttribute("data-theme", savedTheme);

document.querySelectorAll("[data-set-theme]").forEach(button => {
    button.classList.toggle("active", button.dataset.setTheme === savedTheme);
});
// SIDEBAR NAVIGATION

document.querySelectorAll(".nav-link[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;
        goTo(page);
    });
});

// HELP CENTRE LINK

document.getElementById("helpLink")?.addEventListener("click", event => {
    event.preventDefault();
    goTo("help");
});
// LOAD REAL ACCOUNT DETAILS

async function loadAccountDetails() {
    try {
        const response = await fetch("account.php");
        const result = await response.json();

        if (!response.ok || !result.success) {
            document.getElementById("settingsUserName").textContent = "Unavailable";
            document.getElementById("settingsUserEmail").textContent = result.message || "Could not load account.";
            return;
        }

        const user = result.user;

        document.getElementById("settingsUserName").textContent =
            user.first_name + " " + user.last_name;

        document.getElementById("settingsUserEmail").textContent =
            user.email;

        document.getElementById("settingsUserRole").textContent =
            user.role.charAt(0).toUpperCase() + user.role.slice(1);

    } catch (error) {
        console.error(error);
        toast("Unable to load account details.");
    }
}

// LOAD DETAILS WHEN SETTINGS IS OPENED
// LOAD ACCOUNT DETAILS WHEN SETTINGS OPENS
const originalGoTo = goTo;

goTo = function(page) {
    originalGoTo(page);
    if (page === "settings") {
    loadAccountDetails();
    loadLearningPreference();
}
};
// LOAD AND SAVE AI LEARNING PREFERENCE
async function loadLearningPreference() {
    const select = document.getElementById("aiLearningPreference");

    try {
        const response = await fetch("account.php");
        const result = await response.json();

        if (response.ok && result.success) {
            select.value = result.user.ai_learning_preference || "text_video";
        }
    } catch (error) {
        console.error("Preference loading error:", error);
    }
}

document.getElementById("aiLearningPreference")
    ?.addEventListener("change", async function () {
        const preference = this.value;

        try {
            const response = await fetch("save_preference.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({ preference })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                toast("AI learning preference saved.");
            } else {
                toast(result.message || "Could not save preference.");
            }
        } catch (error) {
            console.error(error);
            toast("Unable to save preference.");
        }
    });
 /* =================================
   HELP CENTRE INTERACTIONS
================================= */

// SEARCH HELP ARTICLES
document.addEventListener("input", function(event) {
    if (event.target.id !== "helpSearch") return;
    console.log("Help search is responding!");console.log("Help search is responding!");

    const query = event.target.value.toLowerCase().trim();
    const categorySection = document.querySelector(".help-categories")?.closest(".help-section");

if (categorySection) {
    categorySection.style.display = query ? "none" : "";
}

    const faqs = document.querySelectorAll(".help-faq");
    const categories = document.querySelectorAll(".help-category");
    const noResults = document.getElementById("helpNoResults");

    categories.forEach(button => {
        button.classList.remove("active");
    });

    let visibleCount = 0;

    faqs.forEach(faq => {
        const matches = faq.textContent.toLowerCase().includes(query);

        faq.style.display = matches ? "" : "none";

        if (matches) visibleCount++;
    });

    if (noResults) {
        noResults.classList.toggle("hidden", visibleCount > 0);
    }
    console.log("Search:", query);
console.log("FAQs found:", faqs.length);
console.log("Matching FAQs:", visibleCount);
});

// CATEGORY FILTERING
document.addEventListener("click", function(event) {
    const button = event.target.closest(".help-category");

    if (!button) return;

    const category = button.dataset.helpCategory;
    const wasActive = button.classList.contains("active");

    document.querySelectorAll(".help-category").forEach(item => {
        item.classList.remove("active");
    });

    const search = document.getElementById("helpSearch");
    if (search) search.value = "";

    let visibleCount = 0;

    document.querySelectorAll(".help-faq").forEach(faq => {
        const matches = wasActive || faq.dataset.category === category;

        faq.style.display = matches ? "" : "none";

        if (matches) visibleCount++;
    });

    if (!wasActive) button.classList.add("active");

    const noResults = document.getElementById("helpNoResults");

    if (noResults) {
        noResults.classList.toggle("hidden", visibleCount > 0);
    }
});