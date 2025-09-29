"use client";
import React, { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Image from "next/image";
import clsx from "clsx";

interface Order {
  id: number;
  kode_customer: string;
  kode_pembayaran: string;
  tanggal: string;
  via: string;
  bank: string;
  jumlah_bayar: string;
}

export default function DataHistoriPembayaranHutangCustomer({
  kode_customer,
}: {
  kode_customer: string;
}) {
  const [data, setData] = useState<Order[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const MaxVisiblePages = 5; // Batas maksimal tombol yang ingin ditampilkan (misalnya 5)

  // fetch data pembayaran hutang dari customer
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
      .then(setData)
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  console.log("data", data);

  // Format Rupiah function
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  // Format Rupiah function

  //   filter data pembelian berdasarkan kode supplier
  const filteredData = data.filter(
    (item) => item.kode_customer === kode_customer,
  );

  // --- Pagination logic ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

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
  return (
    <div className="flex flex-col">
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
                    Kode Pembayaran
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
                    Via
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Bank
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-theme-xs px-5 py-3 text-start font-medium text-black dark:text-gray-400"
                  >
                    Jumlah Bayar
                  </TableCell>
                </TableRow>
              </TableHeader>

              {/* Table Body */}
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {currentItems.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.kode_pembayaran}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.tanggal}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.via}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      {order.bank}
                    </TableCell>
                    <TableCell className="text-theme-sm px-4 py-3 text-start text-black dark:text-gray-400">
                      Rp. {formatRupiah(order.jumlah_bayar)}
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
