"use client";
import React, { useState, useEffect } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import DatePicker from "@/components/form/date-picker";
import Button from "@/components/ui/button/Button";
import SearchableSelect from "@/components/form/SearchableSelect";
import TextArea from "@/components/form/input/TextArea";
import clsx from "clsx";
import Swal from "sweetalert2";
import DataReturPembelian from "@/components/tables/DataReturSupplier";

export default function ReturPembelian() {
  const [tanggal, setTanggal] = useState("");
  const [kodeSupplier, setkodeSupplier] = useState("");
  const [nama_supplier, setNamaSupplier] = useState("");
  const [catatan, setCatatan] = useState("");
  const [saldoHutang, setSaldoHutang] = useState("");
  const [options, setOptions] = useState<
    {
      value: string;
      label: string;
    }[]
  >([]);

  // list data yang akan terkirim di file dataPembelian
  const [tanggalFix, setTanggalFix] = useState("");
  const [kodeSupplierFix, setKodeSupplierFix] = useState("");
  const [namaSupplierFix, setNamaSupplierFix] = useState("");
  const [catatanFix, setCatatanFix] = useState("");

  const formatRupiah = (value: string | number) => {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  // handle simpan data ke array
  const handleClick = () => {
    if (!tanggal || !kodeSupplier || !nama_supplier || !catatan) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Data belum lengkap!",
      });
      return;
    }
    // simpan data ke halaman dataRetur
    Swal.fire({
      icon: "success",
      title: "Berhasil",
      text: "Retur Supplier Berhasil Ditambahkan",
      background: "#23272a", // warna gelap
      color: "#fff", // teks putih
    });
    setTimeout(() => {
      setTanggalFix(tanggal);
      setKodeSupplierFix(kodeSupplier);
      setNamaSupplierFix(nama_supplier);
      setCatatanFix(catatan);
    }, 300);
  };

  // fetch supplier
  useEffect(() => {
    // Fetch jenis options from API
    const fetchSupplierOptions = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/supplier`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        const data = await response.json();
        const formattedOptions = data.map(
          (item: { kode_supplier: string; nama_supplier: string }) => ({
            value: item.kode_supplier,
            label: item.nama_supplier,
          }),
        );
        setOptions(formattedOptions);
      } catch (error) {
        console.error("Error fetching Supplier options:", error);
      }
    };
    fetchSupplierOptions();
  }, []);

  // jika supplier sudah di pilih get nama supplier dan saldo hutangnya
  useEffect(() => {
    const supplier = options.find((item) => item.value === kodeSupplier);
    if (supplier) {
      setNamaSupplier(supplier.label);
      const token = localStorage.getItem("token");
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/supplier`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          const supplier = data.find(
            (item: { kode_supplier: string }) =>
              item.kode_supplier === kodeSupplier,
          );
          if (supplier) {
            setSaldoHutang(supplier.saldo_hutang);
          }
        })
        .catch((err) => console.error(err));
    }
  }, [kodeSupplier, options]);

  useEffect(() => {
    const now = new Date();
    const formatted = now.toISOString().split("T")[0]; // Format: YYYY-MM-DD
    setTanggal(formatted);
  }, []);

  return (
    <div>
      <PageBreadcrumb pageTitle="Retur Pembelian Supplier" />
      <ComponentCard
        title="Input Retur Pembelian"
        className={clsx("mb-5", {
          hidden: tanggalFix && kodeSupplierFix && catatanFix,
          block: !tanggalFix && !kodeSupplierFix && !catatanFix,
        })}
      >
        <form className="space-y-6">
          <div className=" ">
            <DatePicker
              id="tanggal"
              label="Tanggal"
              placeholder="Select a date"
              defaultDate={tanggal}
              onChange={(dates, currentDateString) => {
                // Handle your logic
                console.log({ dates, currentDateString });
                setTanggal(currentDateString);
              }}
            />
          </div>
          <div className="flex justify-between max-[504px]:flex-col max-[504px]:gap-y-6">
            <div className="w-[70%] max-[504px]:w-full">
              <Label>Supplier</Label>
              <SearchableSelect
                options={options}
                placeholder="Pilih Supplier"
                onChange={(e) => {
                  setkodeSupplier(e);
                }}
                classSpan="dark:text-white"
                classDropdown="bg-white dark:bg-gray-900 bg-white"
              />
            </div>
            <div className="w-[28%] max-[504px]:w-full">
              <Label>Saldo Hutang</Label>
              <Input defaultValue={formatRupiah(saldoHutang)} disabled></Input>
            </div>
          </div>
          <div className="">
            <Label>Catatan</Label>
            <TextArea
              value={catatan}
              onChange={(value) => setCatatan(value)}
              rows={6}
              placeholder="Masukkan Catatan"
            ></TextArea>
          </div>
          <div>
            <Button
              size="md"
              variant="primary"
              onClick={handleClick}
              type="button"
            >
              Tambah Retur
            </Button>
          </div>
        </form>
      </ComponentCard>
      <ComponentCard
        title="Tabel Data Pembelian"
        className={clsx({
          block: tanggalFix && kodeSupplierFix && catatanFix,
          hidden: !tanggalFix && !kodeSupplierFix && !catatanFix,
        })}
      >
        <DataReturPembelian
          tanggal={tanggalFix}
          kodeSupplier={kodeSupplierFix}
          namaSupplier={namaSupplierFix}
          catatan={catatanFix}
        />
      </ComponentCard>
    </div>
  );
}
