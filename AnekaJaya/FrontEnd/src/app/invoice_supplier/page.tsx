// File: src/app/cetak_invoice/page.tsx
"use client";

import { useSearchParams } from "next/navigation";
import React, { useEffect, useState, Suspense } from "react";

interface itemData {
  kode_produk: string;
  nama_produk: string;
  qty: number;
  satuan: string;
  harga: number;
  subtotal: number;
}

// LOGIKA DAN UI ASLI PINDAH KE SINI
const InvoiceContent = () => {
  const searchParams = useSearchParams();
  const invoiceParam = searchParams.get("kode_invoice");
  const [tanggal, setTanggal] = useState("");
  const [kodePembelian, setKodePembelian] = useState("");
  const [namaSupplier, setNamaSupplier] = useState("");
  const [alamatSupplier, setAlamatSupplier] = useState("");
  const [kontakSupplier, setKontakSupplier] = useState("");
  const [totalHarga, setTotalHarga] = useState("");
  const [jamBayar, setJamBayar] = useState("");
  const [data, setData] = useState<itemData[]>([]);

  useEffect(() => {
    if (invoiceParam) {
      try {
        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/invoice-supplier/${invoiceParam}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          },
        )
          .then((res) => res.json())
          .then((data) => {
            setData(data.items);
            setTanggal(data.tanggal);
            setKodePembelian(data.kode_pembelian);
            setNamaSupplier(data.supplier.nama ? data.supplier.nama : "-");
            setAlamatSupplier(
              data.supplier.alamat ? data.supplier.alamat : "-",
            );
            setKontakSupplier(
              data.supplier.kontak ? data.supplier.kontak : "-",
            );
            setTotalHarga(data.total_harga);
            setJamBayar(data.jam_bayar);
          });
      } catch (error) {
        console.error("Gagal memproses data invoice:", error);
      }
    }
  }, [invoiceParam]);

  useEffect(() => {
    if (
      data.length > 0 &&
      tanggal &&
      kodePembelian &&
      totalHarga &&
      namaSupplier &&
      alamatSupplier &&
      kontakSupplier
    ) {
      const timer = setTimeout(() => {
        window.print();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [
    data,
    tanggal,
    kodePembelian,
    totalHarga,
    namaSupplier,
    alamatSupplier,
    kontakSupplier,
  ]);

  if (
    data.length === 0 ||
    !tanggal ||
    !kodePembelian ||
    !totalHarga ||
    !namaSupplier ||
    !alamatSupplier ||
    !kontakSupplier
  ) {
    return <div>Memuat data atau data tidak valid...</div>;
  }

  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  return (
    <>
      <style jsx global>
        {`
          @media print {
            @page {
              size: auto;
              orientation: portrait;
              height: auto;
              margin: 0;
              padding: 0;
            }
            body {
              margin: 0 !important;
              padding: 0 !important;
            }
            .invoice-container {
              width: 70mm;
              height: auto;
              max-width: 70mm;
            }
          }
        `}
      </style>
      <section className="invoice-container">
        <div className="border-b border-dashed border-black pt-5 pb-1 text-center">
          <h1 className="mb-1 text-center text-xl">
            ANEKA JAYA <br /> SPORT
          </h1>
          <p className="text-[10px]">
            Jl. Petratean, No.02, Kec. Pekalipan, <br /> Kota Cirebon, Jawa
            Barat 45117
          </p>
          <p className="text-[10px]">Telp: 0812-1262-2739</p>
          <p className="text-[10px]">{kodePembelian}</p>
        </div>
        <div className="flex flex-col gap-y-1 border-b border-dashed border-black py-1 text-[10px]">
          <div className="flex justify-between">
            <h1>Tanggal Pembayaran</h1>
            <p>{tanggal}</p>
          </div>
          <div className="flex justify-between">
            <h1>Waktu Pembayaran</h1>
            <p>{jamBayar ? jamBayar : "-"}</p>
          </div>
        </div>
        <div className="flex flex-col gap-y-1 border-b border-dashed border-black py-1 text-[10px]">
          <div className="flex justify-between">
            <h1>Supplier</h1>
            <p>{namaSupplier}</p>
          </div>
          <div className="flex justify-between">
            <h1>Alamat</h1>
            <p>{alamatSupplier}</p>
          </div>
          <div className="flex justify-between">
            <h1>Kontak</h1>
            <p>{kontakSupplier}</p>
          </div>
        </div>
        <div className="flex flex-col gap-y-1 border-b border-dashed border-black py-1 text-[10px]">
          {data.map((item, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="flex w-full items-center">
                <span className="w-[20px]">{index + 1}.</span>{" "}
                <span>
                  {item.nama_produk}({item.kode_produk})
                </span>
              </div>
              <div className="flex w-full items-center gap-x-2">
                <span className="w-[13px]"></span>
                <span>
                  {item.qty} {item.satuan}
                </span>
                <span>X</span>
                <span>Rp. {formatRupiah(item.harga)}</span>
                <span>=</span>
                <span>Rp. {formatRupiah(item.subtotal)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-y-2 border-b border-dashed border-black py-1 text-[10px]">
          <div className="flex justify-between">
            <h1>Total</h1>
            <h1>Rp. {formatRupiah(totalHarga)}</h1>
          </div>
        </div>
        <div className="pt-3 text-center text-base">
          <h1>
            Terimakasih <br /> Telah Berbelanja
          </h1>
        </div>
      </section>
    </>
  );
};

// COMPONENT UTAMA HANYA UNTUK WRAPPER SUSPENSE
const CetakInvoicePage = () => {
  return (
    <Suspense fallback={<div>Memuat data atau data tidak valid...</div>}>
      <InvoiceContent />
    </Suspense>
  );
};

export default CetakInvoicePage;
