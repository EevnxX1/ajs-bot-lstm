// File: src/app/cetak_invoice/page.tsx
"use client";

import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";

// ... (Interface ItemData dan InvoiceData tetap sama) ...
interface itemData {
  nama_produk: string;
  satuan: string;
  qty: number;
  harga: number;
  diskon: number;
  subtotal: number;
}

const CetakInvoicePage = () => {
  const searchParams = useSearchParams();
  const invoiceParam = searchParams.get("kode_invoice");
  const [tanggal, setTanggal] = useState("");
  const [kodePembelian, setKodePembelian] = useState("");
  const [totalHarga, setTotalHarga] = useState("");
  const [totalBayar, setTotalBayar] = useState("");
  const [jamBayar, setJamBayar] = useState("");
  const [data, setData] = useState<itemData[]>([]);

  //   // STATE BARU: Penanda bahwa data sudah valid dan siap dicetak
  //   const [isReadyToPrint, setIsReadyToPrint] = useState(false);

  // useEffect (1): Mengambil dan memproses data dari URL
  useEffect(() => {
    // Logika loading data invoice
    if (invoiceParam) {
      try {
        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/invoice-tunai/${invoiceParam}`,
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
            setTotalHarga(data.total_harga);
            setTotalBayar(data.total_bayar);
            setJamBayar(data.jam_bayar);
          });
      } catch (error) {
        console.error("Gagal memproses data invoice:", error);
      }
    } else {
      try {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/invoice-tunai`, {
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
    }
  }, [invoiceParam]); // Hanya bergantung pada invoiceParam (URL)

  // useEffect (2): Memanggil window.print() hanya jika SEMUA data selesai dimuat
  useEffect(() => {
    // Cek: Apakah data invoice sudah dimuat?
    // Cek: Apakah data produk sudah dimuat? (Cek minimal produk.length > 0 jika array)
    if (
      data.length > 0 &&
      tanggal &&
      kodePembelian &&
      totalHarga &&
      totalBayar
    ) {
      // Setelah SEMUA data ada, set flag menjadi true.
      // NOTE: Anda bisa menggunakan setIsReadyToPrint(true) di sini
      // Tapi jika Anda menggunakan ini sebagai flag print, kita bisa panggil langsung.

      const timer = setTimeout(() => {
        window.print();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [data, tanggal, kodePembelian, totalHarga, totalBayar]); // Dependensi: invoiceData dan produk

  // Tampilkan loading saat belum siap
  if (
    data.length === 0 ||
    !tanggal ||
    !kodePembelian ||
    !totalHarga ||
    !totalBayar
  ) {
    return <div>Memuat data atau data tidak valid...</div>;
  }

  // function createdAtToJam(value: string) {
  //   const jam = value.substring(11, 13);
  //   return jam;
  // }

  //   format rupiah
  function formatRupiah(value: string | number) {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  // Tampilkan konten jika sudah siap
  return (
    <>
      <style jsx global>
        {`
          @media print {
            @page {
              /* Mengatur ukuran kertas kustom. Lebar 75mm, Tinggi auto (kertas gulungan)*/
              size: auto;

              /* Mengatur orientasi kertas menjadi potrait */
              orientation: portrait;

              // Mengatur tinggi agar sesuai dengan konten
              height: auto;

              /* Mengatur margin cetak menjadi sangat kecil atau nol */
              margin: 0;
              padding: 0;
            }

            /*Terapkan margin nol ke body dan elemen utama lainnya */
            body {
              margin: 0 !important;
              padding: 0 !important;
            }

            /* Pastikan elemen cetak tidak meluber */
            .invoice-container {
              width: 75mm;
              height: auto;
              max-width: 75mm;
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
          <p className="text-[10px]">Telp: 0857-2304-1623</p>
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
        <div className="flex flex-col gap-y-3 border-b border-dashed border-black py-1 text-[10px]">
          {data.map((item, index) => (
            <div key={index} className="flex justify-between">
              <div className="w-[40%]">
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
              </div>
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

export default CetakInvoicePage;
