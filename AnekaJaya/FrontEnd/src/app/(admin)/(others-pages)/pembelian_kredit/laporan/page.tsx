"use client";
import React from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import DataKreditCustomer from "@/components/tables/DataKreditCustomer";
import Button from "@/components/ui/button/Button";

export default function LaporanKredit() {
  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-xl font-bold text-white">Data Kredit Customer</h1>
        <div className="mb-5">
          <Link
            href="/pembelian_kredit"
            className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <ChevronLeftIcon />
            Kembali Ke Halaman Penjualan Kredit
          </Link>
        </div>
      </div>
      <ComponentCard title="Tabel Data Kredit">
        <DataKreditCustomer />
      </ComponentCard>
      <ComponentCard title="More Options" className="mt-5">
        <div className="flex gap-x-5">
          <Link href={"/pembelian/ReturPembelian"}>
            <Button size="md">Retur Pembelian</Button>
          </Link>
        </div>
      </ComponentCard>
    </div>
  );
}
