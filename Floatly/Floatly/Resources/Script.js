function show(enabled) {
    if (typeof enabled === "boolean") {
        document.body.classList.toggle(`state-on`, enabled);
        document.body.classList.toggle(`state-off`, !enabled);
    } else {
        document.body.classList.remove(`state-on`);
        document.body.classList.remove(`state-off`);
    }
}

function openPreferences() {
    webkit.messageHandlers.controller.postMessage("open-preferences");
}

document.querySelector("button.open-preferences").addEventListener("click", openPreferences);

function showVersion(version) {
    document.getElementById("version").textContent = version;
}

// An empty string means that this version is the latest one.
function showUpdate(latest) {
    document.getElementById("latest").textContent = latest;
    document.querySelector(".download-update").hidden = !latest;
    document.querySelector(".current").hidden = Boolean(latest);
}

document.querySelector("button.download-update").addEventListener("click", () => {
    webkit.messageHandlers.controller.postMessage("download-update");
});
