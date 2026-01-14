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
import Badge from "../ui/badge/Badge";
import Image from "next/image";
import clsx from "clsx";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import Select from "../form/Select";
import DatePicker from "../form/date-picker";
import * as XLSX from "xlsx";
import Link from "next/link";
import SearchableSelect from "../form/SearchableSelect";

const MySwal = withReactContent(Swal);

interface Order {
  id: number;
  kode_pembelian: string;
  tanggal: string;
  termin: string;
  tempo: string;
  total_harga: string;
  customer: {
    nama_customer: string;
    kode_customer: string;
    saldo_hutang: number;
  };
  items: {
    id: number;
    qty: number;
    subtotal: number;
    produk: {
      kode_produk: string;
      nama_produk: string;
      satuan: string;
      harga_customer: number;
      stok: number;
    };
  }[];
}

// modal detail hutang yang sudah dibayar
const handleDetail = (order: Order) => {
  // format rupiah
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  //   fetch data pembayaran untuk menangkap pembayaran-hutang-customer
  const fetchPembayaran = async () => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/pembayaran-hutang-customer`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      },
    );
    const data = await res.json();
    return data;
  };

  //   filter data pembayaran sesuai dengan kode_pembayaran
  const dataPembayaran = fetchPembayaran().then((data) => {
    return data.filter(
      (item: { kode_pembelian: string }) =>
        item.kode_pembelian === order.kode_pembelian,
    );
  });

  console.log("data = ", order);

  MySwal.fire({
    background: "#23272a",
    color: "#fff",
    backdrop: "rgba(0, 0, 0, 0.5)",
    theme: "dark",
    html: (
      <div className="flex w-full flex-col">
        <div className="mb-5 flex flex-col items-start gap-y-1">
          <h1 className="mb-2 text-3xl">Detail Pembayaran Hutang</h1>
          <p className="text-left">
            Informasi detail Pembayaran Hutang yang sudah dibayar
          </p>
        </div>
        {dataPembayaran.then((data) => {
          return data.map(
            (item: {
              id: number;
              kode_pembelian: string;
              kode_customer: string;
              tanggal: string;
              via: string;
              bank: string;
              nomor_rekening: string;
              nomor_giro: string;
              giro_tempo: string;
              jumlah_bayar: number;
              kode_pembayaran: string;
            }) => (
              <section
                key={item.id}
                className="mb-5 flex w-full flex-col gap-y-1 rounded-2xl bg-black/50 p-5"
              >
                <div className="mb-5 flex border-b border-b-gray-600 py-4">
                  <h1 className="text-2xl">{item.kode_pembayaran}</h1>
                </div>
                <div className="mb-3 flex w-full items-center justify-between max-[430px]:flex-col max-[430px]:items-start">
                  <h2>Tanggal Pembayaran</h2>
                  <p>{item.tanggal}</p>
                </div>
                <div className="mb-3 flex w-full items-center justify-between max-[430px]:flex-col max-[430px]:items-start">
                  <h2>Via Pembayaran</h2>
                  <p>{item.via}</p>
                </div>
                {item.via === "Transfer" ? (
                  <div className="flex flex-col gap-y-1">
                    <div className="mb-3 flex w-full items-center justify-between max-[430px]:flex-col max-[430px]:items-start">
                      <h2>Bank</h2>
                      <p>{item.bank}</p>
                    </div>
                    <div className="mb-3 flex w-full items-center justify-between max-[430px]:flex-col max-[430px]:items-start">
                      <h2>Nomor Rekening</h2>
                      <p>{item.nomor_rekening}</p>
                    </div>
                  </div>
                ) : null}
                {item.via === "Giro" ? (
                  <div className="flex flex-col gap-y-1">
                    <div className="mb-3 flex w-full items-center justify-between max-[430px]:flex-col max-[430px]:items-start">
                      <h2>Nomor Giro</h2>
                      <p>{item.nomor_giro}</p>
                    </div>
                    <div className="mb-3 flex w-full items-center justify-between max-[430px]:flex-col max-[430px]:items-start">
                      <h2>Giro Tempo</h2>
                      <p>{item.giro_tempo}</p>
                    </div>
                  </div>
                ) : null}
                <div className="mb-3 flex w-full items-center justify-between max-[430px]:flex-col max-[430px]:items-start">
                  <h2>Jumlah Pembayaran</h2>
                  <p>Rp. {formatRupiah(String(item.jumlah_bayar))}</p>
                </div>
                <div className="mt-5 flex gap-x-2 border-t border-t-gray-600 py-4">
                  <Button
                    size="sm"
                    className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
                    onClick={() => handleEditPembayaran(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
                    onClick={() => handleDeletePembayaran(item)}
                  >
                    Hapus
                  </Button>
                </div>
              </section>
            ),
          );
        })}
      </div>
    ),
    showCloseButton: true,
  });
};
// modal detail barang yang di beli ke supplier

const handleDeletePembayaran = async (item: {
  kode_pembayaran: string;
  jumlah_bayar: number;
}) => {
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  Swal.fire({
    title: `apakah anda yakin ingin menghapus pembayaran hutang dengan nominal ${formatRupiah(item.jumlah_bayar)}?`,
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
        `${process.env.NEXT_PUBLIC_API_URL}/api/pembayaran-hutang-customer/${item.kode_pembayaran}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
        .then((response) => {
          if (response.status === 200 || response.status === 201) {
            Swal.fire("Dihapus!", "Data berhasil dihapus.", "success");
            // tunggu modal selesai
            setTimeout(() => {
              window.location.reload();
            }, 1000);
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

// handleCreate
const handleBayar = async (order: Order) => {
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
    const [tanggal, setTanggal] = useState("");
    const [via, setVia] = useState("");
    const [jumlahBayar, setJumlahBayar] = useState("");
    const [bank, setBank] = useState("");
    const [nomorRekening, setNomorRekening] = useState("");
    const [nomorGiro, setNomorGiro] = useState("");
    const [giroTempo, setGiroTempo] = useState("");
    const [dataPembayaran, setDataPembayaran] = useState<
      {
        kode_pembelian: string;
        jumlah_bayar: number;
      }[]
    >([]);
    // ... tambahkan field lainnya

    const options = [
      { value: "Transfer", label: "Transfer" },
      { value: "Giro", label: "Giro" },
      { value: "Tunai", label: "Tunai" },
      { value: "Retur", label: "Retur" },
      { value: "Pajak", label: "Pajak" },
      { value: "Disc", label: "Disc" },
    ];

    // Format Rupiah pada saat penginputan

    function formatRupiah(value: string | number) {
      const numberString = value.toString().replace(/\D/g, "");
      return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // atur tanggal untuk sekarang
    useEffect(() => {
      const today = new Date();
      const formattedDate = today.toISOString().split("T")[0];
      setTanggal(formattedDate);
    }, []);

    // fetch data pembayaran hutang customer
    useEffect(() => {
      const token = localStorage.getItem("token");
      fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/pembayaran-hutang-customer`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
        .then((res) => res.json())
        .then(setDataPembayaran)
        .catch((err) => console.error(err));
    }, []);

    // Return JSX form create yang akan muncul di modal
    return (
      <div>
        <div className="mb-5 flex flex-col gap-y-1 text-left">
          <label>Tanggal</label>
          <DatePicker
            id="tanggal"
            placeholder="Pilih Tanggal"
            defaultDate={tanggal}
            onChange={(dates, currentDateString) => {
              // Handle your logic
              console.log({ dates, currentDateString });
              setTanggal(currentDateString);
            }}
            className="text-white"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Nama Customer</label>
          <Input
            value={
              order.customer == null
                ? "Customer Tidak Ditemukan"
                : order.customer.nama_customer
            }
            className="mt-1 text-white"
            disabled
          />
        </div>
        <div className="mb-5 text-left">
          <label>Kode Pembelian</label>
          <Input
            value={order.kode_pembelian}
            className="mt-1 text-white"
            disabled
          />
        </div>
        <div className="mb-5 text-left">
          <label>SIsa Hutang</label>
          <Input
            value={formatRupiah(
              Number(order.total_harga) -
                (dataPembayaran.reduce((total, pembayaran) => {
                  if (pembayaran.kode_pembelian === order.kode_pembelian) {
                    return total + pembayaran.jumlah_bayar;
                  }
                  return total;
                }, 0) || 0),
            )}
            className="mt-1 text-white"
            disabled
          />
        </div>
        <div className="mb-5 flex flex-col gap-y-1 text-left">
          <label>Pembayaran Via</label>
          <Select
            options={options}
            placeholder="Pilih Via Pembayaran"
            onChange={(e) => {
              setVia(e);
            }}
            className="text-white"
          />
        </div>
        <div
          className={clsx("mb-5 text-left", {
            block: via === "Transfer",
            hidden: via !== "Transfer",
          })}
        >
          <label>Bank</label>
          <Input
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukan Nama Bank"
          />
        </div>
        <div
          className={clsx("mb-5 text-left", {
            block: via === "Transfer",
            hidden: via !== "Transfer",
          })}
        >
          <label>Nomor Rekening</label>
          <Input
            value={nomorRekening}
            onChange={(e) => setNomorRekening(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukan Nomor Rekening"
          />
        </div>
        <div
          className={clsx("mb-5 text-left", {
            block: via === "Giro",
            hidden: via !== "Giro",
          })}
        >
          <label>Nomor Giro</label>
          <Input
            value={nomorGiro}
            onChange={(e) => setNomorGiro(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukan Nomor Giro"
          />
        </div>
        <div
          className={clsx("mb-5 flex-col gap-y-1 text-left", {
            flex: via === "Giro",
            hidden: via !== "Giro",
          })}
        >
          <label>Giro Tempo</label>
          <DatePicker
            id="giroTempo"
            placeholder="Pilih Tanggal Giro Tempo"
            defaultDate={giroTempo}
            onChange={(dates, currentDateString) => {
              // Handle your logic
              console.log({ dates, currentDateString });
              setGiroTempo(currentDateString);
            }}
            className="text-white"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Jumlah Bayar</label>
          <Input
            value={formatRupiah(jumlahBayar)}
            onChange={(e) => setJumlahBayar(e.target.value.replace(/\D/g, ""))}
            className="mt-1 text-white"
            placeholder="Masukkan Nominal Pembayaran"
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
              if (!tanggal || !via || !jumlahBayar) {
                Swal.showValidationMessage("Semua field wajib diisi!");
                return;
              }
              console.log("kode_customer", order.customer.kode_customer);
              console.log("tanggal", tanggal);
              console.log("kode_pembelian", order.kode_pembelian);
              console.log("via_pembayaran", via);
              console.log("jumlah_bayar", jumlahBayar);
              console.log("bank", bank);
              console.log("nomor_rekening", nomorRekening);
              console.log("nomor_giro", nomorGiro);
              console.log("giro_tempo", giroTempo);
              // Kirim create ke API
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/pembayaran-hutang-customer`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    kode_customer: order.customer.kode_customer,
                    tanggal: tanggal,
                    kode_pembelian: order.kode_pembelian,
                    via: via,
                    jumlah_bayar: jumlahBayar,
                    bank: bank,
                    nomor_rekening: nomorRekening,
                    nomor_giro: nomorGiro,
                    giro_tempo: giroTempo,
                    // ... tambahkan field lainnya
                  }),
                },
              );
              // Jika create berhasil, resolve promise dan tutup modal
              if (res.ok) {
                resolvePromise(true);
                Swal.close();
              } else {
                Swal.showValidationMessage("Gagal Melakaukan Pembayaran");
              }
            }}
          >
            Bayar Hutang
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
    title: "Pembayaran Hutang Customer",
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
      title: "Pembayaran Hutang Customer Berhasil Dilakukan",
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
// handleCreate
const handleEditPembayaran = async (data: {
  id: number;
  kode_pembayaran: string;
  kode_customer: string;
  tanggal: string;
  kode_pembelian: string;
  via: string;
  bank: string;
  nomor_rekening: string;
  nomor_giro: string;
  giro_tempo: string;
  jumlah_bayar: number;
}) => {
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
    const [tanggal, setTanggal] = useState(data.tanggal);
    const [via, setVia] = useState(data.via);
    const [jumlahBayar, setJumlahBayar] = useState(data.jumlah_bayar);
    const [bank, setBank] = useState(data.bank);
    const [nomorRekening, setNomorRekening] = useState(data.nomor_rekening);
    const [nomorGiro, setNomorGiro] = useState(data.nomor_giro);
    const [giroTempo, setGiroTempo] = useState(data.giro_tempo);
    const [namaCustomer, setNamaCustomer] = useState("");
    const kodePembelian = data.kode_pembelian;
    // ... tambahkan field lainnya

    const options = [
      { value: "Transfer", label: "Transfer" },
      { value: "Giro", label: "Giro" },
      { value: "Tunai", label: "Tunai" },
      { value: "Retur", label: "Retur" },
      { value: "Pajak", label: "Pajak" },
      { value: "Disc", label: "Disc" },
    ];

    // jika user milih via tunai, retur, pajak, disc, maka kosongkan field bank, nomor rekening, nomor giro, dan giro tempo
    useEffect(() => {
      const viaLower = via ? via.toLowerCase() : "";
      if (viaLower !== "transfer" && viaLower !== "giro") {
        setBank("");
        setNomorRekening("");
        setNomorGiro("");
        setGiroTempo("");
      }
    }, [via]);

    // Format Rupiah pada saat penginputan

    function formatRupiah(value: string | number) {
      const numberString = value.toString().replace(/\D/g, "");
      return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }

    // atur tanggal untuk sekarang
    useEffect(() => {
      const today = new Date();
      const formattedDate = today.toISOString().split("T")[0];
      setTanggal(formattedDate);
    }, []);

    // fetch data pembayaran hutang customer
    useEffect(() => {
      const token = localStorage.getItem("token");
      fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/customer/getkode/${data.kode_customer}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
        .then((res) => res.json())
        .then((data: { nama_customer: string }) => {
          setNamaCustomer(data.nama_customer);
          console.log("datacustomer:", data);
        })
        .catch((err) => console.error(err));
    }, []);

    console.log("data:", data.kode_customer);

    // Return JSX form create yang akan muncul di modal
    return (
      <div>
        <div className="mb-5 flex flex-col gap-y-1 text-left">
          <label>Tanggal</label>
          <DatePicker
            id="tanggal"
            placeholder="Pilih Tanggal"
            defaultDate={tanggal}
            onChange={(dates, currentDateString) => {
              // Handle your logic
              console.log({ dates, currentDateString });
              setTanggal(currentDateString);
            }}
            className="text-white"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Nama Customer</label>
          <Input value={namaCustomer} className="mt-1 text-white" disabled />
        </div>
        <div className="mb-5 text-left">
          <label>Kode Pembelian</label>
          <Input value={kodePembelian} className="mt-1 text-white" disabled />
        </div>
        <div className="mb-5 flex flex-col gap-y-1 text-left">
          <label>Pembayaran Via</label>
          <Select
            options={options}
            placeholder={`Pilihan Saat ini (${via})`}
            onChange={(e) => {
              setVia(e);
            }}
            className="text-white"
          />
        </div>
        <div
          className={clsx("mb-5 text-left", {
            block: via === "Transfer",
            hidden: via !== "Transfer",
          })}
        >
          <label>Bank</label>
          <Input
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukan Nama Bank"
          />
        </div>
        <div
          className={clsx("mb-5 text-left", {
            block: via === "Transfer",
            hidden: via !== "Transfer",
          })}
        >
          <label>Nomor Rekening</label>
          <Input
            value={nomorRekening}
            onChange={(e) => setNomorRekening(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukan Nomor Rekening"
          />
        </div>
        <div
          className={clsx("mb-5 text-left", {
            block: via === "Giro",
            hidden: via !== "Giro",
          })}
        >
          <label>Nomor Giro</label>
          <Input
            value={nomorGiro}
            onChange={(e) => setNomorGiro(e.target.value)}
            className="mt-1 text-white"
            placeholder="Masukan Nomor Giro"
          />
        </div>
        <div
          className={clsx("mb-5 flex-col gap-y-1 text-left", {
            flex: via === "Giro",
            hidden: via !== "Giro",
          })}
        >
          <label>Giro Tempo</label>
          <DatePicker
            id="giroTempo"
            placeholder="Pilih Tanggal Giro Tempo"
            defaultDate={giroTempo}
            onChange={(dates, currentDateString) => {
              // Handle your logic
              console.log({ dates, currentDateString });
              setGiroTempo(currentDateString);
            }}
            className="text-white"
          />
        </div>
        <div className="mb-5 text-left">
          <label>Jumlah Bayar</label>
          <Input
            value={formatRupiah(jumlahBayar)}
            onChange={(e) =>
              setJumlahBayar(Number(e.target.value.replace(/\D/g, "")))
            }
            className="mt-1 text-white"
            placeholder="Masukkan Nominal Pembayaran"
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
              if (!tanggal || !via || !jumlahBayar) {
                Swal.showValidationMessage("Semua field wajib diisi!");
                return;
              }
              // console.log("kode_customer", order.customer.kode_customer);
              // console.log("tanggal", tanggal);
              // console.log("kode_pembelian", order.kode_pembelian);
              // console.log("via_pembayaran", via);
              // console.log("jumlah_bayar", jumlahBayar);
              // console.log("bank", bank);
              // console.log("nomor_rekening", nomorRekening);
              // console.log("nomor_giro", nomorGiro);
              // console.log("giro_tempo", giroTempo);
              // Kirim create ke API
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/pembayaran-hutang-customer/${data.kode_pembayaran}`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    kode_customer: data.kode_customer,
                    tanggal: tanggal,
                    kode_pembelian: data,
                    kodePembelian,
                    via: via,
                    jumlah_bayar: jumlahBayar,
                    bank: bank,
                    nomor_rekening: nomorRekening,
                    nomor_giro: nomorGiro,
                    giro_tempo: giroTempo,
                    // ... tambahkan field lainnya
                  }),
                },
              );
              // Jika create berhasil, resolve promise dan tutup modal
              if (res.ok) {
                resolvePromise(true);
                Swal.close();
              } else {
                Swal.showValidationMessage("Gagal Mengubah Pembayaran");
              }
            }}
          >
            Bayar Hutang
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
    title: "Edit Pembayaran Hutang Customer",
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
      title: "Pembayaran Hutang Customer Berhasil Diubah",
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

export default function DataKreditCustomer() {
  const [data, setData] = useState<Order[]>([]);
  const [fullData, setFullData] = useState<Order[]>([]); // state ini untuk menyimpan data full untuk patokan search data
  const [searchText, setSearchText] = useState(""); // State untuk menyimpan teks pencarian
  const [dataPembayaran, setDataPembayaran] = useState<
    {
      id: number;
      kode_pembelian: string;
      jumlah_bayar: number;
    }[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const MaxVisiblePages = 5; // Batas maksimal tombol yang ingin ditampilkan (misalnya 5)

  //   fetch data pembayaran untuk menangkap pembayaran-hutang-customer
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pembayaran-hutang-customer`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => response.json())
      .then(setDataPembayaran)
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  // fetch data pembelian dari customer
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pembelian-kredit`, {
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
        const totalBayar = dataPembayaran.reduce((total, pembayaran) => {
          if (pembayaran.kode_pembelian === item.kode_pembelian) {
            return total + pembayaran.jumlah_bayar;
          }
          return total;
        }, 0);

        const sisaHutang =
          Number(item.total_harga) - totalBayar > 0
            ? Number(item.total_harga) - totalBayar
            : 0;
        const status = sisaHutang > 0 ? "Hutang" : "Lunas";
        return (
          item.kode_pembelian
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.customer.nama_customer
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          item.tanggal.toLowerCase().includes(searchText.toLowerCase()) ||
          item.tempo.toLowerCase().includes(searchText.toLowerCase()) ||
          String(item.total_harga)
            .toLowerCase()
            .includes(searchText.toLowerCase()) ||
          String(sisaHutang).toLowerCase().includes(searchText.toLowerCase()) ||
          status.toLowerCase().includes(searchText.toLowerCase())
        );
      });
      setData(filteredData);
    }
  };
  // Fungsi untuk melakukan pencarian

  // Membuat fungsi export data
  // 1. Membuat const pada headers
  const headers = [
    { label: "No", key: "no" },
    { label: "Kode Pembelian", key: "kode_pembelian" },
    { label: "Customer", key: "customer" },
    { label: "Tanggal", key: "tanggal" },
    { label: "Tempo", key: "tempo" },
    { label: "Total Hutang", key: "total_hutang" },
    { label: "Sisa Hutang", key: "sisa_hutang" },
    { label: "Status", key: "status" },
  ];

  // 2. Membuat fungsi export data
  const dataKredit = data.map((order, index) => {
    // Hitung sisa hutang
    const totalBayar = dataPembayaran.reduce((total, pembayaran) => {
      if (pembayaran.kode_pembelian === order.kode_pembelian) {
        return total + pembayaran.jumlah_bayar;
      }
      return total;
    }, 0);

    const sisaHutang =
      Number(order.total_harga) - totalBayar > 0
        ? Number(order.total_harga) - totalBayar
        : 0;
    const status = sisaHutang > 0 ? "Hutang" : "Lunas";
    return {
      // 3. Masukkan data ke dalam array
      no: index + 1,
      kode_pembelian: order.kode_pembelian,
      customer: order.customer.nama_customer,
      tanggal: order.tanggal,
      tempo: order.tempo,
      total_hutang: order.total_harga,
      sisa_hutang: sisaHutang,
      status: status,
    };
  });

  // 4. sekarang membuat export untuk Excel
  const exportToExcel = () => {
    // Siapkan data dalam format array of arrays
    // Baris pertama adalah header
    const dataWithHeaders = [
      headers.map((h) => h.label),
      ...dataKredit.map((item) => Object.values(item)),
    ];

    // Buat worksheet dari data
    const ws = XLSX.utils.aoa_to_sheet(dataWithHeaders);

    // Atur lebar kolom untuk memberikan "padding"
    const wscols = [
      // Kolom A: Nomer
      { wch: 4 }, // Lebar 4 karakter
      // Kolom B: Kode Pembelian
      { wch: 20 }, // Lebar 20 karakter
      // Kolom C: Customer
      { wch: 30 }, // Lebar 20 karakter
      // Kolom D: Tanggal
      { wch: 15 }, // Lebar 15 karakter
      // Kolom E: Tempo
      { wch: 15 }, // Lebar 15 karakter
      // Kolom F: Total Hutang
      { wch: 20 }, // Lebar 20 karakter
      // Kolom G: Sisa Hutang
      { wch: 20 }, // Lebar 20 karakter
      // Kolom H: Status
      { wch: 20 }, // Lebar 20 karakter
    ];

    ws["!cols"] = wscols;

    // Buat workbook dan tambahkan worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Kredit Customer");

    // Simpan file
    XLSX.writeFile(wb, "data-kredit-customer.xlsx");
  };
  // Membuat fungsi export data

  const handleAction = (order: Order) => {
    // buat modal untuk action detail, print, edit, delete

    function ActionOption() {
      return (
        <section className="flex flex-wrap justify-start gap-2">
          <Button
            size="sm"
            onClick={() => handleDetail(order)}
            className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
          >
            Detail Pembayaran Hutang
          </Button>
          <Link
            href={`../invoice_customer?kode_invoice=${order.kode_pembelian}`}
            target="_blank"
          >
            <Button
              size="sm"
              className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
            >
              Cetak Invoice
            </Button>
          </Link>
          {Number(order.total_harga) -
            (dataPembayaran.reduce((total, pembayaran) => {
              if (pembayaran.kode_pembelian === order.kode_pembelian) {
                return total + pembayaran.jumlah_bayar;
              }
              return total;
            }, 0) || 0) >
          0 ? (
            <Button
              size="sm"
              onClick={() => handleBayar(order)}
              className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
            >
              Bayar Hutang
            </Button>
          ) : (
            <Button
              size="sm"
              disabled
              className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
            >
              Bayar Hutang
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => handleEdit(order)}
            className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
          >
            Edit Data
          </Button>
          <Button
            size="sm"
            onClick={() => handleDelete(order)}
            className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300 grow text-white"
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
      title: `Apakah Anda yakin Ingin Menghapus pembelian dari customer ${order.customer.nama_customer}?`,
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
          `${process.env.NEXT_PUBLIC_API_URL}/api/pembelian-kredit/${order.kode_pembelian}`,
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
          stok: number;
        }) => ({
          value: item.kode_produk,
          label: item.nama_produk,
          price: item.harga_customer, // Kita simpan harga di sini
          stok: item.stok,
        }),
      );
    }

    const produkOptions = await fetchProdukOptions(token);
    async function fetchCustomerOptions(token: string) {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/customer`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();
      return (data || []).map(
        (item: {
          kode_customer: string;
          nama_customer: string;
          saldo_hutang: number;
        }) => ({
          value: item.kode_customer,
          label: item.nama_customer,
          saldo_hutang: item.saldo_hutang,
        }),
      );
    }
    const customerOptions = await fetchCustomerOptions(token);

    // Helper untuk format rupiah di tampilan
    const formatRupiah = (angka: number) => {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(angka);
    };

    function EditForm() {
      // State Utama Transaksi
      const [dataPembelian, setDataPembelian] = useState({
        kode_customer: order.customer.kode_customer,
        tanggal: order.tanggal,
        termin: order.termin,
        items: order.items.map((item) => ({
          kode_produk: item.produk.kode_produk,
          qty: item.qty,
          harga_satuan: item.produk.harga_customer || 0, // Harga asli produk
          stok: item.produk.stok || 0,
        })),
      });
      const [saldoHutang, setSaldoHutang] = useState<number>(
        order.customer.saldo_hutang,
      );
      const [jatuhTempo, setJatuhTempo] = useState<string>(order.tempo);

      // --- LOGIKA PERHITUNGAN ---
      // 1. Hitung Subtotal per baris & Total Seluruhnya
      const hitungTotalSeluruhnya = () => {
        return dataPembelian.items.reduce((acc, item) => {
          const totalPerItem = item.harga_satuan * (!item.qty ? 0 : item.qty);
          return acc + totalPerItem;
        }, 0);
      };
      const totalHargaSemua = hitungTotalSeluruhnya();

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
            { kode_produk: "", qty: 1, harga_satuan: 0, stok: 0 },
          ],
        });
      };

      const hapusProduk = (index: number) => {
        const newItems = dataPembelian.items.filter((_, i) => i !== index);
        setDataPembelian({ ...dataPembelian, items: newItems });
      };

      useEffect(() => {
        if (dataPembelian.termin && dataPembelian.tanggal) {
          const now = new Date(dataPembelian.tanggal);
          now.setDate(now.getDate() + parseInt(dataPembelian.termin));
          const formatted = now.toISOString().split("T")[0]; // Format: YYYY-MM-DD
          setJatuhTempo(formatted);
        } else {
          setJatuhTempo(dataPembelian.tanggal);
        }
      }, [dataPembelian.termin, dataPembelian.tanggal]);

      const handleSimpan = async () => {
        console.log("Menyimpan data:", dataPembelian);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/pembelian-kredit/${order.kode_pembelian}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              kode_customer: dataPembelian.kode_customer,
              tanggal: dataPembelian.tanggal,
              termin: parseInt(dataPembelian.termin),
              items: dataPembelian.items.map((item) => ({
                kode_produk: item.kode_produk,
                qty: item.qty,
              })),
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
          <div className="flex items-center gap-1">
            <div className="mb-4 w-full">
              <label className="text-sm">Pilih Customer</label>
              <SearchableSelect
                options={customerOptions}
                defaultValue={
                  customerOptions.find(
                    (opt: {
                      value: string;
                      label: string;
                      saldo_hutang: number;
                    }) => opt.value === dataPembelian.kode_customer,
                  )?.value
                }
                onChange={(e) => {
                  // 1. Cari dulu data customer-nya
                  const customerTerpilih = customerOptions.find(
                    (opt: {
                      value: string;
                      label: string;
                      saldo_hutang: number;
                    }) => opt.value === e,
                  );
                  const saldo = customerTerpilih?.saldo_hutang || 0;

                  // 3. Simpan ke state satu kali saja
                  setDataPembelian({
                    ...dataPembelian,
                    kode_customer: e,
                  });
                  setSaldoHutang(saldo);
                }}
                classDropdown="bg-gray-900 text-white w-full"
              />
            </div>
            <div className="mb-4">
              <label className="text-sm">Saldo Hutang</label>
              <Input
                disabled
                value={formatRupiah(saldoHutang)}
                className="bg-gray-900 text-white"
              />
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className="mb-4 w-full">
              <label className="text-sm">Termin</label>
              <Input
                type="number"
                value={dataPembelian.termin}
                onChange={(e) =>
                  setDataPembelian({
                    ...dataPembelian,
                    termin: e.target.value,
                  })
                }
                className="w-full bg-gray-900 text-white"
              />
            </div>
            <div className="pointer-events-none mb-4 w-[300px]">
              <label className="text-sm">Jatuh Tempo</label>
              <DatePicker
                id="TanggalJatuhTempo"
                placeholder="Select a date"
                defaultDate={jatuhTempo}
                // onChange={(dates, currentDateString) => {
                //   // Handle your logic
                //   console.log({ dates, currentDateString });
                //   setJatuhTempo(currentDateString);
                // }}
              />
            </div>
          </div>

          <hr className="mb-4 border-gray-700" />

          {/* List Produk */}
          <div className="mb-4 max-h-60 overflow-y-auto rounded border border-gray-800 p-2">
            {dataPembelian.items.map((item, index) => {
              const defaultQty = !item.qty ? 0 : item.qty;
              const currentSubtotal = item.harga_satuan * defaultQty;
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
                              stok: number;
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
                            stok: produkTerpilih?.stok || 0, // Update stoknya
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
                        disabled
                        value={formatRupiah(item.harga_satuan)}
                        className="w-full rounded bg-gray-700 p-2 text-xs"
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
                        Sisa Stok
                      </label>
                      <input
                        disabled
                        value={item.stok}
                        className="w-full rounded bg-blue-900/30 p-2 text-xs font-bold"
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
      title: "Edit Transaksi Kredit",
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
      <div className="mb-5 flex justify-between gap-y-3 max-[504px]:flex-col">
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
            <Table>
              {/* Table Header */}
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Kode Pembelian
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Customer
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Tanggal
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Tempo
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Total Hutang
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Sisa Hutang
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Status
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
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {currentItems.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.kode_pembelian}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.customer == null
                        ? "Customer Tidak Ditemukan"
                        : order.customer.nama_customer}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.tanggal}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.tempo === null ? "-" : order.tempo}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      Rp. {formatRupiah(order.total_harga)}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      Rp.{" "}
                      {formatRupiah(
                        Number(order.total_harga) -
                          (dataPembayaran.reduce((total, pembayaran) => {
                            if (
                              pembayaran.kode_pembelian === order.kode_pembelian
                            ) {
                              return total + pembayaran.jumlah_bayar;
                            }
                            return total;
                          }, 0) || 0) >
                          0
                          ? Number(order.total_harga) -
                              (dataPembayaran.reduce((total, pembayaran) => {
                                if (
                                  pembayaran.kode_pembelian ===
                                  order.kode_pembelian
                                ) {
                                  return total + pembayaran.jumlah_bayar;
                                }
                                return total;
                              }, 0) || 0)
                          : 0,
                      )}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {Number(order.total_harga) -
                        (dataPembayaran.reduce((total, pembayaran) => {
                          if (
                            pembayaran.kode_pembelian === order.kode_pembelian
                          ) {
                            return total + pembayaran.jumlah_bayar;
                          }
                          return total;
                        }, 0) || 0) >
                      0 ? (
                        <Badge color="error" size="sm" variant="solid">
                          Hutang
                        </Badge>
                      ) : (
                        <Badge color="success" size="sm" variant="solid">
                          Lunas
                        </Badge>
                      )}
                    </TableCell>
                    {/* {Number(order.total_harga) -
                      (dataPembayaran.reduce((total, pembayaran) => {
                        if (
                          pembayaran.kode_pembelian === order.kode_pembelian
                        ) {
                          return total + pembayaran.jumlah_bayar;
                        }
                        return total;
                      }, 0) || 0) >
                    0 ? (
                      <div className="mt-2 flex">
                        <button
                          title="Detail Pembayaran Hutang"
                          className={
                            "text-brand-500 scale-[85%] cursor-pointer"
                          }
                          onClick={() => handleDetail(order)}
                        >
                          <InfoIcon />
                        </button>
                        <span className="mr-[4px] ml-[3px] border border-gray-500"></span>
                        <Link
                          href={`../invoice_customer?kode_invoice=${order.kode_pembelian}`}
                          target="_blank"
                          className="mt-1"
                        >
                          <button
                            title="Invoice Penjualan"
                            className={
                              "text-brand-500 scale-[85%] cursor-pointer"
                            }
                          >
                            <FileIcon />
                          </button>
                        </Link>
                        <span className="mr-[4px] ml-[3px] border border-gray-500"></span>
                        <button
                          className="text-brand-500 cursor-pointer"
                          title="Pembayaran Hutang Customer"
                          onClick={() => handleBayar(order)}
                        >
                          <PencilIcon />
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 flex">
                        <button
                          title="Detail Pembayaran Hutang"
                          className={
                            "text-brand-500 scale-[85%] cursor-pointer"
                          }
                          onClick={() => handleDetail(order)}
                        >
                          <InfoIcon />
                        </button>
                        <span className="mr-[4px] ml-[3px] border border-gray-500"></span>
                        <Link
                          href={`../invoice_customer?kode_invoice=${order.kode_pembelian}`}
                          target="_blank"
                          className="mt-1"
                        >
                          <button
                            title="Invoice Penjualan"
                            className={
                              "text-brand-500 scale-[85%] cursor-pointer"
                            }
                          >
                            <FileIcon />
                          </button>
                        </Link>
                      </div>
                    )} */}
                    <TableCell className="py-3 pl-6 text-start">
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
