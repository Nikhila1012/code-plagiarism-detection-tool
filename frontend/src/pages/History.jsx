import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { History as HistoryIcon, ArrowRight, Calendar, AlertTriangle } from 'lucide-react';
export default function History() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/history');
                setHistory(res.data);
            } catch (err) {
                console.error('Error fetching history:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);
    if (loading) {
        return <div className="text-center py-20 text-gray-500 text-lg">Loading history...</div>;
    }
    return (
        <div className="max-w-5xl mx-auto py-8">
            <div className="flex items-center gap-3 mb-8 border-b pb-4">
                <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                    <HistoryIcon className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Analysis History</h1>
                    <p className="text-gray-500 mt-1">Review previously generated code similarity reports.</p>
                </div>
            </div>
            {history.length === 0 ? (
                <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-16 text-center">
                    <HistoryIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No past analyses found</h3>
                    <p className="text-gray-500 mb-6">You haven't run any code plagiarism checks yet.</p>
                    <Link to="/upload" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg shadow transition-colors inline-block">
                        Start First Analysis
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {history.map((record) => (
                        <div key={record._id} className="bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h3 className="font-bold text-lg text-gray-800 mb-1">{record.analysisId}</h3>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(record.createdAt).toLocaleString()}</span>
                                    <span>{record.uploadedFiles.length} Files Compared</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-6 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-none">
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Avg Similarity</span>
                                    <span className="text-lg font-bold text-gray-700">{record.statistics?.averageSimilarity || 0}%</span>
                                </div>
                                <div className="flex flex-col pr-4">
                                    <span className="text-xs text-gray-500 uppercase font-semibold mb-1">High Risk</span>
                                    <span className={`text-lg font-bold flex items-center gap-1 ${record.riskSummary?.highRiskPairs > 0 ? 'text-red-500' : 'text-gray-400'}`}>
                                        {record.riskSummary?.highRiskPairs > 0 && <AlertTriangle className="w-4 h-4" />}
                                        {record.riskSummary?.highRiskPairs || 0}
                                    </span>
                                </div>
                                <Link
                                    to={`/results/${record.analysisId}`}
                                    className="ml-auto md:ml-0 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-700 font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
                                >
                                    View <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}