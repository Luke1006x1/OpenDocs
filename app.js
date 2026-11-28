
/* =====================================
   OPENDOCS - APP.JS
   ===================================== */

const STORAGE_KEY = "opendocs";
const TRASH_KEY = "opendocs-trash";
const SETTINGS_KEY = "opendocs-settings";

let docs = loadData(STORAGE_KEY);
let trash = loadData(TRASH_KEY);
let settings = {
    theme: "light",
    language: "en",
    ...loadData(SETTINGS_KEY)
};

let currentDocumentId = null;
let currentPage = "home";
let searchTerm = "";

/* =====================================
   HELPERS
   ===================================== */

function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? [];
    } catch {
        return [];
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    localStorage.setItem(TRASH_KEY, JSON.stringify(trash));
}

function saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function makeId() {
    return Date.now() + Math.floor(Math.random() * 10000);
}

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function setSaveStatus(message) {
    const status = document.getElementById("saveStatus");
    if (status) status.textContent = message;
}

/* =====================================
   TRANSLATIONS
   ===================================== */

const translations = {
    en: {
        home: "Home",
        documents: "My documents",
        starred: "Starred",
        trash: "Trash",
        welcome: "Good to see you.",
        subtitle: "Create, organise and manage your documents.",
        create: "Create document",
        templates: "Start with a template",
        templateDescription: "Get started with a ready-made document.",
        recent: "Recent documents",
        recentDescription: "Pick up where you left off.",
        blank: "Blank document",
        blankDescription: "Start from scratch",
        meeting: "Meeting notes",
        meetingDescription: "Keep track of discussions",
        project: "Project plan",
        projectDescription: "Organise your next project",
        noDocuments: "No documents yet",
        emptyDescription: "Create a document to get started.",
        settings: "Settings",
        appearance: "Appearance",
        appearanceDescription: "Choose how OpenDocs looks.",
        language: "Language",
        languageDescription: "Choose your preferred language.",
        backups: "Document backups",
        backupDescription: "Keep a copy of your documents safe.",
        export: "Export documents",
        import: "Import backup",
        saved: "Saved",
        saving: "Saving...",
        back: "Back",
        workspace: "Your workspace",
        workspaceDescription: "Your documents are saved in this browser.",
        search: "Search documents"
    },
    es: {
        home: "Inicio",
        documents: "Mis documentos",
        starred: "Destacados",
        trash: "Papelera",
        welcome: "Qué bueno verte.",
        subtitle: "Crea, organiza y administra tus documentos.",
        create: "Crear documento",
        templates: "Comienza con una plantilla",
        templateDescription: "Empieza con un documento preparado.",
        recent: "Documentos recientes",
        recentDescription: "Continúa donde lo dejaste.",
        blank: "Documento en blanco",
        blankDescription: "Empieza desde cero",
        meeting: "Notas de reunión",
        meetingDescription: "Organiza tus conversaciones",
        project: "Plan del proyecto",
        projectDescription: "Organiza tu próximo proyecto",
        noDocuments: "Todavía no hay documentos",
        emptyDescription: "Crea un documento para comenzar.",
        settings: "Configuración",
        appearance: "Apariencia",
        appearanceDescription: "Elige el aspecto de OpenDocs.",
        language: "Idioma",
        languageDescription: "Elige tu idioma preferido.",
        backups: "Copias de seguridad",
        backupDescription: "Guarda una copia de tus documentos.",
        export: "Exportar documentos",
        import: "Importar copia",
        saved: "Guardado",
        saving: "Guardando...",
        back: "Volver",
        workspace: "Tu espacio de trabajo",
        workspaceDescription: "Tus documentos se guardan en este navegador.",
        search: "Buscar documentos"
    },
    fr: {
        home: "Accueil",
        documents: "Mes documents",
        starred: "Favoris",
        trash: "Corbeille",
        welcome: "Ravi de vous revoir.",
        subtitle: "Créez, organisez et gérez vos documents.",
        create: "Créer un document",
        templates: "Commencer avec un modèle",
        templateDescription: "Commencez avec un document prêt à l'emploi.",
        recent: "Documents récents",
        recentDescription: "Reprenez là où vous vous êtes arrêté.",
        blank: "Document vierge",
        blankDescription: "Commencer de zéro",
        meeting: "Notes de réunion",
        meetingDescription: "Gardez une trace des discussions",
        project: "Plan de projet",
        projectDescription: "Organisez votre prochain projet",
        noDocuments: "Aucun document",
        emptyDescription: "Créez un document pour commencer.",
        settings: "Paramètres",
        appearance: "Apparence",
        appearanceDescription: "Choisissez l'apparence d'OpenDocs.",
        language: "Langue",
        languageDescription: "Choisissez votre langue préférée.",
        backups: "Sauvegardes",
        backupDescription: "Conservez une copie de vos documents.",
        export: "Exporter les documents",
        import: "Importer une sauvegarde",
        saved: "Enregistré",
        saving: "Enregistrement...",
        back: "Retour",
        workspace: "Votre espace de travail",
        workspaceDescription: "Vos documents sont enregistrés dans ce navigateur.",
        search: "Rechercher des documents"
    },
    de: {
        home: "Startseite",
        documents: "Meine Dokumente",
        starred: "Favoriten",
        trash: "Papierkorb",
        welcome: "Schön, dich zu sehen.",
        subtitle: "Erstelle, organisiere und verwalte deine Dokumente.",
        create: "Dokument erstellen",
        templates: "Mit einer Vorlage beginnen",
        templateDescription: "Beginne mit einem fertigen Dokument.",
        recent: "Zuletzt verwendete Dokumente",
        recentDescription: "Mach dort weiter, wo du aufgehört hast.",
        blank: "Leeres Dokument",
        blankDescription: "Von vorne beginnen",
        meeting: "Besprechungsnotizen",
        meetingDescription: "Halte Gespräche fest",
        project: "Projektplan",
        projectDescription: "Organisiere dein nächstes Projekt",
        noDocuments: "Noch keine Dokumente",
        emptyDescription: "Erstelle ein Dokument, um loszulegen.",
        settings: "Einstellungen",
        appearance: "Darstellung",
        appearanceDescription: "Wähle das Aussehen von OpenDocs.",
        language: "Sprache",
        languageDescription: "Wähle deine bevorzugte Sprache.",
        backups: "Dokumentsicherungen",
        backupDescription: "Bewahre eine Kopie deiner Dokumente auf.",
        export: "Dokumente exportieren",
        import: "Sicherung importieren",
        saved: "Gespeichert",
        saving: "Speichern...",
        back: "Zurück",
        workspace: "Dein Arbeitsbereich",
        workspaceDescription: "Deine Dokumente werden in diesem Browser gespeichert.",
        search: "Dokumente suchen"
    },
    pt: {
        home: "Início",
        documents: "Meus documentos",
        starred: "Favoritos",
        trash: "Lixeira",
        welcome: "Que bom ver você.",
        subtitle: "Crie, organize e gerencie seus documentos.",
        create: "Criar documento",
        templates: "Comece com um modelo",
        templateDescription: "Comece com um documento pronto.",
        recent: "Documentos recentes",
        recentDescription: "Continue de onde parou.",
        blank: "Documento em branco",
        blankDescription: "Comece do zero",
        meeting: "Notas de reunião",
        meetingDescription: "Organize suas discussões",
        project: "Plano de projeto",
        projectDescription: "Organize seu próximo projeto",
        noDocuments: "Nenhum documento ainda",
        emptyDescription: "Crie um documento para começar.",
        settings: "Configurações",
        appearance: "Aparência",
        appearanceDescription: "Escolha a aparência do OpenDocs.",
        language: "Idioma",
        languageDescription: "Escolha seu idioma preferido.",
        backups: "Backup de documentos",
        backupDescription: "Mantenha uma cópia dos seus documentos.",
        export: "Exportar documentos",
        import: "Importar backup",
        saved: "Salvo",
        saving: "Salvando...",
        back: "Voltar",
        workspace: "Seu espaço de trabalho",
        workspaceDescription: "Seus documentos são salvos neste navegador.",
        search: "Pesquisar documentos"
    }
};

function t(key) {
    return translations[settings.language]?.[key] ||
        translations.en[key] || key;
}

/* =====================================
   DOCUMENT CREATION
   ===================================== */

function createDocument(template = "blank") {
    const templates = {
        blank: {
            title: "Untitled document",
            content: "<p>Start writing your document...</p>"
        },
        meeting: {
            title: "Meeting notes",
            content: `
                <h1>Meeting notes</h1>
                <p><strong>Date:</strong> </p>
                <p><strong>Attendees:</strong> </p>
                <h2>Agenda</h2>
                <ul><li></li></ul>
                <h2>Discussion</h2>
                <p></p>
                <h2>Action items</h2>
                <ul><li></li></ul>
            `
        },
        project: {
            title: "Project plan",
            content: `
                <h1>Project plan</h1>
                <h2>Overview</h2>
                <p>Describe your project...</p>
                <h2>Goals</h2>
                <ul><li></li></ul>
                <h2>Timeline</h2>
                <p></p>
                <h2>Tasks</h2>
                <ul><li></li></ul>
            `
        }
    };

    const selected = templates[template] || templates.blank;

    const doc = {
        id: makeId(),
        title: selected.title,
        content: selected.content,
        created: Date.now(),
        modified: Date.now(),
        starred: false
    };

    docs.unshift(doc);
    saveData();
    renderDocuments();
    openDocument(doc.id);
}

/* =====================================
   EDITOR
   ===================================== */

function openDocument(id) {
    const doc = docs.find(item => item.id === id);
    if (!doc) return;

    currentDocumentId = id;

    document.getElementById("editorScreen").hidden = false;
    document.getElementById("documentTitle").value = doc.title;
    document.getElementById("editorContent").innerHTML = doc.content;

    updateEditorStar();
    setSaveStatus(t("saved"));

    document.body.style.overflow = "hidden";
}

function closeEditor() {
    saveCurrentDocument();

    document.getElementById("editorScreen").hidden = true;
    document.body.style.overflow = "";

    currentDocumentId = null;
    renderDocuments();
}

function saveCurrentDocument() {
    if (!currentDocumentId) return;

    const doc = docs.find(item => item.id === currentDocumentId);
    if (!doc) return;

    doc.title =
        document.getElementById("documentTitle").value.trim() ||
        "Untitled document";

    doc.content = document.getElementById("editorContent").innerHTML;
    doc.modified = Date.now();

    saveData();
    setSaveStatus(t("saved"));
}

let saveTimeout;

function scheduleSave() {
    setSaveStatus(t("saving"));
    clearTimeout(saveTimeout);

    saveTimeout = setTimeout(() => {
        saveCurrentDocument();
    }, 400);
}

function updateEditorStar() {
    const doc = docs.find(item => item.id === currentDocumentId);
    const button = document.getElementById("editorStarButton");

    if (!doc || !button) return;

    button.textContent = doc.starred ? "★" : "☆";
    button.style.color = doc.starred ? "#e3a52c" : "";
}

/* =====================================
   DOCUMENT RENDERING
   ===================================== */

function getVisibleDocuments() {
    let list = [...docs];

    if (currentPage === "starred") {
        list = list.filter(doc => doc.starred);
    }

    if (searchTerm) {
        list = list.filter(doc =>
            doc.title.toLowerCase().includes(searchTerm) ||
            doc.content.toLowerCase().includes(searchTerm)
        );
    }

    const sort = document.getElementById("sortSelect")?.value || "modified";

    if (sort === "name") {
        list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "created") {
        list.sort((a, b) => b.created - a.created);
    } else {
        list.sort((a, b) => b.modified - a.modified);
    }

    return list;
}

function renderDocuments() {
    const grid = document.getElementById("documentGrid");
    const empty = document.getElementById("emptyState");
    const heading = document.getElementById("documentsHeading");
    const description = document.getElementById("documentsDescription");
    const templates = document.getElementById("templatesSection");

    if (!grid || !empty) return;

    let list = [];

    if (currentPage === "trash") {
        list = [...trash].filter(doc =>
            !searchTerm ||
            doc.title.toLowerCase().includes(searchTerm)
        );
    } else {
        list = getVisibleDocuments();
    }

    if (heading) {
        heading.textContent = currentPage === "trash"
            ? "Trash"
            : currentPage === "starred"
                ? "Starred documents"
                : currentPage === "documents"
                    ? "My documents"
                    : "Recent documents";
    }

    if (description) {
        description.textContent = currentPage === "trash"
            ? "Deleted documents."
            : "Pick up where you left off.";
    }

    if (templates) {
        templates.hidden = currentPage !== "home";
    }

    grid.innerHTML = "";

    list.forEach(doc => {
        const card = document.createElement("div");
        card.className = "document-card";

        const preview = document.createElement("div");
        preview.className = "document-preview";

        const previewContent = document.createElement("div");
        previewContent.className = "document-preview-content";

        // Render a safe text-only preview.
        const plainText = document.createElement("div");
        plainText.innerHTML = doc.content;
        previewContent.textContent =
            (plainText.textContent || "").slice(0, 250);

        preview.appendChild(previewContent);

        const info = document.createElement("div");
        info.className = "document-info";

        const title = document.createElement("strong");
        title.textContent = doc.title;

        const date = document.createElement("p");
        date.textContent = `Modified ${formatDate(doc.modified)}`;

        info.append(title, date);

        const actions = document.createElement("div");
        actions.className = "document-actions";

        if (currentPage === "trash") {
            actions.innerHTML = `
                <button data-action="restore">Restore</button>
                <button data-action="permanent">Delete forever</button>
            `;
        } else {
            actions.innerHTML = `
                <button data-action="star">${doc.starred ? "★ Starred" : "☆ Star"}</button>
                <button data-action="delete">Move to trash</button>
            `;
        }

        preview.addEventListener("click", () => {
            if (currentPage !== "trash") openDocument(doc.id);
        });

        title.addEventListener("click", () => {
            if (currentPage !== "trash") openDocument(doc.id);
        });

        actions.addEventListener("click", event => {
            const button = event.target.closest("button");
            if (!button) return;

            const action = button.dataset.action;

            if (action === "star") toggleStar(doc.id);
            if (action === "delete") moveToTrash(doc.id);
            if (action === "restore") restoreDocument(doc.id);
            if (action === "permanent") permanentlyDelete(doc.id);
        });

        card.append(preview, info, actions);
        grid.appendChild(card);
    });

    empty.hidden = list.length !== 0;
}

/* =====================================
   DOCUMENT ACTIONS
   ===================================== */

function toggleStar(id) {
    const doc = docs.find(item => item.id === id);
    if (!doc) return;

    doc.starred = !doc.starred;
    saveData();
    updateEditorStar();
    renderDocuments();
}

function moveToTrash(id) {
    const index = docs.findIndex(item => item.id === id);
    if (index === -1) return;

    const [doc] = docs.splice(index, 1);
    doc.deletedAt = Date.now();
    trash.unshift(doc);

    saveData();

    if (currentDocumentId === id) {
        closeEditor();
    }

    renderDocuments();
}

function restoreDocument(id) {
    const index = trash.findIndex(item => item.id === id);
    if (index === -1) return;

    const [doc] = trash.splice(index, 1);
    delete doc.deletedAt;

    docs.unshift(doc);
    saveData();
    renderDocuments();
}

function permanentlyDelete(id) {
    if (!confirm("Permanently delete this document? This cannot be undone.")) {
        return;
    }

    trash = trash.filter(doc => doc.id !== id);
    saveData();
    renderDocuments();
}

/* =====================================
   NAVIGATION
   ===================================== */

function changePage(page) {
    currentPage = page;

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });

    const titles = {
        home: t("welcome"),
        documents: t("documents"),
        starred: t("starred"),
        trash: t("trash")
    };

    const subtitles = {
        home: t("subtitle"),
        documents: "All your saved documents.",
        starred: "Your favourite documents.",
        trash: "Manage your deleted documents."
    };

    document.getElementById("pageTitle").textContent = titles[page];
    document.getElementById("pageSubtitle").textContent = subtitles[page];

    renderDocuments();
}

/* =====================================
   SEARCH
   ===================================== */

function searchDocuments(value) {
    searchTerm = value.trim().toLowerCase();
    renderDocuments();
}

/* =====================================
   SETTINGS
   ===================================== */

function setTheme(theme) {
    settings.theme = theme === "dark" ? "dark" : "light";

    document.body.classList.toggle(
        "dark",
        settings.theme === "dark"
    );

    document.querySelectorAll(".theme-option").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.theme === settings.theme
        );
    });

    saveSettings();
}

function setLanguage(language) {
    if (!translations[language]) language = "en";

    settings.language = language;
    saveSettings();

    applyTranslations();
    changePage(currentPage);
}

function applyTranslations() {
    const languageSelect = document.getElementById("languageSelect");
    if (languageSelect) languageSelect.value = settings.language;

    const search = document.getElementById("searchInput");
    if (search) search.placeholder = t("search");

    const newButton = document.getElementById("newDocumentButton");
    if (newButton) newButton.innerHTML = `<span>＋</span> ${t("create")}`;

    const mainButton = document.getElementById("mainNewButton");
    if (mainButton) mainButton.textContent = `＋ ${t("create")}`;

    const emptyButton = document.getElementById("emptyNewButton");
    if (emptyButton) emptyButton.textContent = t("create");

    const templateHeading = document.querySelector("#templatesSection h2");
    if (templateHeading) templateHeading.textContent = t("templates");

    const templateDescription = document.querySelector("#templatesSection .section-heading p");
    if (templateDescription) templateDescription.textContent = t("templateDescription");

    const templateCards = document.querySelectorAll(".template-card");

    const templateNames = [
        [t("blank"), t("blankDescription")],
        [t("meeting"), t("meetingDescription")],
        [t("project"), t("projectDescription")]
    ];

    templateCards.forEach((card, index) => {
        const strong = card.querySelector("strong");
        const span = card.querySelector("span");

        if (strong) strong.textContent = templateNames[index][0];
        if (span) span.textContent = templateNames[index][1];
    });

    const settingsTitle = document.querySelector(".settings-header h2");
    if (settingsTitle) settingsTitle.textContent = t("settings");

    const settingsSections = document.querySelectorAll(".settings-section");

    const labels = [
        [t("appearance"), t("appearanceDescription")],
        [t("language"), t("languageDescription")],
        [t("backups"), t("backupDescription")]
    ];

    settingsSections.forEach((section, index) => {
        if (!labels[index]) return;

        const heading = section.querySelector("h3");
        const paragraph = section.querySelector("p");

        if (heading) heading.textContent = labels[index][0];
        if (paragraph) paragraph.textContent = labels[index][1];
    });

    const exportButton = document.getElementById("exportButton");
    const importButton = document.getElementById("importButton");

    if (exportButton) exportButton.textContent = `↓ ${t("export")}`;
    if (importButton) importButton.textContent = `↑ ${t("import")}`;

    renderDocuments();
}

/* =====================================
   BACKUP EXPORT
   ===================================== */

function exportBackup() {
    const backup = {
        application: "OpenDocs",
        version: 1,
        exportedAt: new Date().toISOString(),
        documents: docs,
        trash: trash
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `OpenDocs-Backup-${new Date().toISOString().slice(0, 10)}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

/* =====================================
   BACKUP IMPORT
   ===================================== */

function importBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);

            if (
                backup.application !== "OpenDocs" ||
                backup.version !== 1 ||
                !Array.isArray(backup.documents) ||
                !Array.isArray(backup.trash)
            ) {
                throw new Error("Invalid backup file.");
            }

            const valid = [...backup.documents, ...backup.trash].every(doc =>
                doc &&
                (typeof doc.id === "string" || typeof doc.id === "number") &&
                typeof doc.title === "string" &&
                typeof doc.content === "string" &&
                typeof doc.modified === "number"
            );

            if (!valid) {
                throw new Error("The backup contains invalid documents.");
            }

            if (!confirm("Importing this backup will replace your current documents. Continue?")) {
                return;
            }

            docs = backup.documents;
            trash = backup.trash;

            saveData();
            renderDocuments();

            alert("Your backup has been imported successfully.");
        } catch (error) {
            alert("Could not import backup: " + error.message);
        } finally {
            event.target.value = "";
        }
    };

    reader.readAsText(file);
}

/* =====================================
   SETTINGS MODAL
   ===================================== */

function openSettings() {
    document.getElementById("settingsOverlay").hidden = false;
}

function closeSettings() {
    document.getElementById("settingsOverlay").hidden = true;
}

/* =====================================
   EVENT LISTENERS
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {

    // Navigation
    document.querySelectorAll(".nav-link").forEach(button => {
        button.addEventListener("click", () => {
            changePage(button.dataset.page);
        });
    });

    // New document buttons
    document.getElementById("newDocumentButton")
        .addEventListener("click", () => createDocument());

    document.getElementById("mainNewButton")
        .addEventListener("click", () => createDocument());

    document.getElementById("emptyNewButton")
        .addEventListener("click", () => createDocument());

    // Templates
    document.querySelectorAll(".template-card").forEach(button => {
        button.addEventListener("click", () => {
            createDocument(button.dataset.template);
        });
    });

    // Search
    document.getElementById("searchInput")
        .addEventListener("input", event => {
            searchDocuments(event.target.value);
        });

    // Sorting
    document.getElementById("sortSelect")
        .addEventListener("change", renderDocuments);

    // Editor
    document.getElementById("backButton")
        .addEventListener("click", closeEditor);

    document.getElementById("documentTitle")
        .addEventListener("input", scheduleSave);

    document.getElementById("editorContent")
        .addEventListener("input", scheduleSave);

    // Formatting toolbar
    document.querySelectorAll(".editor-toolbar button").forEach(button => {
        button.addEventListener("click", () => {
            const command = button.dataset.command;
            const value = button.dataset.value || null;

            document.getElementById("editorContent").focus();

            if (command === "formatBlock") {
                document.execCommand(command, false, value);
            } else {
                document.execCommand(command, false, null);
            }

            scheduleSave();
        });
    });

    // Star in editor
    document.getElementById("editorStarButton")
        .addEventListener("click", () => {
            if (currentDocumentId) {
                toggleStar(currentDocumentId);
            }
        });

    // Settings
    document.getElementById("settingsButton")
        .addEventListener("click", openSettings);

    document.getElementById("closeSettings")
        .addEventListener("click", closeSettings);

    document.getElementById("settingsOverlay")
        .addEventListener("click", event => {
            if (event.target.id === "settingsOverlay") {
                closeSettings();
            }
        });

    // Theme
    document.querySelectorAll(".theme-option").forEach(button => {
        button.addEventListener("click", () => {
            setTheme(button.dataset.theme);
        });
    });

    // Language
    document.getElementById("languageSelect")
        .addEventListener("change", event => {
            setLanguage(event.target.value);
        });

    // Backups
    document.getElementById("exportButton")
        .addEventListener("click", exportBackup);

    document.getElementById("importButton")
        .addEventListener("click", () => {
            document.getElementById("backupFile").click();
        });

    document.getElementById("backupFile")
        .addEventListener("change", importBackup);

    // Keyboard shortcuts
    document.addEventListener("keydown", event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            document.getElementById("searchInput").focus();
        }

        if (event.key === "Escape") {
            closeSettings();
        }
    });

    // Apply saved preferences
    setTheme(settings.theme);
    applyTranslations();

    // Initial page
    changePage("home");
});
