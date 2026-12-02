import { BulkUploadForm } from "@/components/forms/bulk-upload-form"

export default function ManagerBulkUploadPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">ስብስብ ማስገባት</h1>
        <p className="text-muted-foreground mt-1">
          የመምህራንን ወይም መርሃ ግብሮችን ስብስብ ለመፍጠር ኤክሴል ወይም ሲኤስቪ ፋይል ይስቀሉ
        </p>
      </div>
      <BulkUploadForm role="MANAGER" />
    </div>
  )
}
