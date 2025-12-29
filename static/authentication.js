let stream;
const video = document.getElementById("video-element");
const resultText = document.getElementById("result");
const authButton = document.getElementById("authenticate");
const tryAgainButton = document.getElementById("try-again-button");

document.getElementById("start-authenticate").addEventListener("click", async () => {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
        authButton.disabled = false;
        resultText.innerText = "";
        tryAgainButton.style.display = "none";
    } catch {
        alert("Camera access denied");
    }
});

authButton.addEventListener("click", () => {
    const username = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;

    if (!username || !password) {
        alert("Enter username and password");
        return;
    }

    captureAndAuthenticate();
});

tryAgainButton.addEventListener("click", () => {
    resultText.innerText = "";
    authButton.disabled = false;
    tryAgainButton.style.display = "none";
});

function captureAndAuthenticate() {
    const canvas = document.getElementById("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
        const formData = new FormData();
        formData.append("image", blob, "face.png");
        formData.append("login-username", document.getElementById("login-username").value);
        formData.append("login-password", document.getElementById("login-password").value);

        fetch("/authenticate", {
            method: "POST",
            body: formData
        })
        .then(res => {
            if (!res.ok) throw res;
            return res.json();
        })
        .then(data => {
            stopCamera();
            window.location.href = "/user";
        })
        .catch(async err => {
            let msg = "Authentication failed";
            try {
                const data = await err.json();
                msg = data.message;
            } catch {}

            resultText.innerText = msg;
            authButton.disabled = true;
            tryAgainButton.style.display = "block";
            stopCamera();
        });
    }, "image/png");
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        video.srcObject = null;
    }
}

/* Toggle password visibility */
document.getElementById("toggle-password").addEventListener("click", function () {
    const pwd = document.getElementById("login-password");
    if (pwd.type === "password") {
        pwd.type = "text";
        this.classList.remove("fa-eye-slash");
        this.classList.add("fa-eye");
    } else {
        pwd.type = "password";
        this.classList.remove("fa-eye");
        this.classList.add("fa-eye-slash");
    }
});
