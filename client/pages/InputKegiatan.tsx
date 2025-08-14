import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import SuccessModal from "@/components/SuccessModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Plus, Trash2, Upload, Download, FileSpreadsheet, Link2, X } from "lucide-react";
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
}

interface FormData {
  namaKegiatan: string;
  ketuaTim: string;
  timKerja: string;
  tipeKegiatan: string;
  pplAllocations: PPLItem[];
  
  // Dates
  tanggalMulaiPelatihan: Date | undefined;
  tanggalSelesaiPelatihan: Date | undefined;
  tanggalMulaiPendataan: Date | undefined;
  tanggalSelesaiPendataan: Date | undefined;
  
  // Documents
  documents: DocumentItem[];
}

export default function InputKegiatan() {
  const navigate = useNavigate();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    namaKegiatan: "",
    ketuaTim: "",
    timKerja: "",
    tipeKegiatan: "",
    pplAllocations: [{ id: "1", namaPPL: "", bebanKerja: "", satuanBebanKerja: "", besaranHonor: "", namaPML: "" }],
    tanggalMulaiPelatihan: undefined,
    tanggalSelesaiPelatihan: undefined,
    tanggalMulaiPendataan: undefined,
    tanggalSelesaiPendataan: undefined,
    documents: []
  });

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
  const addDocumentLink = () => {
    const newDoc: DocumentItem = {
      id: Date.now().toString(),
      nama: "",
      jenis: 'link',
      url: ""
    };
    setFormData(prev => ({
      ...prev,
      documents: [...prev.documents, newDoc]
    }));
  };

  const addDocumentFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const newDoc: DocumentItem = {
        id: Date.now().toString(),
        nama: file.name,
        jenis: 'file',
        file: file
      };
      setFormData(prev => ({
        ...prev,
        documents: [...prev.documents, newDoc]
      }));
    }
    // Reset input
    event.target.value = '';
  };

  const updateDocument = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.map(doc =>
        doc.id === id ? { ...doc, [field]: value } : doc
      )
    }));
  };

  const removeDocument = (id: string) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter(doc => doc.id !== id)
    }));
  };

  // Excel template functions
  const downloadTemplate = () => {
    const headers = ['Nama PPL', 'Beban Kerja', 'Satuan Beban Kerja', 'Besaran Honor (Rp)', 'Nama PML'];
    const csvContent = headers.join(',') + '\n' +
                      'Contoh PPL 1,120,Hari,2400000,Contoh PML 1\n' +
                      'Contoh PPL 2,95,Hari,1900000,Contoh PML 2';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'Template_PPL_PML.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseExcelFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const newPPLItems: PPLItem[] = [];

      for (let i = 1; i < lines.length; i++) {
        const data = lines[i].split(',');
        if (data.length >= 5 && data[0].trim()) {
          newPPLItems.push({
            id: Date.now().toString() + i,
            namaPPL: data[0].trim(),
            bebanKerja: data[1].trim(),
            satuanBebanKerja: data[2].trim(),
            besaranHonor: data[3].trim(),
            namaPML: data[4].trim()
          });
        }
      }

      if (newPPLItems.length > 0) {
        setFormData(prev => ({
          ...prev,
          pplAllocations: newPPLItems
        }));
        alert(`Berhasil memuat ${newPPLItems.length} data PPL/PML dari file Excel!`);
      } else {
        alert('Tidak ada data valid yang ditemukan dalam file!');
      }
    };
    reader.readAsText(file);
  };

  const handleExcelUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        parseExcelFile(file);
      } else {
        alert('Silakan upload file CSV. Gunakan template yang telah disediakan.');
      }
    }
    event.target.value = '';
  };

  // Validation
  const validateForm = () => {
    return formData.namaKegiatan && 
           formData.ketuaTim && 
           formData.timKerja &&
           formData.tipeKegiatan &&
           formData.tanggalMulaiPelatihan &&
           formData.tanggalSelesaiPelatihan &&
           formData.tanggalMulaiPendataan &&
           formData.tanggalSelesaiPendataan &&
           formData.pplAllocations.some(ppl => ppl.namaPPL && ppl.bebanKerja && ppl.besaranHonor && ppl.namaPML);
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      alert("Harap lengkapi semua field yang wajib diisi!");
      return;
    }

    // Simulate saving activity with initial status "Persiapan"
    const activityData = {
      ...formData,
      status: 'Persiapan',
      createdAt: new Date().toISOString()
    };

    console.log("Saving activity:", activityData);
    setShowSuccessModal(true);
  };

  const handleSuccessAction = () => {
    navigate('/dashboard');
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Input Kegiatan</h1>
          <p className="text-gray-600">Lengkapi semua informasi kegiatan dalam satu halaman</p>
        </div>

        <div className="space-y-8">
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
                <Label htmlFor="tipeKegiatan">Tipe Kegiatan *</Label>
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
            </CardContent>
          </Card>

          {/* Documents Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Dokumen Persiapan
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addDocumentLink}
                    className="flex items-center gap-2"
                  >
                    <Link2 className="w-4 h-4" />
                    Tambah Link Drive
                  </Button>
                  <div className="relative">
                    <input
                      type="file"
                      onChange={addDocumentFile}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      id="doc-upload"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                      asChild
                    >
                      <label htmlFor="doc-upload" className="cursor-pointer">
                        <Upload className="w-4 h-4" />
                        Upload File
                      </label>
                    </Button>
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.documents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>Belum ada dokumen. Tambahkan dokumen atau link drive untuk persiapan kegiatan.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {formData.documents.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          {doc.jenis === 'link' ? (
                            <Link2 className="w-4 h-4 text-blue-600" />
                          ) : (
                            <FileSpreadsheet className="w-4 h-4 text-green-600" />
                          )}
                          <Input
                            placeholder="Nama dokumen"
                            value={doc.nama}
                            onChange={(e) => updateDocument(doc.id, 'nama', e.target.value)}
                            className="flex-1"
                          />
                        </div>
                        {doc.jenis === 'link' && (
                          <Input
                            placeholder="https://drive.google.com/..."
                            value={doc.url || ''}
                            onChange={(e) => updateDocument(doc.id, 'url', e.target.value)}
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
                        onClick={() => removeDocument(doc.id)}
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

          {/* PPL & PML Allocation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Alokasi PPL & PML
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadTemplate}
                    className="flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Download Template
                  </Button>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleExcelUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      id="excel-upload"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                      asChild
                    >
                      <label htmlFor="excel-upload" className="cursor-pointer">
                        <FileSpreadsheet className="w-4 h-4" />
                        Upload Excel/CSV
                      </label>
                    </Button>
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.pplAllocations.map((ppl, index) => (
                <div key={ppl.id} className="p-4 border rounded-lg space-y-4 bg-gray-50">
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
                Tambah PPL Manual
              </Button>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center mt-8">
            <Button
              onClick={handleSubmit}
              disabled={!validateForm()}
              className="min-w-48 bg-bps-green-600 hover:bg-bps-green-700"
              size="lg"
            >
              Simpan Kegiatan
            </Button>
          </div>
        </div>

        {/* Success Modal */}
        <SuccessModal
          isOpen={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          onAction={handleSuccessAction}
          title="Kegiatan Berhasil Disimpan!"
          description={`Kegiatan "${formData.namaKegiatan}" telah berhasil dibuat dengan status Persiapan.`}
          actionLabel="Ke Dashboard"
          autoCloseDelay={3000}
        />
      </div>
    </Layout>
  );
}
