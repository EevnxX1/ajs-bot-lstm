"use client";
import React, { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { InfoIcon } from "@/icons";
import Image from "next/image";
import clsx from "clsx";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { CSVLink } from "react-csv";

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
    qty: number;
    diskon: number;
    produk: {
      nama_produk: string;
    };
  }[];
}

// modal detail barang yang di beli
const handleProduk = (order: Order) => {
  console.log("data = ", order);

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
              <h2>Diskon</h2>
              <p>{item?.diskon ? item.diskon : 0}%</p>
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
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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
      .then(setData)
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
  // --- Pagination logic ---

  // Membuat fungsi export data
  // 1. Membuat const pada headers
  const headers = [
    { label: "Kode Pembelian", key: "kode_pembelian" },
    { label: "Tanggal", key: "tanggal" },
    { label: "Total Harga", key: "total_harga" },
    { label: "Total Bayar", key: "total_bayar" },
  ];

  // 2. Membuat fungsi export data
  const dataUntukEkspor = data.map((order) => {
    return {
      // 3. Masukkan data ke dalam array
      kode_pembelian: order.kode_pembelian,
      tanggal: order.tanggal,
      total_harga: `Rp. ${formatRupiah(order.total_harga)}`,
      total_bayar: order?.total_bayar
        ? `Rp. ${formatRupiah(order.total_bayar)}`
        : "Total bayar tidak ditemukan",
    };
  });

  // Membuat fungsi export data
  return (
    <div className="flex flex-col">
      <div className="mb-5 flex justify-between">
        <div className="flex gap-x-2">
          <Input placeholder="Cari Data" className="w-[40%]"></Input>
          <Button size="sm">Cari</Button>
        </div>
        <div className="flex gap-x-2">
          {/* Tombol Export */}
          <CSVLink
            data={dataUntukEkspor}
            headers={headers}
            filename={"data-penjualan-cash.csv"}
            className="bg-brand-500 rounded-xl px-4 py-2 text-white hover:bg-blue-700"
          >
            Export ke CSV
          </CSVLink>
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
                    <div className="mt-3 pl-6">
                      <button
                        onClick={() => handleProduk(order)}
                        className={"text-brand-500 scale-[85%] cursor-pointer"}
                      >
                        <InfoIcon />
                      </button>
                    </div>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <div className="dark:bg-brand-500 mt-5 flex items-center self-center rounded-xl bg-white text-black">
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
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            className={clsx(
              "flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15",
              currentPage === i + 1 ? "bg-blue-500 text-white" : "",
            )}
            onClick={() => setCurrentPage(i + 1)}
          >
            <p>{i + 1}</p>
          </button>
        ))}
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
