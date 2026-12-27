
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/9CrcKYrjc/";
const CONFIDENCE_THRESHOLD = 70;
const PREDICTION_INTERVAL = 500;

// HTML elements
const camera = document.getElementById("camera");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const cameraStatus = document.getElementById("cameraStatus");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const captureBtn = document.getElementById("captureBtn");

const uploadInput = document.getElementById("uploadInput");
const uploadPreview = document.getElementById("uploadPreview");

const prediction = document.getElementById("prediction");
const productDetected = document.getElementById("productDetected");
const resultMessage = document.getElementById("resultMessage");
const confidence = document.getElementById("confidence");
const confidenceValue = document.getElementById("confidenceValue");
const confidenceBar = document.getElementById("confidenceBar");
const resultBox = document.getElementById("resultBox");
const modelStatus = document.getElementById("modelStatus");

const totalCount = document.getElementById("totalCount");
const goodCount = document.getElementById("goodCount");
const defectCount = document.getElementById("defectCount");
const reviewCount = document.getElementById("reviewCount");

const historyBody = document.getElementById("historyBody");
const exportBtn = document.getElementById("exportBtn");
const clearBtn = document.getElementById("clearBtn");

// Application variables
let model = null;
let cameraStream = null;
let isRunning = false;
let isPredicting = false;
let currentPrediction = null;
let currentSource = null;
let history = [];

let predictionTimer = null;
let lastPredictionTime = 0;
let uploadObjectURL = null;

// Load saved inspection history
try {
    history = JSON.parse(
        localStorage.getItem("cocovisionHistory") || "[]"
    );
} catch (error) {
    history = [];
}

updateDashboard();

// Check required libraries
function checkLibraries() {
    if (typeof tf === "undefined") {
        throw new Error(
            "TensorFlow.js is not loaded. Check your internet connection and script order."
        );
    }

    if (typeof tmImage === "undefined") {
        throw new Error(
            "Teachable Machine library is not loaded."
        );
    }
}

// Load AI model
async function loadModel() {
    if (model) {
        return model;
    }

    try {
        checkLibraries();

        if (
            !MODEL_URL ||
            MODEL_URL.includes("PASTE_YOUR")
        ) {
            throw new Error("Please paste your actual model URL in script.js.");
        }

        modelStatus.textContent = "Loading AI Model...";

        await tf.ready();

        model = await tmImage.load(
            MODEL_URL + "model.json",
            MODEL_URL + "metadata.json"
        );

        console.log("CocoVision AI model loaded successfully.");

        modelStatus.textContent = "AI Model Ready";

        return model;

    } catch (error) {
        console.error("Model loading error:", error);

        modelStatus.textContent = "Model Loading Failed";

        alert(
            "Unable to load the AI model.\n\n" +
            error.message +
            "\n\nCheck your model URL and internet connection."
        );

        throw error;
    }
}

// Convert prediction class into product information
function getProductName(className) {

    if (className.startsWith("Areca_Plate")) {
        return "Areca Leaf Plate";
    }

    if (className.startsWith("Oil_Package")) {
        return "Wood-Pressed Oil Package";
    }

    if (className === "Background_Empty") {
        return "No Product";
    }

    return "Unknown Product";
}

// Classify the AI result
function classifyResult(className, score) {

    if (className === "Background_Empty") {
        return {
            status: "NO PRODUCT",
            message: "No product detected in the inspection area.",
            cssClass: "neutral"
        };
    }

    if (score * 100 < CONFIDENCE_THRESHOLD) {
        return {
            status: "REVIEW",
            message: "AI confidence is low. Manual verification is required.",
            cssClass: "review"
        };
    }

    if (
        className === "Areca_Plate_Good" ||
        className === "Oil_Package_Good"
    ) {
        return {
            status: "PASS",
            message: "The AI classified this product as good.",
            cssClass: "good"
        };
    }

    if (
        className === "Areca_Plate_Defect" ||
        className === "Oil_Package_Defect"
    ) {
        return {
            status: "DEFECT",
            message: "Possible product defect detected. Manual inspection required.",
            cssClass: "defect"
        };
    }

    return {
        status: "REVIEW",
        message: "Unknown product class. Manual inspection required.",
        cssClass: "review"
    };
}

// Display prediction
function showPrediction(className, score) {

    const result = classifyResult(className, score);

    const product = getProductName(className);
    const percentage = (score * 100).toFixed(1);

    prediction.textContent = result.status;
    productDetected.textContent = product;
    resultMessage.textContent = result.message;

    confidence.textContent = percentage + "%";
    confidenceValue.textContent = percentage + "%";

    confidenceBar.style.width = percentage + "%";

    resultBox.className = "result-box " + result.cssClass;

    currentPrediction = {
        className: className,
        product: product,
        status: result.status,
        confidence: percentage
    };
}

// Analyse an image or video
async function analyseImage(source) {

    if (!model || isPredicting) {
        return;
    }

    isPredicting = true;

    try {
        const predictions = await model.predict(source);

        if (!predictions || predictions.length === 0) {
            throw new Error("No predictions received from the model.");
        }

        const bestPrediction = predictions.reduce(
            (best, current) =>
                current.probability > best.probability
                    ? current
                    : best
        );

        showPrediction(
            bestPrediction.className,
            bestPrediction.probability
        );

    } catch (error) {
        console.error("Prediction error:", error);
        cameraStatus.textContent = "Prediction failed. Please try again.";

    } finally {
        isPredicting = false;
    }
}

// Start webcam
async function startCamera() {

    try {
        if (isRunning) {
            return;
        }

        currentSource = "camera";

        // Load model first
        await loadModel();

        // Request camera permission
        cameraStatus.textContent = "Connecting to camera...";

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment"
            },
            audio: false
        });

        camera.srcObject = cameraStream;

        await new Promise((resolve) => {
            camera.onloadedmetadata = resolve;
        });

        await camera.play();

        camera.style.display = "block";
        cameraPlaceholder.style.display = "none";

        isRunning = true;

        startBtn.disabled = true;
        stopBtn.disabled = false;
        captureBtn.disabled = false;

        uploadInput.disabled = true;

        cameraStatus.textContent = "Camera is running. Show a product.";

        predictionLoop();

    } catch (error) {

        console.error("Camera error:", error);

        cameraStatus.textContent =
            "Camera could not start: " + error.message;

        stopCamera();

        if (error.name === "NotAllowedError") {
            alert("Please allow camera access in your browser settings.");
        } else if (error.name === "NotFoundError") {
            alert("No camera was found on your device.");
        } else if (error.name === "NotReadableError") {
            alert("Camera may be in use by another application.");
        } else {
            alert("Camera error: " + error.message);
        }
    }
}

// Continuously inspect webcam
async function predictionLoop() {

    if (!isRunning) {
        return;
    }

    const now = Date.now();

    if (
        camera.readyState === 4 &&
        now - lastPredictionTime >= PREDICTION_INTERVAL
    ) {
        lastPredictionTime = now;
        await analyseImage(camera);
    }

    if (isRunning) {
        predictionTimer = setTimeout(predictionLoop, 100);
    }
}

// Stop webcam
function stopCamera() {

    isRunning = false;

    if (predictionTimer) {
        clearTimeout(predictionTimer);
        predictionTimer = null;
    }

    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    camera.srcObject = null;
    camera.style.display = "none";

    cameraPlaceholder.style.display = "block";

    startBtn.disabled = false;
    stopBtn.disabled = true;
    captureBtn.disabled = true;

    uploadInput.disabled = false;

    if (currentSource !== "upload") {
        cameraStatus.textContent = "Camera stopped.";
    }
}

// Capture an inspection record
function captureInspection() {

    if (!currentPrediction) {
        alert("Please wait for an AI prediction first.");
        return;
    }

    if (currentSource !== "camera") {
        alert("Use this button for live camera inspections.");
        return;
    }

    saveInspection();
}

// Save inspection record
function saveInspection() {

    if (!currentPrediction) {
        return;
    }

    const record = {
        time: new Date().toLocaleString(),
        product: currentPrediction.product,
        status: currentPrediction.status,
        confidence: currentPrediction.confidence
    };

    history.unshift(record);

    // Keep the latest 100 inspections
    history = history.slice(0, 100);

    try {
        localStorage.setItem(
            "cocovisionHistory",
            JSON.stringify(history)
        );
    } catch (error) {
        console.error("Unable to save history:", error);
        history.pop();
        alert("Browser storage is full. Some history could not be saved.");
    }

    updateDashboard();
}

// Upload image
uploadInput.addEventListener("change", async function(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    try {
        stopCamera();

        if (uploadObjectURL) {
            URL.revokeObjectURL(uploadObjectURL);
        }

        currentSource = "upload";

        await loadModel();

        uploadObjectURL = URL.createObjectURL(file);

        uploadPreview.onload = async function() {

            uploadPreview.style.display = "block";

            cameraPlaceholder.style.display = "none";

            cameraStatus.textContent = "Analysing uploaded image...";

            await analyseImage(uploadPreview);

            if (currentPrediction) {
                cameraStatus.textContent = "Image analysis completed.";
                saveInspection();
            }
        };

        uploadPreview.onerror = function() {
            cameraStatus.textContent = "Unable to load this image.";
            alert("Could not open the selected image.");
        };

        uploadPreview.src = uploadObjectURL;

    } catch (error) {
        console.error("Upload error:", error);
    }

});

// Update dashboard counters and table
function updateDashboard() {

    const total = history.length;

    const passed = history.filter(
        item => item.status === "PASS"
    ).length;

    const defective = history.filter(
        item => item.status === "DEFECT"
    ).length;

    const review = history.filter(
        item =>
            item.status === "REVIEW" ||
            item.status === "NO PRODUCT"
    ).length;

    totalCount.textContent = total;
    goodCount.textContent = passed;
    defectCount.textContent = defective;
    reviewCount.textContent = review;

    historyBody.innerHTML = "";

    if (history.length === 0) {

        historyBody.innerHTML = `
            <tr>
                <td colspan="4">No inspections yet.</td>
            </tr>
        `;

        return;
    }

    history.forEach(item => {

        const row = document.createElement("tr");

        const values = [
            item.time,
            item.product,
            item.status,
            item.confidence + "%"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        historyBody.appendChild(row);
    });
}

// Export CSV
exportBtn.addEventListener("click", function() {

    if (history.length === 0) {
        alert("There is no inspection history to export.");
        return;
    }

    const rows = [
        ["Time", "Product", "Result", "Confidence"],
        ...history.map(item => [
            item.time,
            item.product,
            item.status,
            item.confidence + "%"
        ])
    ];

    const csv = rows.map(row =>
        row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const link = document.createElement("a");

    const url = URL.createObjectURL(blob);

    link.href = url;
    link.download = "CocoVision_Inspection_History.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// Clear history
clearBtn.addEventListener("click", function() {

    if (!confirm("Are you sure you want to clear all inspection history?")) {
        return;
    }

    history = [];

    localStorage.removeItem("cocovisionHistory");

    updateDashboard();
});

// Button events
startBtn.addEventListener("click", startCamera);
stopBtn.addEventListener("click", stopCamera);
captureBtn.addEventListener("click", captureInspection);

// Stop camera when leaving the page
window.addEventListener("pagehide", stopCamera);

console.log("CocoVision AI JavaScript loaded.");
