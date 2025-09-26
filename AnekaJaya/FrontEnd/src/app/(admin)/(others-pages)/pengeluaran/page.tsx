"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import DataPengeluaran from "@/components/tables/DataPengeluaran";

export default function PengeluaranLain() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Biaya Pengeluaran Lain" />
      <ComponentCard title="Input Pengeluaran">
        <DataPengeluaran />
      </ComponentCard>
    </div>
  );
}
