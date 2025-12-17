"use client";
import React from "react";
import { ChevronLeftIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Link from "next/link";
import DataInfoPengeluaran from "@/components/tables/DataInfoPengeluaran";

export default function PengeluaranLain() {
  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-xl font-bold text-black max-[504px]:text-xs dark:text-white">
          Data Pengeluaran
        </h1>
        <div className="mb-5 max-[504px]:w-full">
          <Link
            href="/pengeluaran"
            className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 max-[504px]:text-xs dark:text-gray-400 dark:hover:text-gray-300"
          >
            <ChevronLeftIcon />
            Kembali Ke Halaman Input Pengeluaran
          </Link>
        </div>
      </div>
      <ComponentCard title="Data Pengeluaran">
        <DataInfoPengeluaran />
      </ComponentCard>
    </div>
  );
}
