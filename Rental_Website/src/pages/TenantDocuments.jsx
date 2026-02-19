import { FileText, Download, Eye } from 'lucide-react'
import Button from '../components/UI/Button'

function TenantDocuments() {
    const docs = [
        { id: 1, name: 'Rental Agreement', type: 'PDF', size: '2.4 MB', date: '2024-01-15' },
        { id: 2, name: 'ID Proof (Aadhaar)', type: 'JPG', size: '1.1 MB', date: '2024-01-14' },
        { id: 3, name: 'House Rules', type: 'PDF', size: '0.5 MB', date: '2024-01-14' }
    ]

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Documents</h1>
                    <p className="page-subtitle">Important agreements and files</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {docs.map(doc => (
                    <div key={doc.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 mb-4">
                            <FileText size={24} />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-1">{doc.name}</h3>
                        <p className="text-sm text-gray-500 mb-6">{doc.type} • {doc.size} • {doc.date}</p>

                        <div className="flex gap-2">
                            <Button variant="secondary" size="sm" className="flex-1" icon={Eye}>View</Button>
                            <Button variant="secondary" size="sm" className="flex-1" icon={Download}>Get</Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default TenantDocuments
