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
import DataReturPenjualan from "@/components/tables/DataReturCustomer";

export default function ReturPenjualan() {
  const [tanggal, setTanggal] = useState("");
  const [kodeCustomer, setkodeCustomer] = useState("");
  const [namaCustomer, setNamaCustomer] = useState("");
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
  const [kodeCustomerFix, setKodeCustomerFix] = useState("");
  const [namaCustomerFix, setNamaCustomerFix] = useState("");
  const [catatanFix, setCatatanFix] = useState("");

  const formatRupiah = (value: string | number) => {
    const numberString = value.toString().replace(/\D/g, "");
    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  // handle simpan data ke array
  const handleClick = () => {
    if (!tanggal || !kodeCustomer || !namaCustomer || !catatan) {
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
      text: "Retur Customer Berhasil Ditambahkan",
      background: "#23272a", // warna gelap
      color: "#fff", // teks putih
    });
    setTimeout(() => {
      setTanggalFix(tanggal);
      setKodeCustomerFix(kodeCustomer);
      setNamaCustomerFix(namaCustomer);
      setCatatanFix(catatan);
    }, 300);
  };

  // fetch customer
  useEffect(() => {
    // Fetch customer options from API
    const fetchSupplierOptions = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/customer`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        const data = await response.json();
        const formattedOptions = data.map(
          (item: { kode_customer: string; nama_customer: string }) => ({
            value: item.kode_customer,
            label: item.nama_customer,
          }),
        );
        setOptions(formattedOptions);
      } catch (error) {
        console.error("Error fetching Customer options:", error);
      }
    };
    fetchSupplierOptions();
  }, []);

  // jika supplier sudah di pilih get nama customer dan saldo hutangnya
  useEffect(() => {
    const customer = options.find((item) => item.value === kodeCustomer);
    if (customer) {
      setNamaCustomer(customer.label);
      const token = localStorage.getItem("token");
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          const customer = data.find(
            (item: { kode_customer: string }) =>
              item.kode_customer === kodeCustomer,
          );
          if (customer) {
            setSaldoHutang(customer.saldo_hutang);
          }
        })
        .catch((err) => console.error(err));
    }
  }, [kodeCustomer, options]);

  useEffect(() => {
    const now = new Date();
    const formatted = now.toISOString().split("T")[0]; // Format: YYYY-MM-DD
    setTanggal(formatted);
  }, []);

  return (
    <div>
      <PageBreadcrumb pageTitle="Retur Penjualan Customer" />
      <ComponentCard
        title="Input Retur Penjualan"
        className={clsx("mb-5", {
          hidden: tanggalFix && kodeCustomerFix && catatanFix,
          block: !tanggalFix && !kodeCustomerFix && !catatanFix,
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
              <Label>Customer</Label>
              <SearchableSelect
                options={options}
                placeholder="Pilih Customer"
                onChange={(e) => {
                  setkodeCustomer(e);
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
        title="Tabel Data Retur Penjualan"
        className={clsx({
          block: tanggalFix && kodeCustomerFix && catatanFix,
          hidden: !tanggalFix && !kodeCustomerFix && !catatanFix,
        })}
      >
        <DataReturPenjualan
          tanggal={tanggalFix}
          kodeCustomer={kodeCustomerFix}
          namaCustomer={namaCustomerFix}
          catatan={catatanFix}
        />
      </ComponentCard>
    </div>
  );
}
