import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import SuccessModal from "@/components/SuccessModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarIcon, Plus, Trash2, AlertCircle, ArrowLeft, Save, Upload, Link2, X, FileText, FileCheck } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PPLItem {
  id: string;
  namaPPL: string;
  bebanKerja: string;
  satuanBebanKerja: string;
  besaranHonor: string;
  namaPML: string;
}

interface DocumentItem {
  id: string;
  nama: string;
  jenis: 'file' | 'link';
  url?: string;
  file?: File;
  fase: 'persiapan' | 'pelatihan' | 'pendataan';
}

interface ReportItem {
  id: string;
  nama: string;
  jenis: 'file' | 'link';
  url?: string;
  file?: File;
  uploaded: boolean;
  uploadedAt?: string;
}

interface FormData {
  namaKegiatan: string;
  ketuaTim: string;
  timKerja: string;
  pplAllocations: PPLItem[];
  
  tanggalMulaiPelatihan: Date | undefined;
  tanggalSelesaiPelatihan: Date | undefined;
  
  tipeKegiatan: string;
  tanggalMulaiPendataan: Date | undefined;
  tanggalSelesaiPendataan: Date | undefined;
  
  // Documents by phase
  documentsPersiapan: DocumentItem[];
  documentsPelatihan: DocumentItem[];
  documentsPendataan: DocumentItem[];
  
  // Reports
  laporanPelatihan: ReportItem | null;
  laporanPendataan: ReportItem | null;
}

// Mock data - in real app this would be loaded from API based on activity ID
const mockActivityData: FormData = {
  namaKegiatan: "Sensus Penduduk Tahun 2024",
  ketuaTim: "Dr. Ahmad Surya",
  timKerja: "Tim terdiri dari 12 enumerator yang dibagi menjadi 4 sub-tim dengan area coverage masing-masing",
  pplAllocations: [
    { id: "1", namaPPL: "Budi Santoso", bebanKerja: "120", satuanBebanKerja: "Hari", besaranHonor: "2400000", namaPML: "Siti Rahma" },
    { id: "2", namaPPL: "Rina Kartika", bebanKerja: "95", satuanBebanKerja: "Hari", besaranHonor: "1900000", namaPML: "Hendra Wijaya" }
  ],
  tanggalMulaiPelatihan: new Date("2024-01-15"),
  tanggalSelesaiPelatihan: new Date("2024-01-20"),
  tipeKegiatan: "Sensus Penduduk",
  tanggalMulaiPendataan: new Date("2024-01-25"),
  tanggalSelesaiPendataan: new Date("2024-03-25"),
  documentsPersiapan: [
    { id: "1", nama: "Proposal Kegiatan", jenis: 'link', url: "https://drive.google.com/file/d/xxx", fase: 'persiapan' },
    { id: "2", nama: "Daftar Enumerator", jenis: 'file', fase: 'persiapan' }
  ],
  documentsPelatihan: [
    { id: "3", nama: "Materi Pelatihan", jenis: 'link', url: "https://drive.google.com/file/d/yyy", fase: 'pelatihan' }
  ],
  documentsPendataan: [
    { id: "4", nama: "Instrumen Survei", jenis: 'file', fase: 'pendataan' }
  ],
  laporanPelatihan: {
    id: "r1",
    nama: "Laporan Pelaksanaan Pelatihan",
    jenis: 'link',
    url: "https://drive.google.com/file/d/report1",
    uploaded: true,
    uploadedAt: "2024-01-22"
  },
  laporanPendataan: null
};

export default function EditActivity() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("persiapan");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formData, setFormData] = useState<FormData>(mockActivityData);

  const ketuaTimOptions = [
    "Dr. Ahmad Surya",
    "Dra. Siti Rahma",
    "M. Budi Santoso, S.St",
    "Rina Kartika, M.Si",
    "Drs. Hendra Wijaya"
  ];

  const tipeKegiatanOptions = [
    "Sensus Penduduk",
    "Survei Ekonomi",
    "Survei Pertanian",
    "Sensus Ekonomi",
    "Survei Sosial"
  ];

  // PPL Management
  const addPPL = () => {
    const newPPL: PPLItem = {
      id: Date.now().toString(),
      namaPPL: "",
      bebanKerja: "",
      satuanBebanKerja: "",
      besaranHonor: "",
      namaPML: ""
    };
    setFormData(prev => ({
      ...prev,
      pplAllocations: [...prev.pplAllocations, newPPL]
    }));
  };

  const removePPL = (id: string) => {
    setFormData(prev => ({
      ...prev,
      pplAllocations: prev.pplAllocations.filter(ppl => ppl.id !== id)
    }));
  };

  const updatePPL = (id: string, field: keyof PPLItem, value: string) => {
    setFormData(prev => ({
      ...prev,
      pplAllocations: prev.pplAllocations.map(ppl =>
        ppl.id === id ? { ...ppl, [field]: value } : ppl
      )
    }));
  };

  // Document Management
  const addDocumentLink = (fase: 'persiapan' | 'pelatihan' | 'pendataan') => {
    const newDoc: DocumentItem = {
      id: Date.now().toString(),
      nama: "",
      jenis: 'link',
      url: "",
      fase
    };
    const fieldName = `documents${fase.charAt(0).toUpperCase() + fase.slice(1)}` as keyof FormData;
    setFormData(prev => ({
      ...prev,
      [fieldName]: [...(prev[fieldName] as DocumentItem[]), newDoc]
    }));
  };

  const addDocumentFile = (event: React.ChangeEvent<HTMLInputElement>, fase: 'persiapan' | 'pelatihan' | 'pendataan') => {
    const file = event.target.files?.[0];
    if (file) {
      const newDoc: DocumentItem = {
        id: Date.now().toString(),
        nama: file.name,
        jenis: 'file',
        file: file,
        fase
      };
      const fieldName = `documents${fase.charAt(0).toUpperCase() + fase.slice(1)}` as keyof FormData;
      setFormData(prev => ({
        ...prev,
        [fieldName]: [...(prev[fieldName] as DocumentItem[]), newDoc]
      }));
    }
    // Reset input
    event.target.value = '';
  };

  const updateDocument = (id: string, field: string, value: string, fase: 'persiapan' | 'pelatihan' | 'pendataan') => {
    const fieldName = `documents${fase.charAt(0).toUpperCase() + fase.slice(1)}` as keyof FormData;
    setFormData(prev => ({
      ...prev,
      [fieldName]: (prev[fieldName] as DocumentItem[]).map(doc =>
        doc.id === id ? { ...doc, [field]: value } : doc
      )
    }));
  };

  const removeDocument = (id: string, fase: 'persiapan' | 'pelatihan' | 'pendataan') => {
    const fieldName = `documents${fase.charAt(0).toUpperCase() + fase.slice(1)}` as keyof FormData;
    setFormData(prev => ({
      ...prev,
      [fieldName]: (prev[fieldName] as DocumentItem[]).filter(doc => doc.id !== id)
    }));
  };

  // Report Management
  const addReportLink = (type: 'pelatihan' | 'pendataan') => {
    const newReport: ReportItem = {
      id: Date.now().toString(),
      nama: `Laporan ${type === 'pelatihan' ? 'Pelaksanaan Pelatihan' : 'Pendataan'}`,
      jenis: 'link',
      url: "",
      uploaded: false
    };
    setFormData(prev => ({
      ...prev,
      [`laporan${type.charAt(0).toUpperCase() + type.slice(1)}`]: newReport
    }));
  };

  const addReportFile = (event: React.ChangeEvent<HTMLInputElement>, type: 'pelatihan' | 'pendataan') => {
    const file = event.target.files?.[0];
    if (file) {
      const newReport: ReportItem = {
        id: Date.now().toString(),
        nama: file.name,
        jenis: 'file',
        file: file,
        uploaded: false
      };
      setFormData(prev => ({
        ...prev,
        [`laporan${type.charAt(0).toUpperCase() + type.slice(1)}`]: newReport
      }));
    }
    // Reset input
    event.target.value = '';
  };

  const updateReport = (field: string, value: string, type: 'pelatihan' | 'pendataan') => {
    const fieldName = `laporan${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof FormData;
    const currentReport = formData[fieldName] as ReportItem | null;
    if (currentReport) {
      setFormData(prev => ({
        ...prev,
        [fieldName]: { ...currentReport, [field]: value }
      }));
    }
  };

  const uploadReport = (type: 'pelatihan' | 'pendataan') => {
    const fieldName = `laporan${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof FormData;
    const currentReport = formData[fieldName] as ReportItem | null;
    if (currentReport) {
      setFormData(prev => ({
        ...prev,
        [fieldName]: { 
          ...currentReport, 
          uploaded: true, 
          uploadedAt: new Date().toISOString() 
        }
      }));
      alert(`Laporan ${type} berhasil diupload!`);
    }
  };

  const removeReport = (type: 'pelatihan' | 'pendataan') => {
    setFormData(prev => ({
      ...prev,
      [`laporan${type.charAt(0).toUpperCase() + type.slice(1)}`]: null
    }));
  };

  const validateStep1 = () => {
    return formData.namaKegiatan && formData.ketuaTim && formData.timKerja &&
           formData.pplAllocations.some(ppl => ppl.namaPPL && ppl.bebanKerja && ppl.besaranHonor && ppl.namaPML);
  };

  const validateStep2 = () => {
    return formData.tanggalMulaiPelatihan && formData.tanggalSelesaiPelatihan;
  };

  const validateStep3 = () => {
    return formData.tipeKegiatan && formData.tanggalMulaiPendataan && formData.tanggalSelesaiPendataan;
  };

  const handleSubmit = () => {
    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      alert("Harap lengkapi semua field yang wajib diisi!");
      return;
    }

    setShowSuccessModal(true);
  };

  const handleSuccessAction = () => {
    navigate('/dashboard');
  };

  const renderDocumentSection = (fase: 'persiapan' | 'pelatihan' | 'pendataan', title: string) => {
    const fieldName = `documents${fase.charAt(0).toUpperCase() + fase.slice(1)}` as keyof FormData;
    const documents = formData[fieldName] as DocumentItem[];

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Dokumen {title}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => addDocumentLink(fase)}
                className="flex items-center gap-2"
              >
                <Link2 className="w-4 h-4" />
                Tambah Link Drive
              </Button>
              <div className="relative">
                <input
                  type="file"
                  onChange={(e) => addDocumentFile(e, fase)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  id={`doc-upload-${fase}`}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                  asChild
                >
                  <label htmlFor={`doc-upload-${fase}`} className="cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Upload File
                  </label>
                </Button>
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {documents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>Belum ada dokumen. Tambahkan dokumen atau link drive untuk {title.toLowerCase()}.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      {doc.jenis === 'link' ? (
                        <Link2 className="w-4 h-4 text-blue-600" />
                      ) : (
                        <FileText className="w-4 h-4 text-green-600" />
                      )}
                      <Input
                        placeholder="Nama dokumen"
                        value={doc.nama}
                        onChange={(e) => updateDocument(doc.id, 'nama', e.target.value, fase)}
                        className="flex-1"
                      />
                    </div>
                    {doc.jenis === 'link' && (
                      <Input
                        placeholder="https://drive.google.com/..."
                        value={doc.url || ''}
                        onChange={(e) => updateDocument(doc.id, 'url', e.target.value, fase)}
                        className="text-sm"
                      />
                    )}
                    {doc.jenis === 'file' && doc.file && (
                      <p className="text-sm text-gray-600">File: {doc.file.name}</p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeDocument(doc.id, fase)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderReportSection = (type: 'pelatihan' | 'pendataan', title: string) => {
    const fieldName = `laporan${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof FormData;
    const report = formData[fieldName] as ReportItem | null;

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Laporan {title}
            {!report && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addReportLink(type)}
                  className="flex items-center gap-2"
                >
                  <Link2 className="w-4 h-4" />
                  Tambah Link Drive
                </Button>
                <div className="relative">
                  <input
                    type="file"
                    onChange={(e) => addReportFile(e, type)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    id={`report-upload-${type}`}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    asChild
                  >
                    <label htmlFor={`report-upload-${type}`} className="cursor-pointer">
                      <Upload className="w-4 h-4" />
                      Upload File
                    </label>
                  </Button>
                </div>
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!report ? (
            <div className="text-center py-8 text-gray-500">
              <p>Belum ada laporan. Upload laporan {title.toLowerCase()}.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    {report.jenis === 'link' ? (
                      <Link2 className="w-4 h-4 text-blue-600" />
                    ) : (
                      <FileText className="w-4 h-4 text-green-600" />
                    )}
                    <Input
                      placeholder="Nama laporan"
                      value={report.nama}
                      onChange={(e) => updateReport('nama', e.target.value, type)}
                      className="flex-1"
                    />
                  </div>
                  {report.jenis === 'link' && (
                    <Input
                      placeholder="https://drive.google.com/..."
                      value={report.url || ''}
                      onChange={(e) => updateReport('url', e.target.value, type)}
                      className="text-sm"
                    />
                  )}
                  {report.jenis === 'file' && report.file && (
                    <p className="text-sm text-gray-600">File: {report.file.name}</p>
                  )}
                  {report.uploaded && report.uploadedAt && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <FileCheck className="w-4 h-4" />
                      <span>Uploaded: {new Date(report.uploadedAt).toLocaleDateString('id-ID')}</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {!report.uploaded && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => uploadReport(type)}
                      className="text-green-600 hover:text-green-700"
                      disabled={report.jenis === 'link' && !report.url}
                    >
                      <Upload className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeReport(type)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Dashboard
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Kegiatan</h1>
            <p className="text-gray-600">Perbarui informasi kegiatan dan kelola dokumen</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="persiapan">Persiapan</TabsTrigger>
            <TabsTrigger value="pelatihan">Pelatihan</TabsTrigger>
            <TabsTrigger value="pendataan">Pendataan</TabsTrigger>
            <TabsTrigger value="basic">Info Dasar</TabsTrigger>
          </TabsList>

          <TabsContent value="persiapan" className="space-y-6">
            {renderDocumentSection('persiapan', 'Persiapan')}
          </TabsContent>

          <TabsContent value="pelatihan" className="space-y-6">
            {renderDocumentSection('pelatihan', 'Pelatihan')}
            {renderReportSection('pelatihan', 'Pasca Pelatihan')}
          </TabsContent>

          <TabsContent value="pendataan" className="space-y-6">
            {renderDocumentSection('pendataan', 'Pendataan')}
            {renderReportSection('pendataan', 'Pendataan')}
          </TabsContent>

          <TabsContent value="basic" className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Informasi Kegiatan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="namaKegiatan">Nama Kegiatan *</Label>
                    <Input
                      id="namaKegiatan"
                      value={formData.namaKegiatan}
                      onChange={(e) => setFormData(prev => ({ ...prev, namaKegiatan: e.target.value }))}
                      placeholder="Masukkan nama kegiatan"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="ketuaTim">Nama Ketua Tim *</Label>
                    <Select
                      value={formData.ketuaTim}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, ketuaTim: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih ketua tim" />
                      </SelectTrigger>
                      <SelectContent>
                        {ketuaTimOptions.map((nama) => (
                          <SelectItem key={nama} value={nama}>
                            {nama}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timKerja">Tim Kerja *</Label>
                  <Textarea
                    id="timKerja"
                    value={formData.timKerja}
                    onChange={(e) => setFormData(prev => ({ ...prev, timKerja: e.target.value }))}
                    placeholder="Deskripsikan tim kerja dan pembagian tugas"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Schedule */}
            <Card>
              <CardHeader>
                <CardTitle>Jadwal Kegiatan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Tanggal Mulai Pelatihan *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !formData.tanggalMulaiPelatihan && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.tanggalMulaiPelatihan ? (
                            format(formData.tanggalMulaiPelatihan, "dd MMMM yyyy")
                          ) : (
                            <span>Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.tanggalMulaiPelatihan}
                          onSelect={(date) => setFormData(prev => ({ ...prev, tanggalMulaiPelatihan: date }))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Tanggal Selesai Pelatihan *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !formData.tanggalSelesaiPelatihan && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.tanggalSelesaiPelatihan ? (
                            format(formData.tanggalSelesaiPelatihan, "dd MMMM yyyy")
                          ) : (
                            <span>Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.tanggalSelesaiPelatihan}
                          onSelect={(date) => setFormData(prev => ({ ...prev, tanggalSelesaiPelatihan: date }))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Tipe Kegiatan *</Label>
                    <Select
                      value={formData.tipeKegiatan}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, tipeKegiatan: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih tipe kegiatan" />
                      </SelectTrigger>
                      <SelectContent>
                        {tipeKegiatanOptions.map((tipe) => (
                          <SelectItem key={tipe} value={tipe}>
                            {tipe}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Tanggal Mulai Pendataan *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !formData.tanggalMulaiPendataan && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.tanggalMulaiPendataan ? (
                              format(formData.tanggalMulaiPendataan, "dd MMMM yyyy")
                            ) : (
                              <span>Pilih tanggal</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.tanggalMulaiPendataan}
                            onSelect={(date) => setFormData(prev => ({ ...prev, tanggalMulaiPendataan: date }))}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label>Tanggal Selesai Pendataan *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !formData.tanggalSelesaiPendataan && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.tanggalSelesaiPendataan ? (
                              format(formData.tanggalSelesaiPendataan, "dd MMMM yyyy")
                            ) : (
                              <span>Pilih tanggal</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.tanggalSelesaiPendataan}
                            onSelect={(date) => setFormData(prev => ({ ...prev, tanggalSelesaiPendataan: date }))}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* PPL & PML Allocation */}
            <Card>
              <CardHeader>
                <CardTitle>Alokasi PPL & PML</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.pplAllocations.map((ppl, index) => (
                  <div key={ppl.id} className="p-4 border rounded-lg space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">PPL {index + 1}</h4>
                      {formData.pplAllocations.length > 1 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removePPL(ppl.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Nama PPL *</Label>
                        <Input
                          value={ppl.namaPPL}
                          onChange={(e) => updatePPL(ppl.id, 'namaPPL', e.target.value)}
                          placeholder="Nama PPL"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Beban Kerja *</Label>
                        <Input
                          type="number"
                          value={ppl.bebanKerja}
                          onChange={(e) => updatePPL(ppl.id, 'bebanKerja', e.target.value)}
                          placeholder="Beban kerja"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Satuan Beban Kerja</Label>
                        <Input
                          value={ppl.satuanBebanKerja}
                          onChange={(e) => updatePPL(ppl.id, 'satuanBebanKerja', e.target.value)}
                          placeholder="Hari/Bulan/Tahun"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Besaran Honor (Rp) *</Label>
                        <Input
                          type="number"
                          value={ppl.besaranHonor}
                          onChange={(e) => updatePPL(ppl.id, 'besaranHonor', e.target.value)}
                          placeholder="Honor dalam rupiah"
                        />
                      </div>
                      
                      <div className="space-y-2 md:col-span-2">
                        <Label>Nama PML *</Label>
                        <Input
                          value={ppl.namaPML}
                          onChange={(e) => updatePPL(ppl.id, 'namaPML', e.target.value)}
                          placeholder="Nama PML"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                <Button
                  variant="outline"
                  onClick={addPPL}
                  className="w-full border-dashed"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah PPL
                </Button>

                {!validateStep1() && (
                  <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                    <p className="text-sm text-yellow-700">Harap lengkapi semua field yang wajib diisi (*)</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Submit Button */}
        <div className="flex justify-center mt-8">
          <Button
            onClick={handleSubmit}
            disabled={!validateStep1() || !validateStep2() || !validateStep3()}
            className="min-w-48 bg-bps-green-600 hover:bg-bps-green-700"
            size="lg"
          >
            <Save className="w-4 h-4 mr-2" />
            Simpan Perubahan
          </Button>
        </div>

        {/* Success Modal */}
        <SuccessModal
          isOpen={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          onAction={handleSuccessAction}
          title="Kegiatan Berhasil Diperbarui!"
          description={`Perubahan data kegiatan "${formData.namaKegiatan}" telah berhasil disimpan.`}
          actionLabel="Ke Dashboard"
          autoCloseDelay={3000}
        />
      </div>
    </Layout>
  );
}
