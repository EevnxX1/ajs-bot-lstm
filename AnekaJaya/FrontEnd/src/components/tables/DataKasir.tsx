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
import clsx from "clsx";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import * as XLSX from "xlsx";
import Image from "next/image";
import Select from "../form/Select";

const MySwal = withReactContent(Swal);

interface KasirData {
  id: number;
  name: string;
  role: string;
  email: string;
  password: string;
}

export default function DataKasir() {
  const [data, setData] = useState<KasirData[]>([]);
  const [fullData, setFullData] = useState<KasirData[]>([]); // state ini untuk menyimpan data full untuk patokan search data
  const [searchText, setSearchText] = useState(""); // State untuk menyimpan teks pencarian
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const MaxVisiblePages = 5; // Batas maksimal tombol yang ingin ditampilkan (misalnya 5)

  // fetch data Kasir from api
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/data-user`, {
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
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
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
          item.name.toLowerCase().includes(searchText.toLowerCase()) ||
          item.role.toLowerCase().includes(searchText.toLowerCase()) ||
          item.email.toLowerCase().includes(searchText.toLowerCase())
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
    { label: "Name", key: "name" },
    { label: "Role", key: "role" },
    { label: "Email", key: "email" },
  ];

  // 2. Membuat fungsi export data
  const dataUntukEkspor = data.map((order, index) => {
    return {
      // 3. Masukkan data ke dalam array
      no: index + 1,
      name: order.name,
      role: order.role,
      email: order.email,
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
      // Kolom A: Name
      { wch: 30 }, // Lebar 30 karakter
      // Kolom B: Role
      { wch: 20 }, // Lebar 20 karakter
      // Kolom C: Email
      { wch: 30 }, // Lebar 30 karakter
    ];

    ws["!cols"] = wscols;

    // Buat workbook dan tambahkan worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Kasir");

    // Simpan file
    XLSX.writeFile(wb, "data-kasir.xlsx");
  };
  // Membuat fungsi export data

  // membuat modal option action
  const handleAction = (order: KasirData) => {
    MySwal.fire({
      title: "Action",
      text: "Pilih Aksi",
      icon: "question",
      showCancelButton: true,
      showCloseButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Edit",
      cancelButtonText: "Hapus",
      background: "#23272a",
      color: "#fff",
    }).then((result) => {
      if (result.isConfirmed) {
        // Aksi Edit
        handleEdit(order);
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire({
          title: `Apakah Anda yakin Ingin Menghapus user ${order.name}?`,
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
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user/${order.id}`, {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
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
      }
    });
  };

  //  Membuat modal form tambah data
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
      const [name, setName] = useState("");
      const [role, setRole] = useState("");
      const [email, setEmail] = useState("");
      const [password, setPassword] = useState("");

      // Return JSX form create yang akan muncul di modal
      return (
        <div>
          <div className="mb-5 text-left">
            <label>Nama User</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 text-white"
              placeholder="Masukkan Nama User"
            />
          </div>
          {/* Select Kategori dengan fitur search */}
          <div className="mb-5 text-left">
            <label>Pilih Role</label>
            <Select
              options={[
                {
                  value: "admin",
                  label: "Owner",
                },
                {
                  value: "kasir",
                  label: "Kasir",
                },
              ]}
              onChange={(e) => setRole(e)}
              className="mt-1 text-white"
              placeholder="Pilih Role User"
              defaultValue={role}
            />
          </div>
          {/* Select Satuan */}
          <div className="mb-5 text-left">
            <label>Email User</label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 text-white"
              placeholder="Masukkan Email User"
            />
          </div>
          {/* Input Stok */}
          <div className="mb-5 text-left">
            <label>Password</label>
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 text-white"
              placeholder="Masukkan Password User"
            />
          </div>
          {/* Tombol Create dan Batal */}
          <div className="flex justify-end gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={async () => {
                // Validasi: semua field wajib diisi
                if (!name || !role || !email || !password) {
                  Swal.showValidationMessage("Semua field wajib diisi!");
                  return;
                }
                // Kirim update ke API
                const res = await fetch(
                  `${process.env.NEXT_PUBLIC_API_URL}/api/register`,
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                      name: name,
                      email: email,
                      role: role,
                      password: password,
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
                  Swal.showValidationMessage("Gagal Membuat Data user baru!.");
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
      title: "Tambah Data User",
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
        title: "Data User berhasil ditambahkan",
        background: "#23272a",
        color: "#fff",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };
  // handleCreate

  // membuat modal form update data
  // handleEdit
  const handleEdit = async (order: KasirData) => {
    // Ambil token autentikasi dari localStorage
    const token = localStorage.getItem("token") || "";

    // Promise untuk menunggu hasil dari modal edit (apakah user klik Update/Batal)
    let resolvePromise: (value: boolean) => void;
    const modalPromise = new Promise<boolean>((resolve) => {
      resolvePromise = resolve;
    });

    // Komponen form edit yang akan ditampilkan di dalam modal SweetAlert2
    function EditForm() {
      // State lokal untuk setiap input di modal
      const [name, setName] = useState(order.name);
      const [role, setRole] = useState(order.role);
      const [email, setEmail] = useState(order.email);
      const [password, setPassword] = useState("");

      // Return JSX form edit yang akan muncul di modal
      return (
        <div>
          {/* Input Nama Produk */}
          <div className="mb-5 text-left">
            <label>Nama User</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 text-white"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Pilih Role</label>
            <Select
              options={[
                {
                  value: "admin",
                  label: "Owner",
                },
                {
                  value: "kasir",
                  label: "Kasir",
                },
              ]}
              onChange={(e) => setRole(e)}
              className="mt-1 text-white"
              placeholder="Pilih Role User"
              defaultValue={role}
            />
          </div>
          <div className="mb-5 text-left">
            <label>Email</label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 text-white"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Password</label>
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 text-white"
              placeholder="Biarkan kosong jika tidak ganti password"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={async () => {
                // Validasi: semua field wajib diisi
                if (!name || !role || !email) {
                  Swal.showValidationMessage("Semua field wajib diisi!");
                  return;
                }
                // Kirim update ke API
                const res = await fetch(
                  `${process.env.NEXT_PUBLIC_API_URL}/api/user/${order.id}`,
                  {
                    method: "PUT",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                      name: name,
                      role: role,
                      email: email,
                      password: password,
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
      title: "Edit Data User",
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
        title: "Data user berhasil diupdate",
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
          <Button size="sm" onClick={handleCreate}>
            Tambah Data
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[800px]">
            <Table id="tabel-data-kasir">
              {/* Table Header */}
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    No
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Nama Kasir
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Role
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Email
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
                {currentItems.map((order, index) => (
                  <TableRow key={order.id}>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {index + 1}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.name}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.role == "admin" ? "Owner" : "Kasir"}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.email}
                    </TableCell>
                    <TableCell className="mt-2 ml-6 flex items-center justify-start">
                      <button
                        className="text-brand-500 cursor-pointer"
                        onClick={() => handleAction(order)}
                      >
                        <ListIcon />
                      </button>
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
