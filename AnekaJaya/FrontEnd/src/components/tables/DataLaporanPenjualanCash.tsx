"use client";
import React, { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { ListIcon } from "@/icons";
import Image from "next/image";
import clsx from "clsx";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import * as XLSX from "xlsx";
import Link from "next/link";
import DatePicker from "../form/date-picker";
import SearchableSelect from "../form/SearchableSelect";

const MySwal = withReactContent(Swal);

interface Order {
  id: number;
  kode_pembelian: string;
  tanggal: string;
  total_harga: string;
  total_bayar: string;
  items: {
    id: number;
    kode_produk: string;
    harga: number;
    qty: number;
    diskon: number;
    produk: {
      nama_produk: string;
      harga_customer: number;
    };
  }[];
}

// modal detail barang yang di beli
const handleProduk = (order: Order) => {
  // format rupiah
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  MySwal.fire({
    background: "#23272a",
    color: "#fff",
    backdrop: "rgba(0, 0, 0, 0.5)",
    theme: "dark",
    html: (
      <div className="flex w-full flex-col">
        <div className="mb-5 flex flex-col items-start gap-y-1">
          <h1 className="text-3xl">Detail Penjualan Cash</h1>
          <p>Informasi detail produk yang dibeli</p>
        </div>
        {order.items.map((item) => (
          <section
            key={item.id}
            className="mb-5 flex w-full flex-col gap-y-1 rounded-2xl bg-black/50 p-5"
          >
            <div className="mb-5 flex border-b border-b-gray-600 py-4">
              <h1 className="text-2xl">{item.produk.nama_produk}</h1>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Kode Produk</h2>
              <p>{item.kode_produk}</p>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Nama Produk</h2>
              <p>{item.produk.nama_produk}</p>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Harga</h2>
              <p>Rp. {formatRupiah(item.harga)}</p>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Diskon</h2>
              <p>Rp. {formatRupiah(item?.diskon ? item.diskon : 0)}</p>
            </div>
            <div className="mb-3 flex w-full items-center justify-between">
              <h2>Qty</h2>
              <p>{item.qty}</p>
            </div>
          </section>
        ))}
      </div>
    ),
    showCloseButton: true,
  });
};

// modal detail barang yang di beli

export default function DataLaporanPenjualanCash() {
  const [data, setData] = useState<Order[]>([]);
  const [fullData, setFullData] = useState<Order[]>([]); // state ini untuk menyimpan data full untuk patokan search data
  const [searchText, setSearchText] = useState(""); // State untuk menyimpan teks pencarian
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const MaxVisiblePages = 5; // Batas maksimal tombol yang ingin ditampilkan (misalnya 5)

  // fetch data penjualan cash
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pembelian-tunai`, {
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

  // Format Rupiah function
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  // Format Rupiah function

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
          item.kode_pembelian
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.tanggal.toLowerCase().includes(searchText.toLowerCase()) ||
          String(item.total_harga)
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          String(item.total_bayar)
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.items.some((item) =>
            item.produk.nama_produk
              .toLowerCase()
              .includes(searchText.toLowerCase()),
          )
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
    { label: "Kode Pembelian", key: "kode_pembelian" },
    { label: "Tanggal", key: "tanggal" },
    { label: "Total Harga", key: "total_harga" },
    { label: "Total Bayar", key: "total_bayar" },
  ];

  // 2. Membuat fungsi export data
  const dataUntukEkspor = data.map((order, index) => {
    return {
      // 3. Masukkan data ke dalam array
      no: index + 1,
      kode_pembelian: order.kode_pembelian,
      tanggal: order.tanggal,
      total_harga: order.total_harga,
      total_bayar: order?.total_bayar
        ? order.total_bayar
        : "Total bayar tidak ditemukan",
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
      // Kolom A: Kode Pembelian (label, tanggal, dll.)
      { wch: 20 }, // Lebar 20 karakter
      // Kolom B: Tanggal
      { wch: 15 }, // Lebar 15 karakter
      // Kolom C: Total Harga
      { wch: 15 }, // Lebar 20 karakter
      // Kolom D: Total Bayar
      { wch: 15 }, // Lebar 20 karakter
    ];

    ws["!cols"] = wscols;

    // Buat workbook dan tambahkan worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Penjualan");

    // Simpan file
    XLSX.writeFile(wb, "data-penjualan-cash.xlsx");
  };
  // Membuat fungsi export data

  const handleAction = (order: Order) => {
    // buat modal untuk action detail, print, edit, delete

    function ActionOption() {
      return (
        <section className="flex flex-wrap justify-center gap-2">
          <Button
            size="sm"
            onClick={() => handleProduk(order)}
            className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 text-white"
          >
            Detail
          </Button>
          <Link
            href={`../cetak_invoice?kode_invoice=${order.kode_pembelian}`}
            target="_blank"
          >
            <Button
              size="sm"
              className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 text-white"
            >
              Cetak Invoice
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={() => handleEdit(order)}
            className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 text-white"
          >
            Edit
          </Button>
          <Button
            size="sm"
            onClick={() => handleDelete(order)}
            className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 text-white"
          >
            Hapus Data
          </Button>
        </section>
      );
    }

    MySwal.fire({
      title: "Action",
      text: "Pilih Aksi",
      icon: "question",
      showConfirmButton: false,
      showCloseButton: true,
      html: <ActionOption />,
      background: "#23272a",
      color: "#fff",
    });
  };

  // handleDelete
  const handleDelete = async (order: Order) => {
    Swal.fire({
      title: `Apakah Anda yakin Ingin Menghapus pembelian ${order.kode_pembelian}?`,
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
          `${process.env.NEXT_PUBLIC_API_URL}/api/pembelian-tunai/${order.kode_pembelian}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )
          .then((response) => {
            if (response.status === 200 || response.status === 201) {
              // Jika penghapusan berhasil, refresh data
              setData((prevData) =>
                prevData.filter((item) => item.id !== order.id),
              );
              Swal.fire("Dihapus!", "Data berhasil dihapus.", "success");
            } else {
              Swal.fire(
                "Gagal!",
                "Terjadi kesalahan saat menghapus data.",
                "error",
              );
            }
          })
          .catch((error) => {
            console.error("Error deleting data:", error);
            Swal.fire(
              "Gagal!",
              "Terjadi kesalahan saat menghapus data.",
              "error",
            );
          });
      }
    });
  };
  // handleDelete

  // handleEdit
  const handleEdit = async (order: Order) => {
    const token = localStorage.getItem("token") || "";

    // 1. Fetch data produk untuk pilihan di SearchableSelect
    async function fetchProdukOptions(token: string) {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/produk`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      return (data || []).map(
        (item: {
          kode_produk: string;
          nama_produk: string;
          harga_customer: number;
        }) => ({
          value: item.kode_produk,
          label: item.nama_produk,
          price: item.harga_customer, // Kita simpan harga di sini
        }),
      );
    }

    const produkOptions = await fetchProdukOptions(token);

    // Helper untuk format rupiah di tampilan
    const formatRupiah = (angka: number) => {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(angka);
    };

    function formatRupiah2(value: string | number) {
      const numberString = value.toString().replace(/\D/g, "");
      return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    function EditForm() {
      // State Utama Transaksi
      const [dataPembelian, setDataPembelian] = useState({
        tanggal: order.tanggal,
        items: order.items.map((item) => ({
          kode_produk: item.kode_produk,
          qty: item.qty,
          diskon: item.diskon || 0,
          harga_satuan: item.harga || 0, // Harga asli produk
        })),
      });
      const [bayar, setBayar] = useState(Number(order.total_bayar) || 0);

      // --- LOGIKA PERHITUNGAN ---

      // 1. Hitung Subtotal per baris & Total Seluruhnya
      const hitungTotalSeluruhnya = () => {
        return dataPembelian.items.reduce((acc, item) => {
          const totalPerItem =
            (item.harga_satuan - item.diskon) * (!item.qty ? 0 : item.qty);
          return acc + totalPerItem;
        }, 0);
      };
      const totalHargaSemua = hitungTotalSeluruhnya();
      const kembalian = bayar - totalHargaSemua;

      // --- LOGIKA ACTION ---

      const handleItemChange = (
        index: number,
        field: string,
        value: string | number,
      ) => {
        const newItems = [...dataPembelian.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setDataPembelian({ ...dataPembelian, items: newItems });
      };

      const tambahProduk = () => {
        setDataPembelian({
          ...dataPembelian,
          items: [
            ...dataPembelian.items,
            { kode_produk: "", qty: 1, diskon: 0, harga_satuan: 0 },
          ],
        });
      };

      const hapusProduk = (index: number) => {
        const newItems = dataPembelian.items.filter((_, i) => i !== index);
        setDataPembelian({ ...dataPembelian, items: newItems });
      };

      const handleSimpan = async () => {
        console.log("Menyimpan data:", dataPembelian, "Total Bayar:", bayar);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/pembelian-tunai/${order.kode_pembelian}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              tanggal: dataPembelian.tanggal,
              items: dataPembelian.items.map((item) => ({
                kode_produk: item.kode_produk,
                harga: item.harga_satuan,
                qty: item.qty,
                diskon: item.diskon,
              })),
              total_bayar: bayar,
            }),
          },
        );

        if (res.ok) {
          Swal.fire("Berhasil", "Data diperbarui", "success").then(() =>
            window.location.reload(),
          );
        } else {
          // jika gagal message dari backend di sampaikan di sini
          const errorData = await res.json();
          Swal.showValidationMessage(`Gagal menyimpan: ${errorData.message}`);
        }
      };

      return (
        <div className="p-2 text-left text-white">
          {/* Tanggal */}
          <div className="mb-4">
            <label className="text-sm">Tanggal Transaksi</label>
            <DatePicker
              id="tanggal"
              className="mt-1 w-full rounded border border-gray-700 bg-gray-800 p-2 text-white"
              placeholder="Pilih Tanggal Transaksi"
              defaultDate={dataPembelian.tanggal}
              onChange={(dates, currentDateString) => {
                setDataPembelian({
                  ...dataPembelian,
                  tanggal: currentDateString,
                });
              }}
            />
          </div>

          <hr className="mb-4 border-gray-700" />

          {/* List Produk */}
          <div className="mb-4 max-h-60 overflow-y-auto rounded border border-gray-800 p-2">
            {dataPembelian.items.map((item, index) => {
              const defaultQty = !item.qty ? 0 : item.qty;
              const currentSubtotal =
                (item.harga_satuan - item.diskon) * defaultQty;
              return (
                <div
                  key={index}
                  className="relative mb-3 rounded-lg border-l-4 border-blue-500 bg-gray-800 p-3 pt-6"
                >
                  <button
                    onClick={() => hapusProduk(index)}
                    className="absolute top-3 right-2 rounded border border-red-500 px-2 py-1 text-xs font-bold text-red-500 hover:bg-red-500 hover:text-white"
                  >
                    Hapus
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <label className="text-[10px] text-gray-400">
                        Pilih Produk
                      </label>
                      <SearchableSelect
                        options={produkOptions}
                        defaultValue={
                          produkOptions.find(
                            (opt: {
                              value: string;
                              label: string;
                              price: number;
                            }) => opt.value === item.kode_produk,
                          )?.value
                        }
                        onChange={(e) => {
                          // 1. Cari dulu data produknya
                          const produkTerpilih = produkOptions.find(
                            (opt: {
                              value: string;
                              label: string;
                              price: number;
                            }) => opt.value === e,
                          );
                          const hargaBaru = produkTerpilih?.price || 0;

                          // 2. Update sekaligus dalam satu fungsi agar tidak tertimpa
                          const newItems = [...dataPembelian.items];
                          newItems[index] = {
                            ...newItems[index],
                            kode_produk: e, // Update kodenya
                            harga_satuan: hargaBaru, // Update harganya
                          };

                          // 3. Simpan ke state satu kali saja
                          setDataPembelian({
                            ...dataPembelian,
                            items: newItems,
                          });
                        }}
                        classDropdown="bg-gray-900 text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-gray-400">
                        Harga Satuan
                      </label>
                      <input
                        value={formatRupiah(item.harga_satuan)}
                        type="text"
                        className="w-full rounded bg-gray-700 p-2 text-xs"
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "harga_satuan",
                            parseInt(e.target.value.replace(/\D/g, "")) || 0,
                          )
                        }
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-gray-400">Qty</label>
                      <input
                        type="number"
                        value={item.qty}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "qty",
                            parseInt(e.target.value),
                          )
                        }
                        className="w-full rounded bg-gray-700 p-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-gray-400">
                        Diskon (Rp)
                      </label>
                      <input
                        id="diskon"
                        type="text"
                        value={formatRupiah2(String(item.diskon))}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            "diskon",
                            parseInt(e.target.value.replace(/\D/g, "")) || 0,
                          )
                        }
                        className="w-full rounded bg-gray-700 p-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-gray-400">
                        Subtotal
                      </label>
                      <input
                        disabled
                        value={formatRupiah(currentSubtotal)}
                        className="w-full rounded bg-blue-900/30 p-2 text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={tambahProduk}
            className="mb-4 w-full rounded bg-blue-600 p-2 text-sm hover:bg-blue-700"
          >
            + Tambah Produk
          </button>

          {/* Ringkasan Pembayaran */}
          <div className="space-y-2 rounded-lg border border-gray-700 bg-gray-900 p-3">
            <div className="flex justify-between">
              <span className="text-sm">Total Harga Seluruh:</span>
              <span className="font-bold text-blue-400">
                {formatRupiah(totalHargaSemua)}
              </span>
            </div>
            <div>
              <label className="text-xs text-gray-400">
                Total Bayar (Input Cash)
              </label>
              <div className="flex items-center gap-x-2">
                <span className="w-[35px] text-xl">Rp. </span>
                <input
                  type="text"
                  value={formatRupiah2(bayar)}
                  onChange={(e) =>
                    setBayar(parseInt(e.target.value.replace(/\D/g, "")) || 0)
                  }
                  className="mt-1 w-full rounded border border-green-700 bg-gray-800 p-2"
                />
              </div>
            </div>
            <div className="flex justify-between border-t border-gray-700 pt-2">
              <span className="text-sm">Kembalian:</span>
              <span
                className={`font-bold ${kembalian < 0 ? "text-red-500" : "text-green-500"}`}
              >
                {formatRupiah(kembalian)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              onClick={handleSimpan}
              className="flex-1 rounded bg-green-600 p-2 font-bold"
            >
              Update & Simpan
            </button>
            <button
              onClick={() => Swal.close()}
              className="flex-1 rounded bg-gray-700 p-2"
            >
              Batal
            </button>
          </div>
        </div>
      );
    }

    // Menampilkan SweetAlert
    await MySwal.fire({
      title: "Edit Transaksi Penjualan",
      html: <EditForm />,
      showConfirmButton: false,
      background: "#23272a",
      color: "#fff",
      width: "500px",
    });
  };
  // handleEdit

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
        <div className="flex gap-x-2">
          {/* Tombol Export */}
          <Button size="sm" onClick={exportToExcel}>
            Export Excel
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[800px]">
            <Table id="tabel-data-penjualan-cash">
              {/* Table Header */}
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Kode Pembelian
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Tanggal
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Total Harga
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Total Bayar
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Action
                  </TableCell>
                </TableRow>
              </TableHeader>

              {/* Table Body */}
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {currentItems.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.kode_pembelian}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.tanggal}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      Rp. {formatRupiah(order.total_harga)}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.total_bayar == null
                        ? "total bayar tidak ditemukan"
                        : `Rp. ${formatRupiah(order.total_bayar)}`}
                    </TableCell>
                    <TableCell className="mt-2 ml-6 flex items-center justify-start">
                      <button
                        className="text-brand-500 cursor-pointer"
                        onClick={() => handleAction(order)}
                      >
                        <ListIcon />
                      </button>
                    </TableCell>
                    {/* <div className="mt-2 flex pl-2">
                      <button
                        onClick={() => handleProduk(order)}
                        className={
                          "text-brand-500 mb-1 scale-[85%] cursor-pointer"
                        }
                      >
                        <InfoIcon />
                      </button>
                      <span className="mr-[4px] ml-[3px] border border-gray-500"></span>
                      <Link
                        href={`../cetak_invoice?kode_invoice=${order.kode_pembelian}`}
                        target="_blank"
                      >
                        <button
                          title="Detail Pembayaran"
                          className={
                            "text-brand-500 scale-[85%] cursor-pointer"
                          }
                        >
                          <FileIcon />
                        </button>
                      </Link>
                    </div> */}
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
