let stream;
const video = document.getElementById("video-element");
const resultText = document.getElementById("result");

document.getElementById("start-signup").addEventListener("click", async () => {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
        document.getElementById("add-face").disabled = false;
    } catch (err) {
        alert("Camera access denied");
    }
});

document.getElementById("add-face").addEventListener("click", () => {
    const username = document.getElementById("signup-username").value;
    const password = document.getElementById("signup-password").value;

    if (username.length < 3 || password.length < 6) {
        alert("Enter valid username and password");
        return;
    }

    captureAndSend();
});

function captureAndSend() {
    const canvas = document.getElementById("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
        const formData = new FormData();
        formData.append("image", blob, "face.png");
        formData.append("signup-username", document.getElementById("signup-username").value);
        formData.append("signup-password", document.getElementById("signup-password").value);

        fetch("/add_face", {
            method: "POST",
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            resultText.innerText = data.message;

            if (data.message === "Face enrollment completed") {
                stopCamera();
                window.location.href = "/authentication_page";
            }
        })
        .catch(() => {
            resultText.innerText = "Error capturing face. Try again.";
        });
    }, "image/png");
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
}

/* Password toggle */
document.getElementById("toggle-password").addEventListener("click", function () {
    const pwd = document.getElementById("signup-password");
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
