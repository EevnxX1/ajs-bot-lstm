"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import DataLaporanPenjualanCash from "@/components/tables/DataLaporanPenjualanCash";

export default function LaporanPenjualanCash() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Laporan Penjualan Cash" />
      <ComponentCard title="Tabel Data Kredit">
        <DataLaporanPenjualanCash />
      </ComponentCard>
    </div>
  );
}
