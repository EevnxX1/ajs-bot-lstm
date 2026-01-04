"use client";
import React from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import DataKasir from "@/components/tables/DataKasir";

export default function Kasir() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Data Kasir" />
      <ComponentCard title="Tabel Data Kasir">
        <DataKasir />
      </ComponentCard>
    </div>
  );
}
