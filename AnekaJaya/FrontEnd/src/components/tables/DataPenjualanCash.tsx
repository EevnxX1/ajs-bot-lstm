"use client";
import React, { useEffect, useState, useRef } from "react";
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
import Input from "../form/input/InputField";
import SearchableSelect from "../form/SearchableSelect";
import Link from "next/link";
import DatePicker from "../form/date-picker";
import clsx from "clsx";

const MySwal = withReactContent(Swal);

interface PembelianTunai {
  kode_produk: string;
  qty: number;
  diskon: number;
}

interface produk {
  kode_produk: string;
  nama_produk: string;
  harga_customer: number;
}

export default function DataPenjualanCash() {
  // Membuat fungsi Sistem menyimpan data ke data sementara
  // (Sistem data sementara) 1. buat state lokal untuk menyimpan data sejumlah barang
  const [dataPembelian, setDataPembelian] = useState({
    tanggal: "",
    total_bayar: "",
    items: [] as PembelianTunai[],
  });
  // (sistem data sementara)

  //   buat state lokal data produk
  const [produk, setProduk] = useState<produk[]>([]);
  const [totalHarga, setTotalHarga] = useState(0);
  const [totalBayar, setTotalBayar] = useState("");
  const [totalKembalian, setTotalKembalian] = useState(0);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [editTanggal, setEditTanggal] = useState(false);

  //   untuk tanggal kita isi valuenya dengan tanggal saat ini
  useEffect(() => {
    setDataPembelian((prevData) => ({
      ...prevData,
      tanggal: new Date().toISOString().split("T")[0],
    }));
  }, []);

  //   jika user mengetik total bayar maka kita simpan di dataPembelian
  useEffect(() => {
    setDataPembelian((prevData) => ({
      ...prevData,
      total_bayar: totalBayar,
    }));
  }, [totalBayar]);

  // liat data pengeluaran apakah dia bertambah atau tidak
  useEffect(() => {
    console.log("dataPengeluaran:", dataPembelian);
  }, [dataPembelian]);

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
      const [kodeProduk, setKodeProduk] = useState("");
      const [qty, setQty] = useState("0");
      const [diskon, setDiskon] = useState("0");
      const [harga, setHarga] = useState("0");
      const [total, setTotal] = useState("0");
      const token = localStorage.getItem("token");

      // Fungsi Fetch option list barang dari API
      const [options, setOptions] = useState<
        {
          value: string;
          label: string;
        }[]
      >([]);

      useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/produk`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then((res) => res.json())
          .then((data) => {
            const options = data.map((item: produk) => ({
              value: item.kode_produk,
              label: `${item.kode_produk} - ${item.nama_produk}`,
            }));
            setOptions(options);
          });
      }, [token]);

      // Jika User sudah memilih barang, keluarkan data barang itu dari option list
      useEffect(() => {
        const selectedOption = options.find(
          (option) => option.value === kodeProduk,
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
                  item.kode_produk === kodeProduk,
              );
              if (selectedData) {
                setHarga(selectedData.harga_customer.toString());
              }
            });
        }
      }, [kodeProduk, options, token]);
      // Jika User sudah memilih barang keluarkan data barang itu dari option list

      // jika user mengetik qty, maka kalikan dengan harga barang itu
      useEffect(() => {
        if (qty && harga && diskon) {
          const diskonPerbarang = parseInt(harga) - parseInt(diskon);
          const total = parseInt(qty) * diskonPerbarang;
          return setTotal(total.toString());
        }
      }, [qty, harga, diskon]);

      // Format Rupiah pada saat penginputan
      function formatRupiah(value: string | number) {
        const numberString = value.toString().replace(/\D/g, "");
        return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      }

      // Fungsi untuk menyimpan data ke data sementara
      const handleAddItem = () => {
        if (kodeProduk && qty && diskon && harga && total) {
          const newItem: PembelianTunai = {
            kode_produk: kodeProduk,
            qty: parseInt(qty),
            diskon: parseInt(diskon),
          };
          //   Menyimpan data ke data sementara
          setDataPembelian((prevData) => ({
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
            <label>Cari Barang</label>
            <SearchableSelect
              onChange={(e) => setKodeProduk(e)}
              options={options}
              className="mt-1"
              placeholder="Pilih Barang"
              classDropdown="dark:bg-gray-900 bg-gray-950"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Jumlah</label>
            <Input
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="mt-1 text-white"
            />
          </div>
          <div className="mb-5 text-left">
            <label>Diskon</label>
            <div className="flex items-center gap-x-1">
              <Input
                value={formatRupiah(diskon)}
                onChange={(e) => setDiskon(e.target.value.replace(/\D/g, ""))}
                className="mt-1 text-white"
              />
              <span className="text-lg">Per Barang</span>
            </div>
          </div>
          <div className="mb-5 text-left">
            <label>Harga Barang</label>
            <Input
              value={formatRupiah(harga)}
              className="mt-1 text-white"
              disabled
            />
          </div>
          <div className="mb-5 text-left">
            <label>Total Harga</label>
            <Input
              value={formatRupiah(total)}
              className="mt-1 text-white"
              disabled
            />
          </div>
          {/* Tombol Create dan Batal */}
          <div className="flex justify-end gap-2">
            <Button variant="primary" size="sm" onClick={handleAddItem}>
              Tambah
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
    const mode = localStorage.getItem("theme");
    await MySwal.fire({
      title: "Tambah Barang",
      html: <CreateForm />,
      showConfirmButton: false,
      showCancelButton: false,
      background: "#23272a",
      color: "#fff",
      didOpen: (dialog) => {
        // Tambahkan kelas pada elemen kontainer berdasarkan mode yang dipilih
        if (mode === "dark") {
          dialog.classList.add("dark", "bg-gray-400");
        } else {
          dialog.classList.add("bg-white");
        }
      },
      willClose: () => {},
    });

    // Tunggu hasil dari modal (apakah user klik Create atau Batal)
    const result = await modalPromise;
    if (result) {
      // Jika create sukses, tampilkan notifikasi sukses
      Swal.fire({
        icon: "success",
        title: "Barang berhasil ditambahkan",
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
      title: "Anda yakin ingin menghapus Barang ini?",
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
        const updatedItems = [...dataPembelian.items];
        updatedItems.splice(index, 1);
        // hapus data sementara
        setDataPembelian((prevData) => ({
          ...prevData,
          items: updatedItems,
        }));
        Swal.fire("Deleted!", "Barang berhasil dihapus.", "success");
      }
    });
  };

  // jika supplier dan barang sudah di tentukan maka data bisa langsung disimpan ke fetch api
  const handleSave = () => {
    // apakah data sudah lengkap
    const data = dataPembelian;
    if (data.items.length !== 0) {
      console.log("perlihatkan Data: ", data);
      const token = localStorage.getItem("token");
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pembelian-tunai`, {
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
            Swal.fire({
              icon: "success",
              title: "Transaksi berhasil!",
              background: "#23272a",
              color: "#fff",
            }).then((result) => {
              if (result.isConfirmed && linkRef.current) {
                // Jika berhasil, Redirect ke halaman cetak data invoice dengan data invoice sebagai parameter, tampilkan notifikasi sukses
                linkRef.current.click();
                setTimeout(() => {
                  setDataPembelian(() => ({
                    tanggal: new Date().toISOString().split("T")[0],
                    total_bayar: "",
                    items: [],
                  }));
                  setTotalBayar("");
                  setTotalHarga(0);
                  setTotalKembalian(0);
                }, 1500);
              }
            });
            // Hapus 'return;' di sini karena SweetAlert sudah menangani alurnya.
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
        title: "Barang belum lengkap",
        background: "#23272a",
        color: "#fff",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  //   tangkap total harga dari beberapa data yang sudah masuk
  useEffect(() => {
    const totalHarga = dataPembelian.items.reduce(
      (total, items) =>
        total +
        items.qty *
          ((produk.find((item) => item.kode_produk === items.kode_produk)
            ?.harga_customer as number) -
            items.diskon),
      0,
    );
    setTotalHarga(totalHarga);
  }, [dataPembelian.items, produk]);

  //   masukkan total bayar dan kembalian
  useEffect(() => {
    if (totalBayar && totalHarga) {
      const kembalian = Number(totalBayar) - totalHarga;
      if (kembalian > 0) {
        setTotalKembalian(kembalian);
      } else {
        setTotalKembalian(0);
      }
    }
  }, [totalHarga, totalBayar]);
  return (
    <div className="flex flex-col">
      <div className="mb-5 flex justify-between gap-x-5 max-[504px]:mt-[-15px] max-[504px]:flex-col max-[504px]:gap-y-2">
        <Button
          onClick={handleCreate}
          className="h-[50px] px-4 py-2 max-[504px]:order-2"
        >
          Tambah Barang +
        </Button>
        <div className="flex flex-col items-end gap-2 text-black max-[504px]:order-1 max-[504px]:justify-between max-[504px]:gap-x-0 dark:text-gray-400">
          <label className="group order-2 mr-5 flex cursor-pointer items-center gap-x-1 select-none">
            <span className="group-hover:text-brand-400 group-hover:underline">
              Ubah tanggal
            </span>
            <input
              className="accent-brand-500 hover:border-brand-500 dark:hover:border-brand-400 cursor-pointer rounded-full border border-black/20 bg-white/0 text-black dark:border-white/[0.05] dark:bg-white/0 dark:text-gray-400"
              type="checkbox"
              name=""
              id=""
              onChange={(e) => {
                if (e.target.checked) {
                  setEditTanggal(true);
                } else {
                  setEditTanggal(false);
                  setDataPembelian((prevData) => ({
                    ...prevData,
                    tanggal: new Date().toISOString().split("T")[0],
                  }));
                }
              }}
            />
          </label>
          <div className="order-1 flex items-center gap-x-2">
            <label className="text-lg">Tanggal:</label>
            {/* <div className="rounded-sm border border-white/[0.03] bg-white/[0.03] px-3 text-lg max-[504px]:px-0">
            {dataPembelian.tanggal}
          </div> */}
            <DatePicker
              defaultDate={dataPembelian.tanggal}
              id="tanggal"
              onChange={(dates, currentDateString) => {
                setDataPembelian((prevData) => ({
                  ...prevData,
                  tanggal: currentDateString,
                }));
              }}
              className={clsx("", {
                "pointer-events-auto": editTanggal === true,
                "pointer-events-none": editTanggal === false,
              })}
            />
          </div>
        </div>
      </div>
      <div className="mb-5 flex justify-between gap-x-10 rounded-sm border border-black/20 bg-gray-100 px-5 py-5 text-5xl text-gray-400 max-[504px]:text-3xl dark:border-white/[0.03] dark:bg-white/[0.03]">
        <span className="text-black dark:text-gray-400">Total :</span>
        <div className="text-green-500 dark:text-gray-400">
          Rp. {formatRupiah(String(totalHarga))}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-black/20 bg-gray-100 dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[800px]">
            <Table>
              {/* Table Header */}
              <TableHeader className="border-b border-black/20 dark:border-white/[0.05]">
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
                    Harga
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Jumlah
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Diskon
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Sub. Total
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Action
                  </TableCell>
                </TableRow>
              </TableHeader>

              {/* Table Body */}
              {
                // jika data belum ada
                dataPembelian.items.length === 0 ? (
                  <TableBody>
                    <TableRow>
                      <TableCell className="text-center text-black dark:text-gray-400">
                        -
                      </TableCell>
                      <TableCell className="text-center text-black dark:text-gray-400">
                        -
                      </TableCell>
                      <TableCell className="text-center text-black dark:text-gray-400">
                        -
                      </TableCell>
                      <TableCell className="text-center text-black dark:text-gray-400">
                        -
                      </TableCell>
                      <TableCell className="text-center text-black dark:text-gray-400">
                        -
                      </TableCell>
                      <TableCell className="text-center text-black dark:text-gray-400">
                        -
                      </TableCell>
                    </TableRow>
                  </TableBody>
                ) : (
                  // jika data sudah ada
                  <TableBody className="divide-y divide-black/20 dark:divide-white/[0.05]">
                    {dataPembelian.items.map((order, index) => (
                      <TableRow key={index}>
                        <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                          {index + 1}
                        </TableCell>
                        <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                          {order.kode_produk}
                        </TableCell>
                        <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                          {
                            produk.find(
                              (item) => item.kode_produk === order.kode_produk,
                            )?.nama_produk
                          }
                        </TableCell>
                        <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                          Rp.{" "}
                          {formatRupiah(
                            String(
                              produk.find(
                                (item) =>
                                  item.kode_produk === order.kode_produk,
                              )?.harga_customer as number,
                            ),
                          )}
                        </TableCell>
                        <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                          {order.qty}
                        </TableCell>
                        <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                          Rp. {formatRupiah(String(order.diskon))}
                        </TableCell>
                        <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                          Rp.{" "}
                          {formatRupiah(
                            String(
                              //   disini jumlahkan total harga dari seluruh data
                              order.qty *
                                ((produk.find(
                                  (item) =>
                                    item.kode_produk === order.kode_produk,
                                )?.harga_customer as number) -
                                  order.diskon),
                            ),
                          )}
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
                )
              }
            </Table>
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-end">
        <div className="flex w-[550px] flex-col gap-y-5 max-[504px]:w-full dark:text-gray-400">
          <div className="flex w-full items-center justify-between gap-x-3 text-xl max-[504px]:flex-col max-[504px]:items-start max-[504px]:gap-y-2 max-[504px]:text-2xl">
            <p className="">Total Belanja</p>
            <div className="flex items-center gap-x-2">
              <span className="text-blue-600 dark:text-gray-400">Rp.</span>
              <input
                value={formatRupiah(totalHarga)}
                disabled
                className="rounded-sm border border-black/25 bg-gray-50 px-3 py-2 text-blue-600 max-[504px]:w-full dark:border-white/[0.10] dark:bg-white/[0.03] dark:text-gray-400"
              />
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-x-3 text-xl max-[504px]:flex-col max-[504px]:items-start max-[504px]:gap-y-2 max-[504px]:text-2xl">
            <p>Total Bayar</p>
            <div className="flex items-center gap-x-2">
              <span className="text-blue-600 dark:text-gray-400">Rp.</span>
              <input
                value={formatRupiah(totalBayar)}
                onChange={(e) =>
                  setTotalBayar(e.target.value.replace(/\D/g, ""))
                }
                className="active:border-brand-500 focus:border-brand-500 dark:focus:border-brand-500 rounded-sm border border-black/25 bg-gray-50 px-3 py-2 text-blue-600 focus:outline-none max-[504px]:w-full dark:border-white/[0.10] dark:bg-white/[0.03] dark:text-gray-400"
              />
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-x-3 text-xl max-[504px]:flex-col max-[504px]:items-start max-[504px]:gap-y-2 max-[504px]:text-2xl">
            <p>Total Pengembalian</p>
            <div className="flex items-center gap-x-2">
              <span className="text-blue-600 dark:text-gray-400">Rp.</span>
              <input
                value={formatRupiah(totalKembalian)}
                disabled
                className="rounded-sm border border-black/25 bg-gray-50 px-3 py-2 text-blue-600 max-[504px]:w-full dark:border-white/[0.10] dark:bg-white/[0.03] dark:text-gray-400"
              />
            </div>
          </div>
          <Button
            className="w-[53%] self-end hover:bg-green-500 max-[504px]:w-full max-[504px]:self-start"
            onClick={() => {
              // apakah user yakin ingin menyimpan data
              Swal.fire({
                title: "Yakin Transaksi sudah benar?",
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
            Simpan Transaksi
          </Button>
          <Link ref={linkRef} href={`../cetak_invoice`} target="_blank"></Link>
        </div>
      </div>
    </div>
  );
}
