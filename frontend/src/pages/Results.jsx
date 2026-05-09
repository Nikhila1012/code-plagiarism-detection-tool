import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FileCode, AlertTriangle, CheckCircle, BarChart3, ArrowLeft } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
export default function Results() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/results/${id}`);
                setData(res.data);
            } catch (err) {
                setError('Failed to load results.');
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, [id]);
    if (loading) return <div className="text-center py-32 text-gray-500 text-xl font-medium">Loading report...</div>;
    if (error || !data) return <div className="text-center py-32 text-red-500 text-xl font-medium">{error || 'Report not found.'}</div>;
    const { results, statistics, riskSummary, uploadedFiles } = data;
    const getRiskColor = (score) => {
        if (score > 80) return 'text-red-600 bg-red-100 border-red-200';
        if (score > 50) return 'text-amber-600 bg-amber-100 border-amber-200';
        return 'text-emerald-600 bg-emerald-100 border-emerald-200';
    };
    const getRiskLabel = (score) => {
        if (score > 80) return 'High';
        if (score > 50) return 'Medium';
        return 'Low';
    };
    // Format data for chart
    const chartData = results.map(r => ({
        name: `${r.file1.substring(0, 6)}.. vs ${r.file2.substring(0, 6)}..`,
        similarity: r.similarityScore
    })).sort((a, b) => b.similarity - a.similarity).slice(0, 10); // top 10
    return (
        <div className="max-w-6xl mx-auto py-6 animate-fade-in">
            <Link to="/history" className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-600 mb-6 font-medium transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to History
            </Link>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Analysis Report</h1>
                    <p className="text-gray-500 mt-1 font-mono text-sm">ID: {data.analysisId}</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-white p-3 px-5 rounded-lg border shadow-sm text-center">
                        <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Files Compared</div>
                        <div className="text-3xl font-bold text-gray-800">{uploadedFiles.length}</div>
                    </div>
                    <div className="bg-white p-3 px-5 rounded-lg border shadow-sm text-center">
                        <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Avg Similarity</div>
                        <div className="text-3xl font-bold text-blue-600">{statistics.averageSimilarity}%</div>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white border rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                        <p className="text-red-500 font-bold uppercase text-xs mb-1 tracking-wider">High Risk Pairs (&gt;80%)</p>
                        <h2 className="text-5xl font-extrabold text-gray-800">{riskSummary.highRiskPairs}</h2>
                    </div>
                    <div className={`p-4 rounded-3xl ${riskSummary.highRiskPairs > 0 ? 'bg-red-100 text-red-500' : 'bg-gray-100 text-gray-400'}`}>
                        <AlertTriangle className="w-10 h-10" />
                    </div>
                </div>
                <div className="bg-white border rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                        <p className="text-amber-500 font-bold uppercase text-xs mb-1 tracking-wider">Medium Risk Pairs (50-80%)</p>
                        <h2 className="text-5xl font-extrabold text-gray-800">{riskSummary.mediumRiskPairs}</h2>
                    </div>
                    <div className="p-4 rounded-3xl bg-amber-100 text-amber-500">
                        <AlertTriangle className="w-10 h-10" />
                    </div>
                </div>
                <div className="bg-white border rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                    <div>
                        <p className="text-emerald-500 font-bold uppercase text-xs mb-1 tracking-wider">Low Risk Pairs (&lt;50%)</p>
                        <h2 className="text-5xl font-extrabold text-gray-800">{riskSummary.lowRiskPairs}</h2>
                    </div>
                    <div className="p-4 rounded-3xl bg-emerald-100 text-emerald-500">
                        <CheckCircle className="w-10 h-10" />
                    </div>
                </div>
            </div>
            {chartData.length > 0 && (
                <div className="bg-white border rounded-2xl p-6 shadow-sm mb-8">
                    <div className="flex items-center gap-2 mb-6">
                        <BarChart3 className="text-blue-500" />
                        <h3 className="text-xl font-bold text-gray-800">Top Similarity Scores</h3>
                    </div>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barSize={40}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 13 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 13 }} />
                                <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="similarity" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
            <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <h3 className="text-xl font-bold text-gray-800">Detailed Pairwise Comparison</h3>
                    <span className="text-sm font-medium text-gray-500 bg-white px-3 py-1 rounded-full border">Total: {results.length} Comparisons</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-widest bg-gray-50/30">
                                <th className="p-5 py-4 w-1/3">File 1</th>
                                <th className="p-5 py-4 w-1/3">File 2</th>
                                <th className="p-5 py-4">Similarity Score</th>
                                <th className="p-5 py-4">Risk Level</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {results.sort((a, b) => b.similarityScore - a.similarityScore).map((row, idx) => (
                                <tr key={idx} className="hover:bg-blue-50/40 transition-colors group">
                                    <td className="p-5">
                                        <div className="flex items-center gap-3 font-medium text-gray-700">
                                            <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-white transition-colors">
                                                <FileCode className="w-4 h-4 text-blue-500" />
                                            </div>
                                            {row.file1}
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex items-center gap-3 font-medium text-gray-700">
                                            <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-white transition-colors">
                                                <FileCode className="w-4 h-4 text-blue-500" />
                                            </div>
                                            {row.file2}
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className="font-bold text-gray-800 text-lg">{row.similarityScore}%</span>
                                    </td>
                                    <td className="p-5">
                                        <span className={`px-4 py-1.5 text-xs font-bold rounded-full border ${getRiskColor(row.similarityScore)}`}>
                                            {getRiskLabel(row.similarityScore)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {results.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="p-12 text-center text-gray-500 font-medium">
                                        No comparisons generated (requires at least 2 files).
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
