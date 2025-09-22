"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import DataStok from "@/components/tables/DataStok";

export default function Stok() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Stok" />
      <ComponentCard title="Tabel Data Barang">
        <DataStok />
      </ComponentCard>
    </div>
  );
}
