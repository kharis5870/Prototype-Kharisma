import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, FileText, Link2, ExternalLink, Download, Eye, Calendar, CheckCircle, Clock, AlertTriangle, Users, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentItem {
  id: string;
  nama: string;
  jenis: 'file' | 'link';
  url?: string;
  status: 'Pending' | 'Reviewed' | 'Approved';
  uploadedAt?: string;
  fase: 'persiapan' | 'pelatihan' | 'pendataan';
  size?: string;
  type?: string;
}

interface ReportItem {
  id: string;
  nama: string;
  jenis: 'file' | 'link';
  url?: string;
  uploaded: boolean;
  uploadedAt?: string;
  deadline: string;
  isOverdue: boolean;
}

interface ActivityDocuments {
  id: string;
  namaKegiatan: string;
  ketuaTim: string;
  status: 'Persiapan' | 'Pelatihan' | 'Pendataan';
  documentsPersiapan: DocumentItem[];
  documentsPelatihan: DocumentItem[];
  documentsPendataan: DocumentItem[];
  reports: {
    pelatihanReport: ReportItem | null;
    pendataanReport: ReportItem | null;
  };
}

// Mock data - in real app this would be loaded from API based on activity ID
const mockActivityData: ActivityDocuments = {
  id: "1",
  namaKegiatan: "Sensus Penduduk Tahun 2024",
  ketuaTim: "Dr. Ahmad Surya",
  status: 'Pendataan',
  documentsPersiapan: [
    {
      id: "1",
      nama: "Proposal Kegiatan",
      jenis: 'link',
      url: "https://drive.google.com/file/d/1abc123/view?usp=sharing",
      status: 'Approved',
      uploadedAt: "2024-01-10",
      fase: 'persiapan',
      type: "Google Drive Link"
    },
    {
      id: "2",
      nama: "Daftar Enumerator",
      jenis: 'file',
      status: 'Reviewed',
      uploadedAt: "2024-01-12",
      fase: 'persiapan',
      size: "2.4 MB",
      type: "PDF"
    },
    {
      id: "3",
      nama: "Peta Wilayah Kerja",
      jenis: 'link',
      url: "https://drive.google.com/file/d/1def456/view?usp=sharing",
      status: 'Pending',
      uploadedAt: "2024-01-14",
      fase: 'persiapan',
      type: "Google Drive Link"
    },
    {
      id: "4",
      nama: "Budget Plan",
      jenis: 'file',
      status: 'Approved',
      uploadedAt: "2024-01-08",
      fase: 'persiapan',
      size: "1.2 MB",
      type: "Excel"
    }
  ],
  documentsPelatihan: [
    {
      id: "5",
      nama: "Materi Pelatihan PPL",
      jenis: 'link',
      url: "https://drive.google.com/file/d/1ghi789/view?usp=sharing",
      status: 'Approved',
      uploadedAt: "2024-01-16",
      fase: 'pelatihan',
      type: "Google Drive Link"
    },
    {
      id: "6",
      nama: "Modul Training",
      jenis: 'file',
      status: 'Approved',
      uploadedAt: "2024-01-18",
      fase: 'pelatihan',
      size: "5.1 MB",
      type: "PDF"
    },
    {
      id: "7",
      nama: "Video Tutorial",
      jenis: 'link',
      url: "https://drive.google.com/file/d/1jkl012/view?usp=sharing",
      status: 'Reviewed',
      uploadedAt: "2024-01-19",
      fase: 'pelatihan',
      type: "Google Drive Link"
    }
  ],
  documentsPendataan: [
    {
      id: "8",
      nama: "Instrumen Survei",
      jenis: 'file',
      status: 'Approved',
      uploadedAt: "2024-01-22",
      fase: 'pendataan',
      size: "3.2 MB",
      type: "PDF"
    },
    {
      id: "9",
      nama: "Aplikasi Data Collection",
      jenis: 'link',
      url: "https://drive.google.com/file/d/1mno345/view?usp=sharing",
      status: 'Approved',
      uploadedAt: "2024-01-24",
      fase: 'pendataan',
      type: "Google Drive Link"
    },
    {
      id: "10",
      nama: "Checklist Kualitas Data",
      jenis: 'file',
      status: 'Reviewed',
      uploadedAt: "2024-01-26",
      fase: 'pendataan',
      size: "890 KB",
      type: "Word"
    }
  ],
  reports: {
    pelatihanReport: {
      id: "r1",
      nama: "Laporan Pelaksanaan Pelatihan",
      jenis: 'link',
      url: "https://drive.google.com/file/d/1report1/view?usp=sharing",
      uploaded: true,
      uploadedAt: "2024-01-22",
      deadline: "2024-01-23",
      isOverdue: false
    },
    pendataanReport: {
      id: "r2",
      nama: "Laporan Progress Pendataan",
      jenis: 'file',
      uploaded: false,
      deadline: "2024-04-01",
      isOverdue: false
    }
  }
};

export default function ViewDocuments() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("persiapan");
  const [activityData] = useState<ActivityDocuments>(mockActivityData);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-red-100 text-red-700';
      case 'Reviewed': return 'bg-yellow-100 text-yellow-700';
      case 'Approved': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Reviewed': return <Eye className="w-4 h-4" />;
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const handleViewDocument = (doc: DocumentItem) => {
    if (doc.jenis === 'link' && doc.url) {
      window.open(doc.url, '_blank');
    } else {
      // For file type, would typically trigger download or view
      alert(`Membuka dokumen: ${doc.nama}`);
    }
  };

  const handleViewReport = (report: ReportItem) => {
    if (report.jenis === 'link' && report.url) {
      window.open(report.url, '_blank');
    } else {
      alert(`Membuka laporan: ${report.nama}`);
    }
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Hari ini";
    if (diffInDays === 1) return "Kemarin";
    if (diffInDays < 7) return `${diffInDays} hari yang lalu`;
    
    return date.toLocaleDateString('id-ID');
  };

  const renderDocumentTable = (documents: DocumentItem[], fase: string) => {
    if (documents.length === 0) {
      return (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">Belum ada dokumen</p>
          <p className="text-sm">Dokumen {fase} belum diupload</p>
        </div>
      );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama Dokumen</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Tanggal Upload</TableHead>
            <TableHead>Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id} className="hover:bg-gray-50">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  {doc.jenis === 'link' ? (
                    <Link2 className="w-4 h-4 text-blue-600" />
                  ) : (
                    <FileText className="w-4 h-4 text-green-600" />
                  )}
                  <div>
                    <p className="font-medium">{doc.nama}</p>
                    {doc.size && (
                      <p className="text-xs text-gray-500">{doc.type} • {doc.size}</p>
                    )}
                    {doc.jenis === 'link' && (
                      <p className="text-xs text-gray-500">{doc.type}</p>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={doc.jenis === 'link' ? 'text-blue-600' : 'text-green-600'}>
                  {doc.jenis === 'link' ? 'Drive Link' : 'File Upload'}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={cn("flex items-center gap-1 w-fit", getStatusColor(doc.status))}>
                  {getStatusIcon(doc.status)}
                  {doc.status}
                </Badge>
              </TableCell>
              <TableCell>
                {doc.uploadedAt ? (
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Calendar className="w-3 h-3" />
                    {getRelativeTime(doc.uploadedAt)}
                  </div>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewDocument(doc)}
                    className="flex items-center gap-1"
                  >
                    {doc.jenis === 'link' ? (
                      <>
                        <ExternalLink className="w-3 h-3" />
                        Buka
                      </>
                    ) : (
                      <>
                        <Download className="w-3 h-3" />
                        Download
                      </>
                    )}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  const renderReportSection = () => {
    const { pelatihanReport, pendataanReport } = activityData.reports;
    
    return (
      <div className="space-y-6">
        {/* Training Report */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Laporan Pasca Pelatihan</span>
              {pelatihanReport?.uploaded ? (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Uploaded
                </Badge>
              ) : (
                <Badge className="bg-red-100 text-red-700">
                  <Clock className="w-3 h-3 mr-1" />
                  Belum Upload
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pelatihanReport && pelatihanReport.uploaded ? (
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {pelatihanReport.jenis === 'link' ? (
                    <Link2 className="w-5 h-5 text-blue-600" />
                  ) : (
                    <FileText className="w-5 h-5 text-green-600" />
                  )}
                  <div>
                    <p className="font-medium">{pelatihanReport.nama}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Upload: {getRelativeTime(pelatihanReport.uploadedAt!)}</span>
                      <span>Deadline: {new Date(pelatihanReport.deadline).toLocaleDateString('id-ID')}</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleViewReport(pelatihanReport)}
                  className="flex items-center gap-1"
                >
                  {pelatihanReport.jenis === 'link' ? (
                    <>
                      <ExternalLink className="w-3 h-3" />
                      Buka
                    </>
                  ) : (
                    <>
                      <Download className="w-3 h-3" />
                      Download
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-300" />
                <p className="text-lg font-medium">Laporan belum diupload</p>
                <p className="text-sm">Deadline: {new Date(pelatihanReport?.deadline || '').toLocaleDateString('id-ID')}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data Collection Report */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Laporan Pendataan</span>
              {pendataanReport?.uploaded ? (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Uploaded
                </Badge>
              ) : (
                <Badge className="bg-red-100 text-red-700">
                  <Clock className="w-3 h-3 mr-1" />
                  Belum Upload
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendataanReport && pendataanReport.uploaded ? (
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {pendataanReport.jenis === 'link' ? (
                    <Link2 className="w-5 h-5 text-blue-600" />
                  ) : (
                    <FileText className="w-5 h-5 text-green-600" />
                  )}
                  <div>
                    <p className="font-medium">{pendataanReport.nama}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Upload: {getRelativeTime(pendataanReport.uploadedAt!)}</span>
                      <span>Deadline: {new Date(pendataanReport.deadline).toLocaleDateString('id-ID')}</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleViewReport(pendataanReport)}
                  className="flex items-center gap-1"
                >
                  {pendataanReport.jenis === 'link' ? (
                    <>
                      <ExternalLink className="w-3 h-3" />
                      Buka
                    </>
                  ) : (
                    <>
                      <Download className="w-3 h-3" />
                      Download
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-300" />
                <p className="text-lg font-medium">Laporan belum diupload</p>
                <p className="text-sm">Deadline: {new Date(pendataanReport?.deadline || '').toLocaleDateString('id-ID')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const totalDocuments = activityData.documentsPersiapan.length + 
                        activityData.documentsPelatihan.length + 
                        activityData.documentsPendataan.length;

  const approvedDocuments = [...activityData.documentsPersiapan, 
                           ...activityData.documentsPelatihan, 
                           ...activityData.documentsPendataan]
                           .filter(doc => doc.status === 'Approved').length;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Dashboard
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dokumen Kegiatan</h1>
            <p className="text-gray-600">{activityData.namaKegiatan}</p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Dokumen</p>
                  <p className="text-2xl font-bold text-gray-900">{totalDocuments}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">{approvedDocuments}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ketua Tim</p>
                  <p className="text-lg font-medium text-gray-900">{activityData.ketuaTim}</p>
                </div>
                <Users className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Status</p>
                  <Badge className={cn(
                    activityData.status === 'Persiapan' && 'bg-blue-100 text-blue-700',
                    activityData.status === 'Pelatihan' && 'bg-yellow-100 text-yellow-700',
                    activityData.status === 'Pendataan' && 'bg-green-100 text-green-700'
                  )}>
                    {activityData.status}
                  </Badge>
                </div>
                <Activity className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Document Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="persiapan" className="flex items-center gap-2">
              <span>Persiapan</span>
              <Badge variant="secondary" className="ml-1">
                {activityData.documentsPersiapan.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="pelatihan" className="flex items-center gap-2">
              <span>Pelatihan</span>
              <Badge variant="secondary" className="ml-1">
                {activityData.documentsPelatihan.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="pendataan" className="flex items-center gap-2">
              <span>Pendataan</span>
              <Badge variant="secondary" className="ml-1">
                {activityData.documentsPendataan.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="laporan">Laporan</TabsTrigger>
          </TabsList>

          <TabsContent value="persiapan">
            <Card>
              <CardHeader>
                <CardTitle>Dokumen Persiapan</CardTitle>
              </CardHeader>
              <CardContent>
                {renderDocumentTable(activityData.documentsPersiapan, 'persiapan')}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pelatihan">
            <Card>
              <CardHeader>
                <CardTitle>Dokumen Pelatihan</CardTitle>
              </CardHeader>
              <CardContent>
                {renderDocumentTable(activityData.documentsPelatihan, 'pelatihan')}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pendataan">
            <Card>
              <CardHeader>
                <CardTitle>Dokumen Pendataan</CardTitle>
              </CardHeader>
              <CardContent>
                {renderDocumentTable(activityData.documentsPendataan, 'pendataan')}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="laporan">
            {renderReportSection()}
          </TabsContent>
        </Tabs>

        {/* Action Bar */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-blue-900">Perlu Menambah atau Mengedit Dokumen?</h4>
              <p className="text-blue-700 text-sm mt-1">
                Gunakan halaman Edit untuk menambah, mengedit, atau mengupload dokumen dan laporan baru.
              </p>
            </div>
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <Link to={`/edit-activity/${activityData.id}`}>
                Ke Halaman Edit
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
