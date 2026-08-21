    export default function AdminDashboard() {
    return (
        <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Live History</h1>
        <p className="text-gray-500 mb-8">Pantau aktivitas mesin secara real-time.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-64 flex justify-center items-center">
            <p className="text-gray-400">Widget Kamera Feed</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-64 flex justify-center items-center">
            <p className="text-gray-400">Statistik Foto</p>
            </div>
        </div>
        </div>
    );
    }