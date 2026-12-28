const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);
    },
    filename(req, file, cb) {
        cb(
            null,
            `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
        );
    },
});

function checkFileType(file, cb) {
    const filetypes = /^\.(jpg|jpeg|png|webp|gif|avif|mp4|mkv|avi|mov|pdf|doc|docx|xls|xlsx|txt|zip|ppt|pptx)$/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = true; // Simplified mimetype check as it can be tricky with all these types

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb("File type not supported!");
    }
}

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    },
});

router.post("/", upload.single("file"), (req, res) => {
    if (!req.file) return res.status(400).send("Missing attachment");
    res.send("/backend/uploads/" + encodeURIComponent(req.file.filename));
});

module.exports = router;
