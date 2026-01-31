"use client";
import { useState, useEffect } from "react";
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Input from "../form/input/InputField";
import TextArea from "../form/input/TextArea";
import SearchableSelect from "@/components/form/SearchableSelect";
import Select from "../form/Select";
import Image from "next/image";
import clsx from "clsx";
import Button from "../ui/button/Button";
import Link from "next/link";
import { PencilIcon } from "@/icons";
import { CloseLineIcon, FileIcon } from "@/icons";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import * as XLSX from "xlsx";

const MySwal = withReactContent(Swal);

interface Order {
  id: number;
  kode_produk: string;
  nama_produk: string;
  kode_kategori: string;
  satuan: string;
  stok: string;
  harga_customer: string;
  harga_suplier: string;
}

interface Kategori {
  kode_kategori: string;
  nama_kategori: string;
}

// Fetch kategori options for Select
async function fetchKategoriOptions(token: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/kategori`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  return (data || []).map((item: Kategori) => ({
    value: item.kode_kategori,
    label: item.nama_kategori,
  }));
}
// Fetch kategori options for Select

// Fetch stok Barang options for Select
async function fetchBarangOptions(token: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/produk`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  return (data || []).map(
    (item: { kode_produk: string; nama_produk: string }) => ({
      value: item.kode_produk,
      label: item.nama_produk,
    }),
  );
}
// Fetch stok Barang options for Select

// handleCreate
const handleKoreksi = async () => {
  // Ambil token autentikasi dari localStorage
  const token = localStorage.getItem("token") || "";
  // Ambil daftar kategori dari API untuk select barang
  const BarangOptions = await fetchBarangOptions(token);

  // Promise untuk menunggu hasil dari modal create (apakah user klik Create/Batal)
  let resolvePromise: (value: boolean) => void;
  const modalPromise = new Promise<boolean>((resolve) => {
    resolvePromise = resolve;
  });

  // Komponen form create yang akan ditampilkan di dalam modal SweetAlert2
  function CreateForm() {
    // State lokal untuk setiap input di modal
    const [kodeProduk, setKodeProduk] = useState("");
    const [qty, setQty] = useState("");
    const [tipe, setTipe] = useState("");
    const [keterangan, setKeterangan] = useState("");
    const [referensi, setReferensi] = useState("");

    // Return JSX form create yang akan muncul di modal
    return (
      <div>
        {/* Select Kategori dengan fitur search */}
        <div className="mb-5 text-left">
          <label>Nama Barang</label>
          <SearchableSelect
            options={BarangOptions}
            onChange={(val) => setKodeProduk(val)}
            className="mt-1"
            classDropdown="bg-gray-900 text-white"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Jumlah</label>
          <Input
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukkan Stok"
            type="number"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Tipe</label>
          <Select
            options={[
              {
                value: "lebih",
                label:
                  "Lebih - stok gudang lebih banyak di bandingkan dengan data",
              },
              {
                value: "kurang",
                label: "Kurang - stok gudang kurang di bandingkan dengan data",
              },
            ]}
            onChange={(val) => setTipe(val)}
            className="mt-1 text-white"
            placeholder="Pilih Tipe"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Keterangan</label>
          <TextArea
            value={keterangan}
            placeholder="Keterangan"
            onChange={(value) => setKeterangan(value)}
            rows={6}
            className="mt-1 text-white"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Referensi</label>
          <Input
            value={referensi}
            onChange={(e) => setReferensi(e.target.value)}
            className="mt-1 text-white"
            placeholder="Contoh: Koreksi gudang 20 Sep 2025"
          />
        </div>
        {/* Tombol Create dan Batal */}
        <div className="flex justify-end gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={async () => {
              // Validasi: semua field wajib diisi
              if (!kodeProduk || !qty || !tipe || !keterangan || !referensi) {
                Swal.showValidationMessage("Semua field wajib diisi!");
                return;
              }
              // Kirim update ke API
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/produk/koreksi-stok`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    kode_produk: kodeProduk,
                    qty: qty,
                    tipe: tipe,
                    keterangan: keterangan,
                    referensi: referensi,
                  }),
                },
              );
              // Jika update berhasil, resolve promise dan tutup modal
              if (res.ok) {
                resolvePromise(true);
                Swal.close();
                // setelah 3 detik reload halaman
                setTimeout(() => {
                  window.location.reload();
                }, 2000);
              } else {
                Swal.showValidationMessage("Gagal Simpan data");
              }
            }}
          >
            Simpan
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
    title: "Koreksi Stok Barang",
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
      title: "Data berhasil dikoreksi",
      background: "#23272a",
      color: "#fff",
      timer: 2000,
      showConfirmButton: false,
    });
  }
};
// handleCreate
// handleCreate
const handleCreate = async () => {
  // Ambil token autentikasi dari localStorage
  const token = localStorage.getItem("token") || "";
  // Ambil daftar kategori dari API untuk select kategori
  const kategoriOptions = await fetchKategoriOptions(token);

  // Promise untuk menunggu hasil dari modal create (apakah user klik Create/Batal)
  let resolvePromise: (value: boolean) => void;
  const modalPromise = new Promise<boolean>((resolve) => {
    resolvePromise = resolve;
  });

  // Komponen form create yang akan ditampilkan di dalam modal SweetAlert2
  function CreateForm() {
    // State lokal untuk setiap input di modal
    const [namaProduk, setNamaProduk] = useState("");
    const [kodeKategori, setKodeKategori] = useState("");
    const [satuan, setSatuan] = useState("");
    const [stok, setStok] = useState("");
    const [hargaCustomer, setHargaCustomer] = useState("");
    const [hargaSupplier, setHargaSupplier] = useState("");

    // Format Rupiah pada saat penginputan
    function formatRupiah(value: string | number) {
      const numberString = value.toString().replace(/\D/g, "");
      return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // Return JSX form create yang akan muncul di modal
    return (
      <div>
        <div className="mb-5 text-left">
          <label>Nama Barang</label>
          <Input
            value={namaProduk}
            onChange={(e) => setNamaProduk(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukkan Nama Barang"
          />
        </div>
        {/* Select Kategori dengan fitur search */}
        <div className="mb-5 text-left">
          <label>Kategori</label>
          <SearchableSelect
            options={kategoriOptions}
            defaultValue={kodeKategori}
            onChange={(val) => setKodeKategori(val)}
            className="mt-1"
            classDropdown="bg-gray-900 text-white"
          />
        </div>
        {/* Select Satuan */}
        <div className="mb-5 text-left">
          <label>Satuan</label>
          <Select
            options={[
              { value: "PCS", label: "PCS" },
              { value: "UNIT", label: "UNIT" },
              { value: "RIM", label: "RIM" },
            ]}
            defaultValue={satuan}
            onChange={(val) => setSatuan(val)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Stok */}
        <div className="mb-5 text-left">
          <label>Stok</label>
          <Input
            value={stok}
            onChange={(e) => setStok(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukkan Stok"
          />
        </div>
        {/* Input Harga Customer dengan format rupiah */}
        <div className="mb-5 text-left">
          <label>Harga Customer</label>
          <Input
            value={formatRupiah(hargaCustomer)}
            onChange={(e) =>
              setHargaCustomer(e.target.value.replace(/\D/g, ""))
            }
            className="mt-1 text-white"
            placeholder="Masukkan Nominal Harga Customer"
          />
        </div>
        {/* Input Harga Supplier dengan format rupiah */}
        <div className="mb-5 text-left">
          <label>Harga Supplier</label>
          <Input
            value={formatRupiah(hargaSupplier)}
            onChange={(e) =>
              setHargaSupplier(e.target.value.replace(/\D/g, ""))
            }
            className="mt-1 text-white"
            placeholder="Masukkan Nominal Harga Supplier"
          />
        </div>
        {/* Tombol Create dan Batal */}
        <div className="flex justify-end gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={async () => {
              // Validasi: semua field wajib diisi
              if (
                !namaProduk &&
                !kodeKategori &&
                !satuan &&
                !stok &&
                !hargaCustomer &&
                !hargaSupplier
              ) {
                Swal.showValidationMessage("Semua field wajib diisi!");
                return;
              }
              // Kirim update ke API
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/produk`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    nama_produk: namaProduk,
                    kode_kategori: kodeKategori,
                    satuan,
                    stok,
                    harga_customer: hargaCustomer,
                    harga_suplier: hargaSupplier,
                  }),
                },
              );
              // Jika update berhasil, resolve promise dan tutup modal
              if (res.ok) {
                resolvePromise(true);
                Swal.close();
                // setelah 3 detik reload halaman
                setTimeout(() => {
                  window.location.reload();
                }, 2000);
              } else {
                Swal.showValidationMessage("Gagal Simpan data");
              }
            }}
          >
            Simpan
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
    title: "Tambah Data Stok Barang",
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
      title: "Data berhasil ditambahkan",
      background: "#23272a",
      color: "#fff",
      timer: 2000,
      showConfirmButton: false,
    });
  }
};
// handleCreate

// handleEdit
const handleEdit = async (order: Order) => {
  // Ambil token autentikasi dari localStorage
  const token = localStorage.getItem("token") || "";
  // Ambil daftar kategori dari API untuk select kategori
  const kategoriOptions = await fetchKategoriOptions(token);

  // Promise untuk menunggu hasil dari modal edit (apakah user klik Update/Batal)
  let resolvePromise: (value: boolean) => void;
  const modalPromise = new Promise<boolean>((resolve) => {
    resolvePromise = resolve;
  });

  // Komponen form edit yang akan ditampilkan di dalam modal SweetAlert2
  function EditForm() {
    // State lokal untuk setiap input di modal
    const [namaProduk, setNamaProduk] = useState(order.nama_produk);
    const [kodeKategori, setKodeKategori] = useState(order.kode_kategori);
    const [satuan, setSatuan] = useState(order.satuan);
    const [stok, setStok] = useState(order.stok);
    const [hargaCustomer, setHargaCustomer] = useState(order.harga_customer);
    const [hargaSupplier, setHargaSupplier] = useState(order.harga_suplier);

    // Fungsi untuk format angka ke format rupiah (ribuan)
    function formatRupiah(value: string | number) {
      const numberString = value.toString().replace(/\D/g, "");
      return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // Return JSX form edit yang akan muncul di modal
    return (
      <div>
        {/* Input Nama Produk */}
        <div className="mb-5 text-left">
          <label>Nama Barang</label>
          <Input
            value={namaProduk}
            onChange={(e) => setNamaProduk(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Select Kategori dengan fitur search */}
        <div className="mb-5 text-left">
          <label>Kategori</label>
          <SearchableSelect
            options={kategoriOptions}
            defaultValue={kodeKategori}
            onChange={(val) => setKodeKategori(val)}
            className="mt-1"
            classDropdown="bg-gray-900 text-white"
          />
        </div>
        {/* Select Satuan */}
        <div className="mb-5 text-left">
          <label>Satuan</label>
          <Select
            options={[
              { value: "PCS", label: "PCS" },
              { value: "UNIT", label: "UNIT" },
              { value: "RIM", label: "RIM" },
            ]}
            defaultValue={satuan}
            onChange={(val) => setSatuan(val)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Stok */}
        <div className="mb-5 text-left">
          <label>Stok</label>
          <Input
            value={stok}
            onChange={(e) => setStok(e.target.value)}
            className="mt-1 text-white"
          />
        </div>
        {/* Input Harga Customer dengan format rupiah */}
        <div className="mb-5 text-left">
          <label>Harga Customer</label>
          <Input
            value={formatRupiah(hargaCustomer)}
            onChange={(e) =>
              setHargaCustomer(e.target.value.replace(/\D/g, ""))
            }
            className="mt-1 text-white"
          />
        </div>
        {/* Input Harga Supplier dengan format rupiah */}
        <div className="mb-5 text-left">
          <label>Harga Supplier</label>
          <Input
            value={formatRupiah(hargaSupplier)}
            onChange={(e) =>
              setHargaSupplier(e.target.value.replace(/\D/g, ""))
            }
            className="mt-1 text-white"
          />
        </div>
        {/* Tombol Update dan Batal */}
        <div className="flex justify-end gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={async () => {
              // Validasi: semua field wajib diisi
              if (
                !namaProduk ||
                !kodeKategori ||
                !satuan ||
                !hargaCustomer ||
                !hargaSupplier
              ) {
                Swal.showValidationMessage("Semua field wajib diisi!");
                return;
              }
              // Kirim update ke API
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/produk/${order.id}`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    nama_produk: namaProduk,
                    kode_kategori: kodeKategori,
                    satuan,
                    stok,
                    harga_customer: hargaCustomer,
                    harga_suplier: hargaSupplier,
                  }),
                },
              );
              // Jika update berhasil, resolve promise dan tutup modal
              if (res.ok) {
                resolvePromise(true);
                Swal.close();
              } else {
                Swal.showValidationMessage("Gagal update data");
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
    title: "Edit Data Stok Barang",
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

// handleHistoryPengeluaranPemasukanStok
const handleHistory = (kd_produk: string) => {
  function History() {
    const [data, setData] = useState<
      {
        id: number;
        kode_kartu: string;
        qty: number;
        keterangan: string;
        refrensi: string;
      }[]
    >([]);
    const [note, setNote] = useState("Loading...");
    useEffect(() => {
      fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/produk/${kd_produk}/mutasi-stok`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      )
        .then((res) => res.json())
        .then((data) => setData(data));
    });
    // tunggu 10 detik jika tidak ada respon maka data tidak ditemukan
    useEffect(() => {
      setTimeout(() => {
        if (data.length === 0) {
          setNote("Data tidak ditemukan");
        }
      }, 5000);
    });
    return data.length > 0 ? (
      <div className="flex w-full flex-col">
        <div className="mb-5 flex flex-col items-start gap-y-1">
          <h1 className="text-3xl">Detail History Stok</h1>
          <p>Informasi detail pemasukkan dan pengeluaran stok</p>
        </div>
        {data.map((item) => (
          <section
            key={item.id}
            className="mb-5 flex w-full flex-col gap-y-1 rounded-2xl bg-black/50 p-5"
          >
            <div className="mb-5 flex border-b border-b-gray-600 py-4">
              <h1 className="text-2xl">{item.kode_kartu}</h1>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Jumlah</h2>
              <div className="w-[40%]">
                <p className="text-end">{item.qty} Barang</p>
              </div>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Keterangan</h2>
              <div className="w-[40%]">
                <p className="text-end">{item.keterangan}</p>
              </div>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Refrensi</h2>
              <div className="w-[40%]">
                <p className="text-end">{item.refrensi}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
    ) : (
      <div className="flex w-full flex-col">
        <div className="mb-5 flex flex-col items-start gap-y-1">
          <h1 className="text-3xl">Detail History Stok</h1>
          <p>Informasi detail pemasukkan dan pengeluaran stok</p>
        </div>
        <section className="mb-5 flex w-full flex-col gap-y-1 rounded-2xl bg-black/50 p-5">
          <div className="flex justify-center py-2">
            <h1 className="text-center text-2xl">{note}</h1>
          </div>
        </section>
      </div>
    );
  }

  // Tampilkan modal SweetAlert2 dengan form create di dalamnya
  MySwal.fire({
    html: <History />,
    background: "#23272a",
    color: "#fff",
    backdrop: "rgba(0, 0, 0, 0.5)",
    theme: "dark",
    showCloseButton: true,
  });
};
// handleHistoryPengeluaranPemasukanStok

export default function DataStok() {
  const [data, setData] = useState<Order[]>([]);
  const [fullData, setFullData] = useState<Order[]>([]); // state ini untuk menyimpan data full untuk patokan search data
  const [searchText, setSearchText] = useState(""); // State untuk menyimpan teks pencarian
  const [kategoriList, setKategoriList] = useState<
    { kode_kategori: string; nama_kategori: string }[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalStok, setTotalStok] = useState(0);
  const [totalProduk, setTotalProduk] = useState(0);
  const [totalHarga, setTotalHarga] = useState(0);
  const itemsPerPage = 10;
  const MaxVisiblePages = 5; // Batas maksimal tombol yang ingin ditampilkan (misalnya 5)

  // Format Rupiah function
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  // Format Rupiah function

  // Fetch data produk from API
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/produk`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }) // endpoint dari Laravel
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setFullData(data);
      })
      .catch((err) => console.error(err));
  }, []);
  // fetch data produk from API

  // Fetch kategori list from API
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/kategori`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }) // endpoint dari Laravel
      .then((res) => res.json())
      .then(setKategoriList)
      .catch((err) => console.error(err));
  }, []);
  // Fetch kategori list from API

  // Get nama kategori by kode_kategori
  function getNamaKategori(kode: string) {
    const kategori = kategoriList.find((k) => k.kode_kategori === kode);
    return kategori ? kategori.nama_kategori : kode; // fallback ke kode jika tidak ditemukan
  }
  // Get nama kategori by kode_kategori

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
          item.kode_produk.toLowerCase().includes(searchText.toLowerCase()) ||
          item.nama_produk.toLowerCase().includes(searchText.toLowerCase()) ||
          getNamaKategori(item.kode_kategori)
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.satuan.toLowerCase().includes(searchText.toLowerCase()) ||
          String(item.harga_suplier)
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          String(item.harga_customer)
            .toLowerCase()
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
    { label: "Kode Barang", key: "kode_barang" },
    { label: "Nama Barang", key: "nama_barang" },
    { label: "Jenis", key: "kategori" },
    { label: "Satuan", key: "satuan" },
    { label: "Stok", key: "stok" },
    { label: "Harga Supplier", key: "harga_supplier" },
    { label: "Harga Customer", key: "harga_customer" },
  ];

  // 2. Membuat fungsi export data
  const dataUntukEkspor = data.map((order, index) => {
    return {
      // 3. Masukkan data ke dalam array
      no: index + 1,
      kode_barang: order.kode_produk,
      nama_barang: order.nama_produk,
      kategori: getNamaKategori(order.kode_kategori),
      satuan: order.satuan,
      stok: order.stok,
      harga_supplier: order.harga_suplier,
      harga_customer: order.harga_customer,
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
      { wch: 6 }, // Lebar 4 karakter
      // Kolom B : Kode Barang
      { wch: 20 }, // Lebar 20 karakter
      // Kolom C: Nama Barang
      { wch: 35 }, // Lebar 20 karakter
      // Kolom D: Jenis
      { wch: 20 }, // Lebar 20 karakter
      // Kolom E: Satuan
      { wch: 20 }, // Lebar 20 karakter
      { wch: 10 }, // Lebar 10 karakter
      // Kolom F: Harga Supplier
      { wch: 20 }, // Lebar 20 karakter
      // Kolom G: Harga Customer
      { wch: 20 }, // Lebar 20 karakter
    ];

    ws["!cols"] = wscols;

    // Buat workbook dan tambahkan worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Stok Barang");

    // Simpan file
    XLSX.writeFile(wb, "data-stok-barang.xlsx");
  };
  // Membuat fungsi export data

  // tangkap total seluruh stok, item produk, total seluruh harga sum(total_harga=harga_suplier * stok)
  useEffect(() => {
    const totalStok = data.reduce(
      (total, item) => total + Number(item.stok),
      0,
    );
    const totalHarga = data.reduce(
      (total, item) => total + Number(item.harga_suplier) * Number(item.stok),
      0,
    );
    const totalProduk = data.length;
    setTotalStok(totalStok);
    setTotalHarga(totalHarga);
    setTotalProduk(totalProduk);
  }, [data]);

  return (
    <div className="flex flex-col">
      <div className="mb-5 flex justify-between gap-x-1 max-[768px]:flex-col max-[768px]:gap-y-3">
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
        <div className="flex gap-x-1 max-[504px]:flex-col max-[504px]:gap-y-3">
          <Button
            size="sm"
            className="max-[768px]:w-fit max-[504px]:w-full"
            onClick={exportToExcel}
          >
            Export Excel
          </Button>
          <Button
            size="sm"
            className="max-[768px]:w-fit max-[504px]:w-full"
            onClick={handleKoreksi}
          >
            Koreksi Stok
          </Button>
          <Button
            size="sm"
            className="max-[768px]:w-fit max-[504px]:w-full"
            onClick={handleCreate}
          >
            Tambah Stok
          </Button>
          <Link href={"/stok/AddJenis"}>
            <Button size="sm" className="max-[504px]:w-full">
              Tambah Jenis Barang
            </Button>
          </Link>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[700px]">
            <Table>
              {/* Table Header */}
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Kode Barang
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Nama Barang
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Jenis
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Satuan
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Stok
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Harga Supplier
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Harga Customer
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Total Hrg Beli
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
                {currentItems.map((order) => {
                  const total_harga =
                    Number(order.harga_suplier) * Number(order.stok);
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        {order.kode_produk}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        {order.nama_produk}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        {getNamaKategori(order.kode_kategori)}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        {order.satuan}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        {order.stok}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        Rp. {formatRupiah(order.harga_suplier)}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        Rp. {formatRupiah(order.harga_customer)}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        Rp. {formatRupiah(total_harga)}
                      </TableCell>
                      <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                        <div className="ml-3 flex">
                          <button
                            onClick={() => handleEdit(order)}
                            className=""
                          >
                            <PencilIcon />
                          </button>
                          <span className="mr-[4px] ml-[4px] border border-gray-500"></span>
                          <button
                            className={"cursor-pointer text-red-800"}
                            onClick={() => {
                              Swal.fire({
                                title: `Apakah Anda yakin Ingin Menghapus ${order.nama_produk}?`,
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
                                    `${process.env.NEXT_PUBLIC_API_URL}/api/produk/${order.id}`,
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
                          <button
                            onClick={() => handleHistory(order.kode_produk)}
                            className=""
                          >
                            <FileIcon />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      {/* hitung total item, stok, dan total harga */}
      <div className="mt-3 flex justify-end gap-x-5 max-[500px]:flex-col max-[500px]:items-end max-[500px]:gap-y-2">
        <div className="flex items-center gap-x-2 max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-y-1 max-[500px]:flex-row max-[500px]:items-center dark:text-white">
          <span>Total Produk:</span>
          <div className="rounded-lg bg-white px-4 py-1">
            {formatRupiah(totalProduk)}
          </div>
        </div>
        <div className="flex items-center gap-x-2 max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-y-1 max-[500px]:flex-row max-[500px]:items-center dark:text-white">
          <span>Total Stok:</span>{" "}
          <div className="rounded-lg bg-white px-4 py-1">
            {formatRupiah(totalStok)}
          </div>
        </div>
        <div className="flex items-center gap-x-2 max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-y-1 max-[500px]:flex-row max-[500px]:items-center dark:text-white">
          <span>Total Harga Beli:</span>{" "}
          <div className="rounded-lg bg-white px-4 py-1">
            Rp. {formatRupiah(totalHarga)}
          </div>
        </div>
      </div>
      <div className="dark:bg-brand-500 mt-8 flex cursor-none items-center self-center rounded-xl bg-white text-black dark:text-white">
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
