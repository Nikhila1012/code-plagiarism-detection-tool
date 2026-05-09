const express = require('express');
const router = express.Router();
const multer = require('multer');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const Analysis = require('./models/Analysis');

// Set up Multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });

// API to handle upload and analysis
router.post('/upload', upload.array('files'), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }

        const filesData = req.files.map(f => ({
            originalname: f.originalname,
            filename: f.filename,
            path: f.path,
            size: f.size
        }));

        // Generate unique Analysis ID
        const analysisId = `Analysis-${Date.now()}`;
        
        const uploadDir = path.join(__dirname, '../uploads');
        const sessionDir = path.join(uploadDir, analysisId);
        
        // ✅ FIX: safe directory creation
        fs.mkdirSync(sessionDir, { recursive: true });
        
        // Move uploaded files into session folder
        for (const f of req.files) {
            const newPath = path.join(sessionDir, f.filename);
            fs.renameSync(f.path, newPath);
            
            const fileIndex = filesData.findIndex(fd => fd.filename === f.filename);
            if (fileIndex !== -1) {
                filesData[fileIndex].path = newPath;
            }
        }

        // Save initial record
        const analysis = new Analysis({
            analysisId,
            uploadedFiles: filesData
        });
        await analysis.save();

        // ✅ FIX: use python3
        const pythonScriptPath = path.join(__dirname, 'main.py');
        console.log("Using Python path:", 'C:\\Program Files\\Python310\\python.exe');
        const pythonProcess = spawn('C:\\Program Files\\Python310\\python.exe', [pythonScriptPath, sessionDir]);

        let outputData = '';
        let errorData = '';

        pythonProcess.stdout.on('data', (data) => {
            outputData += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorData += data.toString();
        });

        pythonProcess.on('close', async (code) => {
            // ✅ DEBUG LOGS
            console.log("Python STDOUT:", outputData);
            console.log("Python STDERR:", errorData);

            if (code !== 0) {
                console.error(`Python exited with code ${code}`);
                return res.status(500).json({ error: errorData || 'Analysis failed.' });
            }

            try {
                const resultJson = JSON.parse(outputData);

                if (resultJson.error) {
                    return res.status(400).json({ error: resultJson.error });
                }

                // Update MongoDB
                analysis.results = resultJson.results;
                analysis.statistics = resultJson.statistics;
                analysis.riskSummary = resultJson.riskSummary;
                
                await analysis.save();

                res.json({
                    status: 'success',
                    analysisId,
                    data: resultJson
                });

            } catch (parseError) {
                console.error('JSON Parse Error:', parseError);
                console.error('Raw Output:', outputData);
                res.status(500).json({ error: 'Failed to parse analysis results.' });
            }
        });

    } catch (err) {
        console.error('Server Error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get results
router.get('/results/:id', async (req, res) => {
    try {
        const analysis = await Analysis.findOne({ analysisId: req.params.id });
        
        if (!analysis) {
            return res.status(404).json({ error: 'Analysis not found' });
        }
        
        res.json(analysis);
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get history
router.get('/history', async (req, res) => {
    try {
        const history = await Analysis.find()
            .sort({ createdAt: -1 })
            .select('-results');

        res.json(history);
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;