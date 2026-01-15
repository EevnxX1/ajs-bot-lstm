// File: src/app/cetak_invoice/page.tsx
"use client";

import { useSearchParams } from "next/navigation";
import React, { useEffect, useState, Suspense } from "react";

interface itemData {
  kode_produk: string;
  nama_produk: string;
  satuan: string;
  qty: number;
  harga: number;
  diskon: number;
  subtotal: number;
}

// Komponen Logika & UI Asli
const InvoiceContent = () => {
  const searchParams = useSearchParams();
  const invoiceParam = searchParams.get("kode_invoice");
  const [tanggal, setTanggal] = useState("");
  const [kodePembelian, setKodePembelian] = useState("");
  const [totalHarga, setTotalHarga] = useState("");
  const [totalBayar, setTotalBayar] = useState("");
  const [jamBayar, setJamBayar] = useState("");
  const [data, setData] = useState<itemData[]>([]);

  useEffect(() => {
    const url = invoiceParam
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/invoice-tunai/${invoiceParam}`
      : `${process.env.NEXT_PUBLIC_API_URL}/api/invoice-tunai`;

    try {
      fetch(url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          setData(data.items);
          setTanggal(data.tanggal);
          setKodePembelian(data.kode_pembelian);
          setTotalHarga(data.total_harga);
          setTotalBayar(data.total_bayar);
          setJamBayar(data.jam_bayar);
        });
    } catch (error) {
      console.error("Gagal memproses data invoice:", error);
    }
  }, [invoiceParam]);

  useEffect(() => {
    if (
      data.length > 0 &&
      tanggal &&
      kodePembelian &&
      totalHarga &&
      totalBayar
    ) {
      const timer = setTimeout(() => {
        window.print();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [data, tanggal, kodePembelian, totalHarga, totalBayar]);

  if (
    data.length === 0 ||
    !tanggal ||
    !kodePembelian ||
    !totalHarga ||
    !totalBayar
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
        <div className="flex flex-col gap-y-3 border-b border-dashed border-black py-1 text-[10px]">
          <div className="flex justify-between">
            <h1>Tanggal Pembayaran</h1>
            <p>{tanggal}</p>
          </div>
          <div className="flex justify-between">
            <h1>Waktu Pembayaran</h1>
            <p>{jamBayar}</p>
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
                <span>
                  (Rp. {formatRupiah(item.harga)} - Rp.
                  {formatRupiah(item.diskon)})
                </span>
                <span>=</span>
                <span>Rp. {formatRupiah(item.subtotal)}</span>
              </div>
              {/* <div className="w-[40%]">
                <h1>
                  {index + 1}. {item.nama_produk}
                </h1>
                <p className="uppercase">
                  {item.qty} {item.satuan} X Rp. {formatRupiah(item.harga)}
                </p>
              </div>
              <div className="flex flex-col gap-y-2">
                <div className="flex flex-col items-end gap-x-5">
                  <h1>Diskon</h1>
                  <p>Rp. {formatRupiah(item.diskon)}</p>
                </div>
                <div className="flex flex-col items-end gap-x-5">
                  <h1>Total Harga</h1>
                  <p>Rp. {formatRupiah(item.subtotal)}</p>
                </div>
              </div> */}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-y-2 border-b border-dashed border-black py-1 text-[10px]">
          <div className="flex justify-between">
            <h1>Total</h1>
            <h1>Rp. {formatRupiah(totalHarga)}</h1>
          </div>
          <div className="flex justify-between">
            <p>Bayar</p>
            <p>Rp. {formatRupiah(totalBayar)}</p>
          </div>
          <div className="flex justify-between">
            <p>Kembali</p>
            <p>
              Rp. {""}
              {formatRupiah(String(Number(totalBayar) - Number(totalHarga)))}
            </p>
          </div>
        </div>
        <div className="text-md pt-3 text-center">
          <h1>
            Terimakasih <br /> Telah Berbelanja
          </h1>
        </div>
      </section>
    </>
  );
};

// Komponen utama dengan Suspense
const CetakInvoicePage = () => {
  return (
    <Suspense fallback={<div>Memuat data atau data tidak valid...</div>}>
      <InvoiceContent />
    </Suspense>
  );
};

export default CetakInvoicePage;
