import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, X, File as FileIcon, AlertCircle } from 'lucide-react';
export default function Upload() {
    const [files, setFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    }, []);
    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            addFiles(Array.from(e.dataTransfer.files));
        }
    }, []);
    const handleFileInput = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            addFiles(Array.from(e.target.files));
        }
    };
    const addFiles = (newFiles) => {
        setError('');
        const validFiles = newFiles.filter(f => f.name.endsWith('.py'));
        if (validFiles.length !== newFiles.length) {
            setError('Only .py (Python) files are supported for AST analysis currently.');
        }
        setFiles(prev => [...prev, ...validFiles]);
    };
    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };
    const startAnalysis = () => {
        if (files.length < 2) {
            setError('Please upload at least 2 files for comparison.');
            return;
        }
        navigate('/processing', { state: { files } });
    };
    return (
        <div className="max-w-3xl mx-auto py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Upload Submissions</h1>
            <p className="text-gray-600 mb-8">Select multiple python files to analyze for similarity and potential plagiarism.</p>
            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 flex items-start gap-3 rounded-md">
                    <AlertCircle className="w-5 h-5 mt-0.5" />
                    <p>{error}</p>
                </div>
            )}
            <div
                className={`border-3 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-blue-400'
                    }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    multiple
                    accept=".py"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileInput}
                />
                <UploadCloud className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                <p className="text-xl font-medium text-gray-700 mb-2">Drag and drop your files here</p>
                <p className="text-gray-500">or click to browse from your computer</p>
            </div>
            {files.length > 0 && (
                <div className="mt-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800">Selected Files ({files.length})</h3>
                        <button
                            onClick={() => setFiles([])}
                            className="text-sm text-gray-500 hover:text-red-500"
                        >
                            Clear all
                        </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-1">
                        {files.map((file, i) => (
                            <div key={i} className="flex items-center justify-between bg-white border border-gray-200 p-3 rounded-lg shadow-sm">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <FileIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                    <span className="truncate text-sm font-medium text-gray-700">{file.name}</span>
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); removeFile(i); }} className="text-gray-400 hover:text-red-500 p-1">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={startAnalysis}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-xl shadow-md transition-colors"
                        >
                            Run Analysis
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
