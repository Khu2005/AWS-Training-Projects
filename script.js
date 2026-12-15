
const API_URL = "https://8ws7lhtg05.execute-api.ap-south-1.amazonaws.com";

const form = document.getElementById("verificationForm");
const resultMessage = document.getElementById("resultMessage");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const userId = document.getElementById("userId").value.trim();
    const userName = document.getElementById("userName").value.trim();
    const documentFile = document.getElementById("document").files[0];

    if (!userId || !userName || !documentFile) {
        resultMessage.textContent =
            "Please fill in all fields and select a document.";
        return;
    }

    if (!["image/jpeg", "image/png"].includes(documentFile.type)) {
        resultMessage.textContent =
            "Please select a JPEG or PNG image for OCR.";
        return;
    }

    try {
        resultMessage.textContent = "Getting upload URL...";

        const urlResponse = await fetch(`${API_URL}/upload-url`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fileName: documentFile.name,
                fileType: documentFile.type
            })
        });

        const uploadData = await urlResponse.json();

        if (!urlResponse.ok || !uploadData.uploadUrl || !uploadData.objectKey) {
            throw new Error(uploadData.message || "Could not get upload URL.");
        }

        resultMessage.textContent = "Uploading image to S3...";

        const s3Response = await fetch(uploadData.uploadUrl, {
            method: "PUT",
            headers: {
                "Content-Type": documentFile.type
            },
            body: documentFile
        });

        if (!s3Response.ok) {
            throw new Error("Image upload to S3 failed.");
        }

        resultMessage.textContent = "Extracting text with OCR...";

        const ocrResponse = await fetch(`${API_URL}/upload-url`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                action: "ocr",
                objectKey: uploadData.objectKey
            })
        });

        const ocrData = await ocrResponse.json();

        if (!ocrResponse.ok || ocrData.message !== "Text detection completed successfully") {
            throw new Error(ocrData.message || "OCR failed.");
        }

        resultMessage.textContent =
            `Upload and OCR completed successfully!\n\n` +
            `User ID: ${userId}\n` +
            `Entered Name: ${userName}\n\n` +
            `Extracted Text:\n${ocrData.extractedText || "No text detected."}`;

    } catch (error) {
        console.error("Document verification error:", error);
        resultMessage.textContent = `Error: ${error.message}`;
    }
});
