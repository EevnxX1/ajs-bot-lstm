"use client";

import { useEffect, useState } from "react";
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Input from "../form/input/InputField";
import Image from "next/image";
import clsx from "clsx";
import Button from "../ui/button/Button";
import Link from "next/link";
import { PencilIcon, CloseLineIcon, InfoIcon } from "@/icons";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import * as XLSX from "xlsx";

const MySwal = withReactContent(Swal);

interface Order {
  id: number;
  kode_customer: string;
  nama_customer: string;
  alamat: string;
  kota: string;
  syarat_bayar: string;
  nomor_hp: string;
  nama_kontak: string;
  bank: string;
  nomor_rekening: string;
  saldo_hutang: string;
}

// create handleInput function with modal

// handleCreate
const handleCreate = async () => {
  // Ambil token autentikasi dari localStorage
  const token = localStorage.getItem("token") || "";

  // Promise untuk menunggu hasil dari modal create (apakah user klik Create/Batal)
  let resolvePromise: (value: boolean) => void;
  const modalPromise = new Promise<boolean>((resolve) => {
    resolvePromise = resolve;
  });

  // Komponen form create yang akan ditampilkan di dalam modal SweetAlert2
  function CreateForm() {
    // State lokal untuk setiap input di modal
    const [namaCustomer, setNamaCustomer] = useState("");
    const [alamat, setAlamat] = useState("");
    const [kota, setKota] = useState("");
    const [syaratBayar, setSyaratBayar] = useState("");
    const [telepon, setTelepon] = useState("");
    const [namaKontak, setNamaKontak] = useState("");
    const [bank, setBank] = useState("");
    const [nomorRekening, setNomorRekening] = useState("");
    const [saldoHutang, setSaldoHutang] = useState("");
    // ... tambahkan field lainnya

    // Format Rupiah pada saat penginputan

    function formatRupiah(value: string | number) {
      const numberString = value.toString().replace(/\D/g, "");
      return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // Return JSX form create yang akan muncul di modal
    return (
      <div>
        {/* Input Nama Supplier */}
        <div className="mb-5 text-left">
          <label>Nama Customer</label>
          <Input
            value={namaCustomer}
            onChange={(e) => setNamaCustomer(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Alamat */}
        <div className="mb-5 text-left">
          <label>Alamat</label>
          <Input
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Kota */}
        <div className="mb-5 text-left">
          <label>Kota</label>
          <Input
            value={kota}
            onChange={(e) => setKota(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Syarat Bayar */}
        <div className="mb-5 text-left">
          <label>Syarat Bayar</label>
          <div className="flex w-full items-center gap-x-2">
            <Input
              value={syaratBayar}
              onChange={(e) => setSyaratBayar(e.target.value)}
              className="mt-1 text-white"
            />
            <span>Hari</span>
          </div>
        </div>
        {/* Input Telepon */}
        <div className="mb-5 text-left">
          <label>No. Hp</label>
          <Input
            value={telepon}
            onChange={(e) => setTelepon(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Nama Kontak */}
        <div className="mb-5 text-left">
          <label>Nama Kontak</label>
          <Input
            value={namaKontak}
            onChange={(e) => setNamaKontak(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Bank */}
        <div className="mb-5 text-left">
          <label>Bank</label>
          <Input
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Nomor Rekening */}
        <div className="mb-5 text-left">
          <label>Nomor Rekening</label>
          <Input
            value={nomorRekening}
            onChange={(e) => setNomorRekening(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Saldo Hutang */}
        <div className="mb-5 text-left">
          <label>Saldo Hutang</label>
          <Input
            value={formatRupiah(saldoHutang)}
            onChange={(e) => setSaldoHutang(e.target.value.replace(/\D/g, ""))}
            className="mt-1 text-white"
          />
        </div>
        {/* ... tambahkan field lainnya */}
        {/* Tombol Create dan Batal */}
        <div className="flex justify-end gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={async () => {
              // Validasi: semua field wajib diisi
              if (
                !namaCustomer ||
                !alamat ||
                !telepon ||
                !kota ||
                !syaratBayar ||
                !namaKontak ||
                !bank ||
                !nomorRekening ||
                !saldoHutang
              ) {
                Swal.showValidationMessage("Semua field wajib diisi!");
                return;
              }
              // Kirim create ke API
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/customer`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    nama_customer: namaCustomer,
                    alamat: alamat,
                    kota: kota,
                    syarat_bayar: syaratBayar,
                    nomor_hp: telepon,
                    nama_kontak: namaKontak,
                    bank: bank,
                    nomor_rekening: nomorRekening,
                    saldo_hutang: saldoHutang,
                    // ... tambahkan field lainnya
                  }),
                },
              );
              // Jika create berhasil, resolve promise dan tutup modal
              if (res.ok) {
                resolvePromise(true);
                Swal.close();
              } else {
                Swal.showValidationMessage("Gagal create data");
              }
            }}
          >
            Create
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              // Jika batal, resolve promise dengan false dan tutup modal
              resolvePromise(false);
              Swal.close();
            }}
          >
            Batal
          </Button>
        </div>
      </div>
    );
  }

  // Tampilkan modal SweetAlert2 dengan form create di dalamnya
  await MySwal.fire({
    title: "Create Data Customer",
    html: <CreateForm />,
    showConfirmButton: false,
    showCancelButton: false,
    background: "#23272a",
    color: "#fff",
    didOpen: () => {},
    willClose: () => {},
  });

  // Tunggu hasil dari modal (apakah user klik Create atau Batal)
  const result = await modalPromise;
  if (result) {
    // Jika create sukses, tampilkan notifikasi sukses
    Swal.fire({
      icon: "success",
      title: "Data berhasil dibuat",
      background: "#23272a",
      color: "#fff",
      timer: 2000,
      showConfirmButton: false,
    });
    // Refresh halaman setelah create (setelah 2 detik)
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  }
};
// handleCreate

// handleEdit
const handleEdit = async (order: Order) => {
  // Ambil token autentikasi dari localStorage
  const token = localStorage.getItem("token");

  // Promise untuk menunggu hasil dari modal edit (apakah user klik Update/Batal)
  let resolvePromise: (value: boolean) => void;
  const modalPromise = new Promise<boolean>((resolve) => {
    resolvePromise = resolve;
  });

  // Komponen form edit yang akan ditampilkan di dalam modal SweetAlert2
  function EditForm() {
    // State lokal untuk setiap input di modal
    const [namaCustomer, setNamaCustomer] = useState(order.nama_customer);
    const [alamat, setAlamat] = useState(order.alamat);
    const [kota, setKota] = useState(order.kota);
    const [syaratBayar, setSyaratBayar] = useState(order.syarat_bayar);
    const [telepon, setTelepon] = useState(order.nomor_hp);
    const [namaKontak, setNamaKontak] = useState(order.nama_kontak);
    const [bank, setBank] = useState(order.bank);
    const [nomorRekening, setNomorRekening] = useState(order.nomor_rekening);
    const [saldoHutang, setSaldoHutang] = useState(order.saldo_hutang);

    // Fungsi untuk format angka ke format rupiah (ribuan)
    function formatRupiah(value: string | number) {
      const numberString = value.toString().replace(/\D/g, "");
      return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // Return JSX form edit yang akan muncul di modal
    return (
      <div>
        {/* Input Nama Supplier */}
        <div className="mb-5 text-left">
          <label>Nama Customer</label>
          <Input
            value={namaCustomer}
            onChange={(e) => setNamaCustomer(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Alamat */}
        <div className="mb-5 text-left">
          <label>Alamat</label>
          <Input
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Kota */}
        <div className="mb-5 text-left">
          <label>Kota</label>
          <Input
            value={kota}
            onChange={(e) => setKota(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Syarat Bayar */}
        <div className="mb-5 text-left">
          <label>Syarat Bayar</label>
          <div className="flex w-full items-center gap-x-2">
            <Input
              value={syaratBayar}
              onChange={(e) => setSyaratBayar(e.target.value)}
              className="mt-1 text-white"
            />
            <span>Hari</span>
          </div>
        </div>
        {/* Input Telepon */}
        <div className="mb-5 text-left">
          <label>No. Hp</label>
          <Input
            value={telepon}
            onChange={(e) => setTelepon(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Nama Kontak */}
        <div className="mb-5 text-left">
          <label>Nama Kontak</label>
          <Input
            value={namaKontak}
            onChange={(e) => setNamaKontak(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Bank */}
        <div className="mb-5 text-left">
          <label>Bank</label>
          <Input
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Nomor Rekening */}
        <div className="mb-5 text-left">
          <label>Nomor Rekening</label>
          <Input
            value={nomorRekening}
            onChange={(e) => setNomorRekening(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Saldo Hutang */}
        <div className="mb-5 text-left">
          <label>Saldo Hutang</label>
          <Input
            value={formatRupiah(saldoHutang)}
            onChange={(e) => setSaldoHutang(e.target.value.replace(/\D/g, ""))}
            className="mt-1 text-white"
          />
        </div>
        {/* ... tambahkan field lainnya */}
        {/* Tombol Create dan Batal */}
        <div className="flex justify-end gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={async () => {
              // Validasi: semua field wajib diisi
              //   console.log("Kode Supplier:");
              //   console.log("Nama Supplier:", namaSupplier);
              //   console.log("Alamat:", alamat);
              //   console.log("Kota:", kota);
              //   console.log("Syarat Bayar:", syaratBayar);
              //   console.log("Telepon:", telepon);
              //   console.log("Nama Kontak:", namaKontak);
              //   console.log("Bank:", bank);
              //   console.log("Nomor Rekening:", nomorRekening);
              //   console.log("Saldo Hutang:", saldoHutang);
              if (
                !namaCustomer ||
                !alamat ||
                !telepon ||
                !kota ||
                !syaratBayar ||
                !namaKontak ||
                !bank ||
                !nomorRekening ||
                !saldoHutang
              ) {
                Swal.showValidationMessage("Semua field wajib diisi!");
                return;
              }
              // Kirim Update ke API
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/customer/${order.kode_customer}`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    nama_customer: namaCustomer,
                    alamat: alamat,
                    kota: kota,
                    syarat_bayar: syaratBayar,
                    nomor_hp: telepon,
                    nama_kontak: namaKontak,
                    bank: bank,
                    nomor_rekening: nomorRekening,
                    saldo_hutang: saldoHutang,
                    // ... tambahkan field lainnya
                  }),
                },
              );
              // Jika create berhasil, resolve promise dan tutup modal
              if (res.ok) {
                resolvePromise(true);
                Swal.close();
              } else {
                Swal.showValidationMessage("Gagal Update Data!");
              }
            }}
          >
            Update
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              // Jika batal, resolve promise dengan false dan tutup modal
              resolvePromise(false);
              Swal.close();
            }}
          >
            Batal
          </Button>
        </div>
      </div>
    );
  }
  // Tampilkan modal SweetAlert2 dengan form edit di dalamnya
  await MySwal.fire({
    title: "Edit Data Customer",
    html: <EditForm />,
    showConfirmButton: false,
    showCancelButton: false,
    background: "#23272a",
    color: "#fff",
    didOpen: () => {},
    willClose: () => {},
  });

  // Tunggu hasil dari modal (apakah user klik Update atau Batal)
  const result = await modalPromise;
  if (result) {
    // Jika update sukses, tampilkan notifikasi sukses
    Swal.fire({
      icon: "success",
      title: "Data berhasil diupdate",
      background: "#23272a",
      color: "#fff",
      timer: 2000,
      showConfirmButton: false,
    });
    // Refresh halaman setelah update (setelah 2 detik)
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  }
};
// handleEdit

// create handleInput function with modal

export default function DataCustomer() {
  const [currentPage, setCurrentPage] = useState(1);
  const [fullData, setFullData] = useState<Order[]>([]); // state ini untuk menyimpan data full untuk patokan search data
  const [searchText, setSearchText] = useState(""); // State untuk menyimpan teks pencarian
  const itemsPerPage = 10;
  const MaxVisiblePages = 5; // Batas maksimal tombol yang ingin ditampilkan (misalnya 5)
  const [data, setData] = useState<Order[]>([]);

  // fetch data supplier from api
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setData(data);
        setFullData(data);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  // --- Pagination logic ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(data.length / itemsPerPage);

  // FUNGSI BARU: Menghitung rentang halaman yang akan ditampilkan
  const getPaginationRange = () => {
    // Tentukan jumlah tombol yang harus ditampilkan di sekitar halaman saat ini
    const half = Math.floor(MaxVisiblePages / 2);
    let startPage = Math.max(1, currentPage - half);
    let endPage = Math.min(totalPages, currentPage + half);

    // Jika jumlah halaman kurang dari MaxVisiblePages, tampilkan semua
    if (totalPages <= MaxVisiblePages) {
      startPage = 1;
      endPage = totalPages;
    }
    // Jika di awal dan kekurangan tombol di kanan, geser ke kanan
    else if (currentPage <= half) {
      startPage = 1;
      endPage = MaxVisiblePages;
    }
    // Jika di akhir dan kekurangan tombol di kiri, geser ke kiri
    else if (currentPage + half >= totalPages) {
      startPage = totalPages - MaxVisiblePages + 1;
      endPage = totalPages;
    }

    // Buat array dari rentang halaman (misalnya [3, 4, 5, 6, 7])
    const range = [];
    for (let i = startPage; i <= endPage; i++) {
      range.push(i);
    }
    return range;
  };

  const pageRange = getPaginationRange();
  // --- Pagination logic ---

  // Format rupiah
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  // Fungsi untuk melakukan pencarian
  const handleSearch = (e: React.FormEvent) => {
    // matikan fungsi form submit denhgan e.preventDefault();
    e.preventDefault();
    setCurrentPage(1);
    if (searchText == "") {
      setData(fullData);
    } else {
      const filteredData = fullData.filter((item) => {
        return (
          item.kode_customer
            ?.toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.nama_customer
            ?.toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.alamat?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.kota?.toLowerCase().includes(searchText.toLowerCase()) ||
          String(item.syarat_bayar)
            ?.toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.nomor_hp?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.nama_kontak?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.bank?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.nomor_rekening
            ?.toLowerCase()
            .includes(searchText.toLowerCase()) ||
          String(item.saldo_hutang)
            ?.toLowerCase()
            .includes(searchText.toLowerCase())
        );
      });
      setData(filteredData);
    }
    console.log("search: ", searchText);
  };
  // Fungsi untuk melakukan pencarian

  // Membuat fungsi export data
  // 1. Membuat const pada headers
  const headers = [
    { label: "No.", key: "no" },
    { label: "Kode Customer", key: "kode_customer" },
    { label: "Nama Customer", key: "nama_customer" },
    { label: "Alamat", key: "alamat" },
    { label: "Kota", key: "kota" },
    { label: "Syarat Bayar", key: "syarat_bayar" },
    { label: "Nomor HP", key: "nomor_hp" },
    { label: "Nama Kontak", key: "nama_kontak" },
    { label: "Bank", key: "bank" },
    { label: "Nomor Rekening", key: "nomor_rekening" },
    { label: "Saldo Hutang", key: "saldo_hutang" },
  ];

  // 2. Membuat fungsi export data
  const dataUntukEkspor = data.map((order, index) => {
    return {
      // 3. Masukkan data ke dalam array
      no: index + 1,
      kode_customer: order.kode_customer,
      nama_customer: order.nama_customer,
      alamat: order.alamat,
      kota: order.kota,
      syarat_bayar: order.syarat_bayar,
      nomor_hp: order.nomor_hp,
      nama_kontak: order.nama_kontak,
      bank: order.bank,
      nomor_rekening: order.nomor_rekening,
      saldo_hutang: order.saldo_hutang,
    };
  });

  // 4. sekarang membuat export untuk Excel
  const exportToExcel = () => {
    // Siapkan data dalam format array of arrays
    // Baris pertama adalah header
    const dataWithHeaders = [
      headers.map((h) => h.label),
      ...dataUntukEkspor.map((item) => Object.values(item)),
    ];

    // Buat worksheet dari data
    const ws = XLSX.utils.aoa_to_sheet(dataWithHeaders);

    // Atur lebar kolom untuk memberikan "padding"
    const wscols = [
      // Kolom A: Nomer
      { wch: 4 }, // Lebar 4 karakter
      // Kolom B: Kode Customer
      { wch: 20 }, // Lebar 20 karakter
      // Kolom C: Nama Customer
      { wch: 30 }, // Lebar 30 karakter
      // Kolom D: Alamat
      { wch: 30 }, // Lebar 30 karakter
      // Kolom E: Kota
      { wch: 20 }, // Lebar 20 karakter
      // Kolom F: Syarat Bayar
      { wch: 20 }, // Lebar 20 karakter
      // Kolom G: Nomor HP
      { wch: 20 }, // Lebar 20 karakter
      // Kolom H: Nama Kontak
      { wch: 20 }, // Lebar 20 karakter
      // Kolom I: Bank
      { wch: 20 }, // Lebar 20 karakter
      // Kolom J: Nomor Rekening
      { wch: 20 }, // Lebar 20 karakter
      // Kolom K: Saldo Hutang
      { wch: 20 }, // Lebar 20 karakter
    ];

    ws["!cols"] = wscols;

    // Buat workbook dan tambahkan worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Customer");

    // Simpan file
    XLSX.writeFile(wb, "data-customer.xlsx");
  };
  // Membuat fungsi export data
  return (
    <div className="flex flex-col">
      <div className="mb-5 flex justify-between max-[504px]:flex-col max-[504px]:gap-y-3">
        <form onSubmit={handleSearch}>
          <div className="flex gap-x-2">
            <Input
              placeholder="Cari Data"
              className="w-[40%]"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            ></Input>
            <Button size="sm" type="submit">
              Cari
            </Button>
          </div>
        </form>
        <div className="flex gap-x-3 max-[504px]:flex-col max-[504px]:gap-y-3">
          <Button size="sm" onClick={handleCreate}>
            Tambah Customer
          </Button>
          <Button size="sm" onClick={exportToExcel}>
            Export Excel
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[800px]">
            <Table>
              {/* Table Header */}
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    No
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Nama Customer
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Kota
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Nomor Hp
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Saldo Hutang
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-9 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Action
                  </TableCell>
                </TableRow>
              </TableHeader>

              {/* Table Body */}
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {currentItems.map((order, index) => (
                  <TableRow key={order.id}>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {index + 1}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.nama_customer}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.kota}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.nomor_hp}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      Rp. {formatRupiah(order.saldo_hutang)}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      <div className="flex">
                        <button
                          onClick={() => handleEdit(order)}
                          className="mt-1"
                        >
                          <PencilIcon />
                        </button>
                        <span className="mr-[4px] ml-[4px] border border-gray-500"></span>
                        <button
                          className={"cursor-pointer text-red-800"}
                          onClick={() => {
                            Swal.fire({
                              title: `Apakah Anda yakin Ingin Menghapus ${order.nama_customer}?`,
                              text: "Data yang dihapus tidak dapat dikembalikan!",
                              icon: "warning",
                              showCancelButton: true,
                              confirmButtonColor: "#3085d6",
                              cancelButtonColor: "#d33",
                              confirmButtonText: "Ya, hapus!",
                              cancelButtonText: "Batal",
                            }).then((result) => {
                              if (result.isConfirmed) {
                                const token = localStorage.getItem("token");
                                fetch(
                                  `${process.env.NEXT_PUBLIC_API_URL}/api/customer/${order.id}`,
                                  {
                                    method: "DELETE",
                                    headers: {
                                      Authorization: `Bearer ${token}`,
                                    },
                                  },
                                )
                                  .then((response) => {
                                    if (
                                      response.status === 200 ||
                                      response.status === 201
                                    ) {
                                      // Jika penghapusan berhasil, refresh data
                                      setData((prevData) =>
                                        prevData.filter(
                                          (item) => item.id !== order.id,
                                        ),
                                      );
                                      Swal.fire(
                                        "Dihapus!",
                                        "Data berhasil dihapus.",
                                        "success",
                                      );
                                    } else {
                                      Swal.fire(
                                        "Gagal!",
                                        "Terjadi kesalahan saat menghapus data.",
                                        "error",
                                      );
                                    }
                                  })
                                  .catch((error) => {
                                    console.error(
                                      "Error deleting data:",
                                      error,
                                    );
                                    Swal.fire(
                                      "Gagal!",
                                      "Terjadi kesalahan saat menghapus data.",
                                      "error",
                                    );
                                  });
                              }
                            });
                          }}
                        >
                          <CloseLineIcon />
                        </button>
                        <span className="mr-[4px] ml-[4px] border border-gray-500"></span>
                        <Link
                          href={`/customer/detail?id_customer=${order.id}`}
                          className="mt-2"
                        >
                          <button
                            className={
                              "text-brand-500 scale-[83%] cursor-pointer"
                            }
                          >
                            <InfoIcon />
                          </button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <div className="dark:bg-brand-500 mt-5 flex cursor-none items-center self-center rounded-xl bg-white text-black dark:text-white">
        <button
          className="flex h-10 w-12 cursor-pointer items-center justify-center disabled:opacity-50"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          <Image
            src={"/assets/__.png"}
            alt="arrow left"
            width={50}
            height={50}
            className="w-3"
          ></Image>
        </button>
        {pageRange.map(
          (
            pageNumber, // Ganti dengan array pageRange
          ) => (
            <button
              key={pageNumber} // Gunakan pageNumber sebagai key
              className={clsx(
                "flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15",
                currentPage === pageNumber ? "bg-blue-500 text-white" : "", // Bandingkan dengan pageNumber
              )}
              onClick={() => setCurrentPage(pageNumber)}
            >
              <p>{pageNumber}</p>
            </button>
          ),
        )}
        <button
          className="flex h-10 w-12 cursor-pointer items-center justify-center disabled:opacity-50"
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages}
        >
          <Image
            src={"/assets/__.png"}
            alt="arrow left"
            width={50}
            height={50}
            className="w-3 rotate-180"
          ></Image>
        </button>
      </div>
    </div>
  );
}
