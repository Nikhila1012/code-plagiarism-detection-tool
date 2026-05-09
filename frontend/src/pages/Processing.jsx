import { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import axios from 'axios';
export default function Processing() {
    const location = useLocation();
    const navigate = useNavigate();
    const [status, setStatus] = useState('Initializing analysis...');
    const [error, setError] = useState('');
    // Use a ref to prevent double-upload in React 18 strict mode
    const hasUploaded = useRef(false);
    useEffect(() => {
        const files = location.state?.files;
        if (!files || files.length === 0) {
            navigate('/upload');
            return;
        }
        if (hasUploaded.current) return;
        hasUploaded.current = true;
        const uploadFiles = async () => {
            try {
                const formData = new FormData();
                files.forEach(f => formData.append('files', f));
                setStatus('Uploading files to server...');
                const res = await axios.post('http://localhost:5000/api/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setStatus('Analysis complete! Redirecting...');
                setTimeout(() => {
                    navigate(`/results/${res.data.analysisId}`);
                }, 1000);
            } catch (err) {
                setError(err.response?.data?.error || 'An error occurred during analysis.');
            }
        };
        uploadFiles();
    }, [location, navigate]);
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <div className="text-red-500 font-bold text-xl mb-4">{error}</div>
                <button onClick={() => navigate('/upload')} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium">
                    Try Again
                </button>
            </div>
        );
    }
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <Loader2 className="w-16 h-16 text-blue-600 animate-spin mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Analyzing Submissions</h2>
            <p className="text-gray-500 text-lg">{status}</p>
        </div>
    );
}
