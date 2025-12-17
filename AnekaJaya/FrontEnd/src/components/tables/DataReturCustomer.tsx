"use client";
import React, { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Button from "../ui/button/Button";
import { CloseLineIcon } from "@/icons";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useState } from "react";
import Input from "../form/input/InputField";
import TextArea from "../form/input/TextArea";
import SearchableSelect from "../form/SearchableSelect";
import clsx from "clsx";

const MySwal = withReactContent(Swal);

interface ReturItem {
  kode_produk: string;
  qty: number;
  alasan: string;
}

interface produk {
  kode_produk: string;
  nama_produk: string;
  harga_customer: number;
}

export default function DataReturPenjualan({
  tanggal,
  kodeCustomer,
  namaCustomer,
  catatan,
}: {
  tanggal: string;
  kodeCustomer: string;
  namaCustomer: string;
  catatan: string;
}) {
  // Membuat fungsi Sistem menyimpan data ke data sementara
  // (Sistem data sementara) 1. buat state lokal untuk menyimpan data supplier dan data produk
  const [returPenjualan, setReturPenjualan] = useState({
    tanggal: "",
    kode_customer: "",
    catatan: "",
    items: [] as ReturItem[],
  });
  // (sistem data sementara)

  const [produk, setProduk] = useState<produk[]>([]);

  // jika data dari halaman sebelum sudah terkirim ke sini maka simpan ke data ReturPenjualan
  useEffect(() => {
    setReturPenjualan((prevData) => ({
      ...prevData,
      tanggal: tanggal,
      kode_customer: kodeCustomer,
      catatan: catatan,
    }));
  }, [tanggal, kodeCustomer, catatan]);

  // liat data penjualan items apakah dia bertambah atau tidak
  useEffect(() => {
    console.log("Data Retur Penjualan:", returPenjualan);
  }, [returPenjualan]);

  // handleCreate
  const handleCreate = async () => {
    // Promise untuk menunggu hasil dari modal create (apakah user klik Create/Batal)
    let resolvePromise: (value: boolean) => void;
    const modalPromise = new Promise<boolean>((resolve) => {
      resolvePromise = resolve;
    });

    // Komponen form create yang akan ditampilkan di dalam modal SweetAlert2
    function CreateForm() {
      // State lokal untuk setiap input di modal
      const token = localStorage.getItem("token");
      const [kodeBarang, setKodeBarang] = useState("");
      const [stok, setStok] = useState("");
      const [harga, setHarga] = useState("");
      const [jumlah, setJumlah] = useState("");
      const [totHarga, setTotHarga] = useState("");
      const [alasan, setAlasan] = useState("");

      // Fungsi Fetch option list barang dari API
      const [options, setOptions] = useState<
        {
          value: string;
          label: string;
        }[]
      >([]);

      React.useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/produk`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then((res) => res.json())
          .then((data) => {
            const options = data.map(
              (item: { kode_produk: string; nama_produk: string }) => ({
                value: item.kode_produk,
                label: item.nama_produk,
              }),
            );
            setOptions(options);
          });
      }, [token]);
      // fungsi fetch option list barang dari API

      // Jika User sudah memilih barang, keluarkan data barang itu dari option list
      useEffect(() => {
        const selectedOption = options.find(
          (option) => option.value === kodeBarang,
        );
        if (selectedOption) {
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/produk`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
            .then((res) => res.json())
            .then((data) => {
              const selectedData = data.find(
                (item: { kode_produk: string }) =>
                  item.kode_produk === kodeBarang,
              );
              if (selectedData) {
                setStok(selectedData.stok);
                setHarga(selectedData.harga_customer);
                setStok(selectedData.stok);
              }
            });
        }
      }, [kodeBarang, options, token]);
      // Jika User sudah memilih barang keluarkan data barang itu dari option list

      // jika user mengetik qty, maka kalikan dengan harga barang itu
      useEffect(() => {
        if (jumlah && harga) {
          setTotHarga((parseInt(jumlah) * parseInt(harga)).toString());
        }
      }, [jumlah, harga]);

      // ... tambahkan field lainnya

      // Format Rupiah pada saat penginputan

      function formatRupiah(value: string | number) {
        const numberString = value.toString().replace(/\D/g, "");
        return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      }

      // Fungsi untuk menyimpan data ke data sementara
      const handleAddItem = () => {
        if (kodeBarang && jumlah && alasan) {
          const newItem: ReturItem = {
            kode_produk: kodeBarang,
            qty: parseInt(jumlah),
            alasan: alasan,
          };
          setReturPenjualan((prevData) => ({
            ...prevData,
            items: [...prevData.items, newItem],
          }));
          // Jika create berhasil, resolve promise dengan true dan tutup modal
          resolvePromise(true);
          Swal.close();
        } else {
          // jika belum mengisi semua field, tampilkan pesan error
          Swal.showValidationMessage("Semua field wajib diisi!");
        }
      };

      // Return JSX form create yang akan muncul di modal
      return (
        <div>
          <div className="mb-5 text-left">
            <label>Nama Barang</label>
            <SearchableSelect
              onChange={(e) => setKodeBarang(e)}
              options={options}
              className="mt-1 text-white"
              placeholder="Pilih Barang"
              classDropdown="bg-gray-900 text-white"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Stok Barang Saat Ini</label>
            <Input value={stok} className="mt-1 text-white" disabled />
          </div>
          <div className="mb-5 text-left">
            <label>Harga Barang Satuan</label>
            <Input
              value={formatRupiah(harga)}
              disabled
              className="mt-1 text-white"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Jumlah Barang</label>
            <Input
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              type="number"
              className="mt-1 text-white"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Total Harga</label>
            <Input
              value={formatRupiah(totHarga)}
              disabled
              className="mt-1 text-white"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Alasan</label>
            <TextArea
              value={alasan}
              onChange={(e) => setAlasan(e)}
              className="mt-1 text-white"
              rows={6}
              placeholder="Alasan Retur"
            />
          </div>
          {/* ... tambahkan field lainnya */}
          {/* Tombol Create dan Batal */}
          <div className="flex justify-end gap-2">
            <Button variant="primary" size="sm" onClick={handleAddItem}>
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
      title: "Create Data Retur Item",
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
    }
  };
  // handleCreate

  // tampilkan data produk dari fetch API
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/produk`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then(setProduk)
      .catch((err) => console.error(err));
  }, []);

  // Format Rupiah function
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  // fungsi hapus data sementara
  const handleDelete = (index: number) => {
    Swal.fire({
      title: "Anda yakin ingin menghapus data ini?",
      text: "Data yang telah dihapus tidak dapat dikembalikan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
      background: "#23272a",
      color: "#fff",
    }).then((result) => {
      if (result.isConfirmed) {
        const updatedItems = [...returPenjualan.items];
        updatedItems.splice(index, 1);
        setReturPenjualan((prevData) => ({
          ...prevData,
          items: updatedItems,
        }));
        Swal.fire("Deleted!", "Data berhasil dihapus.", "success");
      }
    });
  };

  // jika supplier dan barang sudah di tentukan maka data bisa langsung disimpan ke fetch api
  const handleSave = () => {
    // apakah data sudah lengkap
    const data = returPenjualan;
    if (data.items.length !== 0) {
      const token = localStorage.getItem("token");
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/retur-customer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })
        .then(async (res) => {
          // Periksa apakah respons berhasil (status 2xx)
          if (res.ok) {
            // Jika berhasil, tampilkan notifikasi sukses
            Swal.fire({
              icon: "success",
              title: "Data Retur berhasil disimpan",
              background: "#23272a",
              color: "#fff",
              timer: 2000,
              showConfirmButton: false,
            }).then(() => {
              window.location.reload();
            });
            return;
          }

          // Jika respons gagal (status 400, 500, dll.), baca body-nya
          const errorData = await res.json();

          // Tampilkan pesan error dari server
          Swal.fire({
            icon: "error",
            title: "Terjadi Kesalahan",
            text: errorData.message || "Gagal menyimpan data.",
            background: "#23272a",
            color: "#fff",
            showConfirmButton: true,
          });
        })
        .catch((err) => {
          console.error(err);
        });
    } else {
      Swal.fire({
        icon: "error",
        title: "Data belum lengkap",
        background: "#23272a",
        color: "#fff",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };
  return (
    <div className="flex flex-col">
      <div
        className={clsx("mb-5 w-full max-[504px]:relative dark:text-white", {
          flex: tanggal && namaCustomer && catatan,
          hidden: !tanggal || !namaCustomer || !catatan,
        })}
      >
        <div className="flex w-full flex-col gap-y-5">
          <div className="flex w-full justify-between max-[504px]:flex-col">
            <h3>
              Tanggal<span className="min-[504px]:hidden">:</span>
            </h3>
            <div className="w-[70%] max-[504px]:w-full">
              <p className="text-start">
                <span className="max-[504px]:hidden">:</span> {tanggal}
              </p>
            </div>
          </div>
          <div className="flex w-full justify-between max-[504px]:flex-col">
            <h3>
              Nama Customer<span className="min-[504px]:hidden">:</span>
            </h3>
            <div className="w-[70%] max-[504px]:w-full">
              <p className="text-start">
                <span className="max-[504px]:hidden">:</span> {namaCustomer}
              </p>
            </div>
          </div>
          <div className="flex w-full justify-between max-[504px]:flex-col">
            <h3>
              Catatan<span className="min-[504px]:hidden">:</span>
            </h3>
            <div className="w-[70%] max-[504px]:w-full">
              <p className="text-start">
                <span className="max-[504px]:hidden">:</span> {catatan}
              </p>
            </div>
          </div>
        </div>
        <Button
          className="h-10 bg-red-600 hover:bg-red-800 max-[504px]:absolute max-[504px]:top-[-67px] max-[504px]:right-0 max-[504px]:h-8 max-[504px]:px-4"
          onClick={() => {
            window.location.reload();
          }}
        >
          X
        </Button>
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
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    No
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Kode Brg
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Nama Barang
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Jumlah
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Total
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-gray-500 dark:text-gray-400"
                  >
                    Alasan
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
                {returPenjualan.items.map((order, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {index + 1}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.kode_produk}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {
                        // menampilkan nama produk dari kode produk
                        produk.find(
                          (item) => item.kode_produk === order.kode_produk,
                        )?.nama_produk
                      }
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.qty}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      Rp.{" "}
                      {
                        // menghitung total harga
                        formatRupiah(
                          order.qty *
                            (produk.find(
                              (item) => item.kode_produk === order.kode_produk,
                            )?.harga_customer || 0),
                        )
                      }
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-gray-500 dark:text-gray-400">
                      {order.alasan}
                    </TableCell>
                    <div className="mt-3 pl-7">
                      <button
                        className={"scale-150 cursor-pointer text-red-800"}
                        onClick={() => handleDelete(index)}
                      >
                        <CloseLineIcon />
                      </button>
                    </div>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between max-[504px]:flex-col max-[504px]:items-start">
        <div className="flex gap-x-5 max-[504px]:order-2 max-[504px]:w-full max-[504px]:flex-col max-[504px]:gap-y-3">
          <Button className="max-[504px]:w-full" onClick={handleCreate}>
            Tambah Barang +
          </Button>
          <Button
            className="hover:bg-green-500 max-[504px]:w-full"
            onClick={() => {
              // apakah user yakin ingin menyimpan data
              Swal.fire({
                title: "Yakin Ingin Simpan Data Retur?",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Ya",
                cancelButtonText: "Tidak",
              }).then((result) => {
                if (result.isConfirmed) {
                  // jika user yakin, maka simpan data
                  handleSave();
                }
              });
            }}
          >
            Simpan Data
          </Button>
        </div>
        <div className="flex gap-x-10 text-gray-400 max-[504px]:order-1 max-[504px]:w-full max-[504px]:flex-col max-[504px]:gap-y-3">
          <div className="flex gap-x-3 max-[504px]:justify-between">
            <p>Jumlah Item</p>
            <div className="rounded-sm border border-white/[0.03] bg-white/[0.03] px-3">
              {
                // menampilkan total jumlah barang
                returPenjualan.items.reduce(
                  (total, item) => total + item.qty,
                  0,
                )
              }
            </div>
          </div>
          <div className="flex gap-x-3 max-[504px]:justify-between">
            <p>Total</p>
            <div className="rounded-sm border border-white/[0.03] bg-white/[0.03] px-3">
              {/* menampilkan total harga yang sudah di hitung qty * harga lalu hitung seluruh total harga barang */}
              Rp.{" "}
              {formatRupiah(
                returPenjualan.items.reduce(
                  (total, item) =>
                    total +
                    item.qty *
                      (produk.find(
                        (items) => items.kode_produk === item.kode_produk,
                      )?.harga_customer || 0),
                  0,
                ),
              )}
            </div>
          </div>
          <div></div>
        </div>
      </div>
    </div>
  );
}
