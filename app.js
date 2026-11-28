
import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} from './auth.js';

const STORAGE_KEY = "opendocs";
const TRASH_KEY = "opendocs-trash";
const SETTINGS_KEY = "opendocs-settings";

function loadData(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

let documents = loadData(STORAGE_KEY);
let trash = loadData(TRASH_KEY);
const savedSettings = loadData(SETTINGS_KEY);

let settings = {
    theme: "dark",
    language: "en",
    ...(savedSettings && !Array.isArray(savedSettings) ? savedSettings : {})
};

let currentDocumentId = null;
let saveTimer = null;
let selectedTrashIds = new Set();

const $ = id => document.getElementById(id);

function makeId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(date) {
    return new Date(date).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function setSaveStatus(message) {
    $("saveStatus").textContent = message;
}

function saveSettings() {
    saveData(SETTINGS_KEY, settings);
}

function saveDocuments() {
    saveData(STORAGE_KEY, documents);
    saveData(TRASH_KEY, trash);
}

/* =====================================
   WELCOME ANIMATION
===================================== */

function addWelcomeStyles() {
    if (document.getElementById("welcome-animation-styles")) return;

    const style = document.createElement("style");
    style.id = "welcome-animation-styles";

    style.textContent = `
        .welcome-screen {
            position: fixed;
            inset: 0;
            z-index: 10001;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            background: var(--background, #101114);
            color: var(--text, #f3f4f6);
            opacity: 1;
            transition: opacity 0.8s ease;
        }

        .welcome-screen.fade-out {
            opacity: 0;
            pointer-events: none;
        }

        .welcome-screen h1 {
            font-size: clamp(28px, 5vw, 42px);
            font-weight: 800;
            text-align: center;
            letter-spacing: -1px;
            animation: welcomeTextIn 0.7s ease both;
        }

        .welcome-screen p {
            color: var(--muted, #9699a3);
            margin-top: 13px;
            font-size: 14px;
            animation: welcomeTextIn 0.7s ease 0.15s both;
        }

        .welcome-screen .welcome-username {
            color: var(--accent, #7c83ff);
        }

        .workspace-welcome-enter {
            animation: workspaceFadeIn 0.9s ease both;
        }

        @keyframes welcomeTextIn {
            from {
                opacity: 0;
                transform: translateY(18px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @keyframes workspaceFadeIn {
            from {
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .welcome-screen,
            .welcome-screen h1,
            .welcome-screen p,
            .workspace-welcome-enter {
                animation: none !important;
                transition: none !important;
            }
        }
    `;

    document.head.appendChild(style);
}

function showWorkspace(loggedIn) {
    const authScreen = $("auth-screen");
    const topbar = document.querySelector(".topbar");
    const appLayout = document.querySelector(".app-layout");

    if (authScreen) {
        authScreen.style.display = loggedIn ? "none" : "flex";
    }

    if (topbar) {
        topbar.style.display = loggedIn ? "" : "none";
    }

    if (appLayout) {
        appLayout.style.display = loggedIn ? "" : "none";
    }
}

function showWelcome(user) {
    addWelcomeStyles();

    const username =
        user?.user_metadata?.username ||
        user?.user_metadata?.display_name ||
        user?.email?.split("@")[0] ||
        "there";

    showWorkspace(true);

    const topbar = document.querySelector(".topbar");
    const appLayout = document.querySelector(".app-layout");

    const welcome = document.createElement("div");
    welcome.className = "welcome-screen";

    const heading = document.createElement("h1");
    heading.append("Welcome, ");

    const usernameSpan = document.createElement("span");
    usernameSpan.className = "welcome-username";
    usernameSpan.textContent = username;

    heading.appendChild(usernameSpan);

    const subtitle = document.createElement("p");
    subtitle.textContent = "Getting your workspace ready...";

    welcome.append(heading, subtitle);
    document.body.appendChild(welcome);

    if (topbar) {
        topbar.style.opacity = "0";
    }

    if (appLayout) {
        appLayout.style.opacity = "0";
    }

    // Start fading in the workspace.
    setTimeout(() => {
        if (topbar) {
            topbar.style.transition = "opacity 0.9s ease";
            topbar.style.opacity = "1";
        }

        if (appLayout) {
            appLayout.classList.add("workspace-welcome-enter");
            appLayout.style.opacity = "1";
        }
    }, 1100);

    // Fade out and remove the welcome screen.
    setTimeout(() => {
        welcome.classList.add("fade-out");
    }, 1500);

    setTimeout(() => {
        welcome.remove();

        if (appLayout) {
            appLayout.classList.remove("workspace-welcome-enter");
            appLayout.style.opacity = "";
        }

        if (topbar) {
            topbar.style.opacity = "";
            topbar.style.transition = "";
        }
    }, 2350);
}

/* =====================================
   DOCUMENT CREATION
===================================== */

function createDocument(template = "blank") {
    let title = "Untitled document";
    let content = "";

    if (template === "meeting") {
        title = "Meeting notes";
        content = `
            <h1>Meeting notes</h1>
            <p><strong>Date:</strong> </p>
            <p><strong>Attendees:</strong> </p>
            <h2>Agenda</h2>
            <ul><li></li></ul>
            <h2>Discussion</h2>
            <p></p>
            <h2>Action items</h2>
            <ul><li></li></ul>
        `;
    }

    if (template === "project") {
        title = "Project plan";
        content = `
            <h1>Project plan</h1>
            <h2>Overview</h2>
            <p>Describe your project here.</p>
            <h2>Goals</h2>
            <ul><li></li></ul>
            <h2>Timeline</h2>
            <p></p>
            <h2>Tasks</h2>
            <ul><li></li></ul>
        `;
    }

    const doc = {
        id: makeId(),
        title,
        content,
        created: Date.now(),
        modified: Date.now(),
        starred: false
    };

    documents.unshift(doc);
    saveDocuments();
    openDocument(doc.id);
}

function openDocument(id) {
    const doc = documents.find(item => item.id === id);
    if (!doc) return;

    currentDocumentId = id;

    $("dashboard").classList.add("hidden");
    $("editorScreen").classList.remove("hidden");

    $("documentTitle").value = doc.title;
    $("editorContent").innerHTML = doc.content || "";
    $("editorStarButton").textContent = doc.starred ? "★" : "☆";

    $("fontFamily").value = "Arial";
    $("fontSize").value = "3";

    setSaveStatus("Saved");
}

function closeEditor() {
    saveCurrentDocument();
    currentDocumentId = null;

    $("editorScreen").classList.add("hidden");
    $("dashboard").classList.remove("hidden");

    renderDocuments();
}

function saveCurrentDocument() {
    if (!currentDocumentId) return;

    const doc = documents.find(item => item.id === currentDocumentId);
    if (!doc) return;

    doc.title = $("documentTitle").value.trim() || "Untitled document";
    doc.content = $("editorContent").innerHTML;
    doc.modified = Date.now();

    saveDocuments();
    setSaveStatus("Saved");
}

function scheduleSave() {
    setSaveStatus("Saving...");
    clearTimeout(saveTimer);

    saveTimer = setTimeout(() => {
        saveCurrentDocument();
    }, 500);
}

function updateEditorStar() {
    const doc = documents.find(item => item.id === currentDocumentId);
    if (!doc) return;

    doc.starred = !doc.starred;
    $("editorStarButton").textContent = doc.starred ? "★" : "☆";

    saveDocuments();
    renderDocuments();
}

function getVisibleDocuments() {
    const page = document.querySelector(".nav-link.active")?.dataset.page || "home";

    if (page === "trash") return trash;
    if (page === "starred") return documents.filter(doc => doc.starred);

    return documents;
}

/* =====================================
   TRASH BULK SELECTION
===================================== */

function renderTrashControls() {
    let controls = $("trashBulkActions");

    if (!controls) {
        controls = document.createElement("div");
        controls.id = "trashBulkActions";
        controls.className = "trash-bulk-actions";

        $("documentGrid").parentNode.insertBefore(
            controls,
            $("documentGrid")
        );
    }

    const page = document.querySelector(".nav-link.active")?.dataset.page;

    if (page !== "trash" || trash.length === 0) {
        controls.style.display = "none";
        return;
    }

    controls.style.display = "flex";

    const allSelected = trash.length > 0 &&
        trash.every(doc => selectedTrashIds.has(doc.id));

    controls.innerHTML = `
        <button class="trash-select-all" type="button">
            ${allSelected ? "Deselect All" : "Select All"}
        </button>

        <button class="trash-delete-selected" type="button"
            ${selectedTrashIds.size === 0 ? "disabled" : ""}>
            Delete Selected
        </button>

        <span class="trash-selection-count">
            ${selectedTrashIds.size} of ${trash.length} selected
        </span>
    `;

    controls.querySelector(".trash-select-all").addEventListener("click", () => {
        if (allSelected) {
            selectedTrashIds.clear();
        } else {
            trash.forEach(doc => selectedTrashIds.add(doc.id));
        }

        renderDocuments();
    });

    controls.querySelector(".trash-delete-selected").addEventListener("click", deleteSelectedTrash);
}

function deleteSelectedTrash() {
    if (selectedTrashIds.size === 0) return;

    const count = selectedTrashIds.size;

    const confirmed = confirm(
        `Are you sure you want to permanently delete ${count} selected document(s)? This cannot be undone.`
    );

    if (!confirmed) return;

    trash = trash.filter(doc => !selectedTrashIds.has(doc.id));

    selectedTrashIds.clear();

    saveDocuments();
    renderDocuments();
}

/* =====================================
   DOCUMENT RENDERING
===================================== */

function renderDocuments() {
    const grid = $("documentGrid");
    const empty = $("emptyState");
    const page = document.querySelector(".nav-link.active")?.dataset.page || "home";

    let list = [...getVisibleDocuments()];

    const search = $("searchInput").value.toLowerCase();

    if (search) {
        list = list.filter(doc =>
            String(doc.title || "").toLowerCase().includes(search) ||
            String(doc.content || "").replace(/<[^>]*>/g, " ").toLowerCase().includes(search)
        );
    }

    const sort = $("sortSelect").value;

    if (sort === "title") {
        list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "created") {
        list.sort((a, b) => b.created - a.created);
    } else {
        list.sort((a, b) => b.modified - a.modified);
    }

    if (page === "trash") {
        selectedTrashIds = new Set(
            [...selectedTrashIds].filter(id =>
                trash.some(doc => doc.id === id)
            )
        );
    }

    renderTrashControls();

    grid.innerHTML = "";

    list.forEach(doc => {
        const card = document.createElement("article");
        card.className = "document-card";

        const preview = document.createElement("div");
        preview.className = "document-preview";
        preview.textContent = String(doc.content || "")
            .replace(/<[^>]*>/g, " ")
            .slice(0, 250);

        const main = document.createElement("div");
        main.className = "document-card-main";

        const title = document.createElement("h3");
        title.textContent = doc.title || "Untitled document";

        const date = document.createElement("p");
        date.textContent = "Modified " + formatDate(doc.modified);

        main.append(preview, title, date);

        if (page !== "trash") {
            main.addEventListener("click", () => openDocument(doc.id));
        }

        const actions = document.createElement("div");
        actions.className = "document-card-actions";

        if (page === "trash") {
            actions.innerHTML = `
                <label class="trash-select-label">
                    <input
                        type="checkbox"
                        class="trash-document-checkbox"
                        ${selectedTrashIds.has(doc.id) ? "checked" : ""}
                    >
                    Select
                </label>

                <button data-action="restore" type="button">Restore</button>
                <button data-action="delete" type="button">Delete forever</button>
            `;

            const checkbox = actions.querySelector(".trash-document-checkbox");

            checkbox.addEventListener("change", () => {
                if (checkbox.checked) {
                    selectedTrashIds.add(doc.id);
                } else {
                    selectedTrashIds.delete(doc.id);
                }

                renderDocuments();
            });

            actions.querySelector('[data-action="restore"]').addEventListener("click", () => {
                restoreDocument(doc.id);
            });

            actions.querySelector('[data-action="delete"]').addEventListener("click", () => {
                permanentlyDelete(doc.id);
            });

        } else {
            actions.innerHTML = `
                <button data-action="star" type="button">
                    ${doc.starred ? "★ Starred" : "☆ Star"}
                </button>

                <button data-action="trash" type="button">
                    Move to trash
                </button>
            `;

            actions.querySelector('[data-action="star"]').addEventListener("click", () => {
                toggleStar(doc.id);
            });

            actions.querySelector('[data-action="trash"]').addEventListener("click", () => {
                moveToTrash(doc.id);
            });
        }

        card.append(main, actions);
        grid.appendChild(card);
    });

    empty.classList.toggle("visible", list.length === 0);
    grid.style.display = list.length === 0 ? "none" : "grid";

    $("templatesSection").style.display = page === "home" ? "block" : "none";

    const titles = {
        home: ["Welcome to OpenDocs", "Create, organise and manage your documents.", "Recent documents"],
        documents: ["My documents", "All your documents in one place.", "All documents"],
        starred: ["Starred documents", "Your favourite documents.", "Starred"],
        trash: ["Trash", "Restore or permanently delete documents.", "Deleted documents"]
    };

    const current = titles[page] || titles.home;

    $("pageTitle").textContent = current[0];
    $("pageSubtitle").textContent = current[1];
    $("documentsHeading").textContent = current[2];

    $("documentsDescription").textContent =
        page === "trash"
            ? "Documents in your trash."
            : "Your latest work will appear here.";

    if (page === "trash" && list.length === 0 && trash.length > 0) {
        $("emptyState").querySelector("h3").textContent = "No matching documents";
        $("emptyState").querySelector("p").textContent = "Try changing your search.";
    } else if (page === "trash" && trash.length === 0) {
        $("emptyState").querySelector("h3").textContent = "Trash is empty";
        $("emptyState").querySelector("p").textContent = "Documents you delete will appear here.";
    } else {
        $("emptyState").querySelector("h3").textContent = "No documents yet";
        $("emptyState").querySelector("p").textContent = "Create your first document to get started.";
    }
}

/* =====================================
   DOCUMENT ACTIONS
===================================== */

function toggleStar(id) {
    const doc = documents.find(item => item.id === id);
    if (!doc) return;

    doc.starred = !doc.starred;

    saveDocuments();
    renderDocuments();
}

function moveToTrash(id) {
    const index = documents.findIndex(item => item.id === id);
    if (index === -1) return;

    const [doc] = documents.splice(index, 1);

    doc.deleted = Date.now();
    trash.unshift(doc);

    saveDocuments();

    if (currentDocumentId === id) {
        currentDocumentId = null;
        $("editorScreen").classList.add("hidden");
        $("dashboard").classList.remove("hidden");
    }

    renderDocuments();
}

function restoreDocument(id) {
    const index = trash.findIndex(item => item.id === id);
    if (index === -1) return;

    const [doc] = trash.splice(index, 1);

    selectedTrashIds.delete(id);

    delete doc.deleted;

    documents.unshift(doc);

    saveDocuments();
    renderDocuments();
}

function permanentlyDelete(id) {
    if (!confirm("Permanently delete this document? This cannot be undone.")) return;

    trash = trash.filter(doc => doc.id !== id);
    selectedTrashIds.delete(id);

    saveDocuments();
    renderDocuments();
}

/* =====================================
   NAVIGATION
===================================== */

function changePage(page) {
    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    renderDocuments();
}

/* =====================================
   THEME
===================================== */

function setTheme(theme) {
    settings.theme = theme;

    document.body.classList.toggle("light", theme === "light");

    document.querySelectorAll(".theme-option").forEach(button => {
        button.classList.toggle("active", button.dataset.theme === theme);
    });

    saveSettings();
}

/* =====================================
   LANGUAGE
===================================== */

function setLanguage(language) {
    settings.language = language;
    saveSettings();
    applyTranslations();
}

const translations = {
    en: {
        new: "＋ New document",
        home: "Home",
        documents: "My documents",
        starred: "Starred",
        trash: "Trash",
        templates: "Start a new document",
        blank: "Blank document",
        meeting: "Meeting notes",
        project: "Project plan"
    },
    es: {
        new: "＋ Nuevo documento",
        home: "Inicio",
        documents: "Mis documentos",
        starred: "Favoritos",
        trash: "Papelera",
        templates: "Crear un documento",
        blank: "Documento en blanco",
        meeting: "Notas de reunión",
        project: "Plan del proyecto"
    },
    fr: {
        new: "＋ Nouveau document",
        home: "Accueil",
        documents: "Mes documents",
        starred: "Favoris",
        trash: "Corbeille",
        templates: "Créer un document",
        blank: "Document vierge",
        meeting: "Notes de réunion",
        project: "Plan de projet"
    },
    de: {
        new: "＋ Neues Dokument",
        home: "Startseite",
        documents: "Meine Dokumente",
        starred: "Favoriten",
        trash: "Papierkorb",
        templates: "Neues Dokument erstellen",
        blank: "Leeres Dokument",
        meeting: "Besprechungsnotizen",
        project: "Projektplan"
    },
    pt: {
        new: "＋ Novo documento",
        home: "Início",
        documents: "Meus documentos",
        starred: "Favoritos",
        trash: "Lixeira",
        templates: "Criar um documento",
        blank: "Documento em branco",
        meeting: "Notas de reunião",
        project: "Plano do projeto"
    }
};

function applyTranslations() {
    const words = translations[settings.language] || translations.en;

    $("newDocumentButton").textContent = words.new;
    $("mainNewButton").textContent = words.new;

    document.querySelectorAll(".nav-link").forEach(link => {
        const label = link.querySelector("span");

        if (label) {
            label.textContent = words[link.dataset.page] || label.textContent;
        }
    });

    $("templatesSection").querySelector("h2").textContent = words.templates;

    document.querySelector('[data-template="blank"] strong').textContent = words.blank;
    document.querySelector('[data-template="meeting"] strong').textContent = words.meeting;
    document.querySelector('[data-template="project"] strong').textContent = words.project;
}

/* =====================================
   BACKUP AND RESTORE
===================================== */

function exportBackup() {
    saveCurrentDocument();

    const backup = {
        version: 1,
        documents,
        trash,
        settings
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "opendocs-backup.json";
    link.click();

    URL.revokeObjectURL(url);
}

function importBackup(file) {
    const reader = new FileReader();

    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);

            if (!Array.isArray(backup.documents) || !Array.isArray(backup.trash)) {
                throw new Error("Invalid backup");
            }

            documents = backup.documents;
            trash = backup.trash;

            selectedTrashIds.clear();

            if (backup.settings && typeof backup.settings === "object") {
                settings = { ...settings, ...backup.settings };
            }

            saveDocuments();
            saveSettings();

            setTheme(settings.theme);

            $("languageSelect").value = settings.language;

            renderDocuments();
            applyTranslations();

            alert("Your backup has been restored.");

        } catch {
            alert("This backup file is invalid.");
        }
    };

    reader.readAsText(file);
}

/* =====================================
   SETTINGS
===================================== */

function openSettings() {
    $("settingsOverlay").classList.remove("hidden");
    $("languageSelect").value = settings.language;
}

function closeSettings() {
    $("settingsOverlay").classList.add("hidden");
}

/* =====================================
   EDITOR FORMATTING
===================================== */

function applyFont(font) {
    $("editorContent").focus();

    document.execCommand("styleWithCSS", false, true);
    document.execCommand("fontName", false, font);

    scheduleSave();
}

function applyFontSize(size) {
    $("editorContent").focus();

    document.execCommand("fontSize", false, size);

    scheduleSave();
}

/* =====================================
   AUTHENTICATION
===================================== */

function showAuthTab(tab) {
    $("login-form").style.display = tab === "login" ? "block" : "none";
    $("register-form").style.display = tab === "register" ? "block" : "none";

    $("login-tab").classList.toggle("active", tab === "login");
    $("register-tab").classList.toggle("active", tab === "register");

    $("auth-message").textContent = "";
}

/* =====================================
   INITIALISE APPLICATION
===================================== */

document.addEventListener("DOMContentLoaded", async () => {

    // Initial theme and settings
    setTheme(settings.theme);
    $("languageSelect").value = settings.language;

    // Navigation
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            changePage(link.dataset.page);
        });
    });

    // Create documents
    $("newDocumentButton").addEventListener("click", () => createDocument());
    $("mainNewButton").addEventListener("click", () => createDocument());
    $("emptyNewButton").addEventListener("click", () => createDocument());

    document.querySelectorAll(".template-card").forEach(card => {
        card.addEventListener("click", () => {
            createDocument(card.dataset.template);
        });
    });

    // Search and sorting
    $("searchInput").addEventListener("input", renderDocuments);
    $("sortSelect").addEventListener("change", renderDocuments);

    // Editor
    $("backButton").addEventListener("click", closeEditor);
    $("documentTitle").addEventListener("input", scheduleSave);
    $("editorContent").addEventListener("input", scheduleSave);
    $("editorStarButton").addEventListener("click", updateEditorStar);

    document.querySelectorAll("[data-command]").forEach(button => {
        button.addEventListener("click", () => {
            $("editorContent").focus();

            document.execCommand(
                button.dataset.command,
                false,
                button.dataset.value || null
            );

            scheduleSave();
        });
    });

    $("fontFamily").addEventListener("change", event => {
        applyFont(event.target.value);
    });

    $("fontSize").addEventListener("change", event => {
        applyFontSize(event.target.value);
    });

    // Settings
    $("settingsButton").addEventListener("click", openSettings);
    $("closeSettings").addEventListener("click", closeSettings);

    $("settingsOverlay").addEventListener("click", event => {
        if (event.target === $("settingsOverlay")) {
            closeSettings();
        }
    });

    document.querySelectorAll(".theme-option").forEach(button => {
        button.addEventListener("click", () => {
            setTheme(button.dataset.theme);
        });
    });

    $("languageSelect").addEventListener("change", event => {
        setLanguage(event.target.value);
    });

    // Backup
    $("exportButton").addEventListener("click", exportBackup);

    $("importButton").addEventListener("click", () => {
        $("backupFile").click();
    });

    $("backupFile").addEventListener("change", event => {
        const file = event.target.files[0];

        if (file) {
            importBackup(file);
        }

        event.target.value = "";
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            $("searchInput").focus();
        }

        if (event.key === "Escape") {
            closeSettings();
        }
    });

    // Authentication elements
    const authScreen = $("auth-screen");
    const loginForm = $("login-form");
    const registerForm = $("register-form");
    const authMessage = $("auth-message");

    $("login-tab").addEventListener("click", () => showAuthTab("login"));
    $("register-tab").addEventListener("click", () => showAuthTab("register"));

    // Registration
    registerForm.addEventListener("submit", async event => {
        event.preventDefault();
        authMessage.textContent = "Creating your account...";

        try {
            const username = $("register-username").value.trim();
            const email = $("register-email").value.trim();
            const password = $("register-password").value;

            const result = await registerUser(email, password, username);

            if (!result.session) {
                authMessage.textContent =
                    "Account created! Check your email to confirm your account.";
                return;
            }

            showWelcome(result.user);

        } catch (error) {
            authMessage.textContent = error.message;
        }
    });

    // Login
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();
        authMessage.textContent = "Signing in...";

        try {
            const result = await loginUser(
                $("login-email").value.trim(),
                $("login-password").value
            );

            authMessage.textContent = "";

            showWelcome(result.user);

        } catch (error) {
            authMessage.textContent = error.message;
        }
    });

    // Logout
    $("logoutButton").addEventListener("click", async () => {
        try {
            await logoutUser();

            closeSettings();

            const welcome = document.querySelector(".welcome-screen");
            if (welcome) welcome.remove();

            showWorkspace(false);
            showAuthTab("login");

            loginForm.reset();
            registerForm.reset();

        } catch (error) {
            alert("Logout failed: " + error.message);
        }
    });

    // Check existing login session
    try {
        const user = await getCurrentUser();

        showWorkspace(!!user);

    } catch (error) {
        console.error("Authentication check failed:", error);
        showWorkspace(false);
    }

    // Load dashboard
    applyTranslations();
    changePage("home");
});
