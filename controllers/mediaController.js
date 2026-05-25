const ftp = require("basic-ftp");
const uuid = require('uuid');
const path = require('path');
const config = require('../config/env');

exports.uploadImage = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    const client = new ftp.Client();
    client.ftp.verbose = true;

    try {
        await client.access(config.FTP);

        const fileName = `${uuid.v4()}_${req.file.originalname}`;
        const remoteFilePath = path.join(fileName);

        const bufferStream = require("stream").Readable.from(req.file.buffer);
        await client.uploadFrom(bufferStream, remoteFilePath);

        const publicUrl = `/${fileName}`;
        console.log(" Image uploaded to FTP:", publicUrl);
        res.json({ url: publicUrl });
    } catch (error) {
        console.error("Failed to upload file to FTP:", error.message);
        res.status(500).json({ error: "FTP upload failed" });
    } finally {
        client.close();
    }
};

exports.uploadVideo = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No video uploaded" });
    }

    const client = new ftp.Client();
    client.ftp.verbose = true;

    try {
        await client.access(config.FTP);

        const fileExtension = path.extname(req.file.originalname).toLowerCase();
        const allowedExtensions = [".mp4", ".mov", ".avi", ".mkv", ".wmv"];

        if (!allowedExtensions.includes(fileExtension)) {
            return res.status(400).json({ error: "Unsupported video format" });
        }

        const fileName = `${uuid.v4()}_${req.file.originalname}`;
        const remoteFilePath = path.join(fileName);

        const bufferStream = require("stream").Readable.from(req.file.buffer);
        await client.uploadFrom(bufferStream, remoteFilePath);

        const publicUrl = `/${fileName}`;
        console.log("Video uploaded to FTP:", publicUrl);
        res.json({ url: publicUrl });
    } catch (error) {
        console.error("Failed to upload video to FTP:", error.message);
        res.status(500).json({ error: "FTP video upload failed" });
    } finally {
        client.close();
    }
};
