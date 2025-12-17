"use client";
import React, { useState, useEffect } from "react";
import DatePicker from "../form/date-picker";
import Button from "../ui/button/Button";
import Swal from "sweetalert2";

export const SearchDate = ({}) => {
  const [tanggalAwalInput, setTanggalAwalInput] = useState("");
  const [tanggalAkhirInput, setTanggalAkhirInput] = useState("");
  const [loading, setLoading] = useState(false);

  //   buatkan default value tanggal awal dan tanggal akhir dengan mengambil bulan sekarang lalu pilih tanggal awal dan tanggal akhir
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tanggalAwal = params.get("tanggal_awal");
    const tanggalAkhir = params.get("tanggal_akhir");

    if (!tanggalAwal && !tanggalAkhir) {
      const now = new Date();
      const firstDayOfMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDay(),
      );
      const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      params.set("tanggal_awal", firstDayOfMonth.toISOString().split("T")[0]);
      params.set("tanggal_akhir", lastDayOfMonth.toISOString().split("T")[0]);
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params.toString()}`,
      );
    }

    setLoading(true);
  }, []);

  //   tangkap tanggal awal dan tanggal akhir
  useEffect(() => {
    if (loading) {
      const params = new URLSearchParams(window.location.search);
      const tanggalAwal = params.get("tanggal_awal");
      const tanggalAkhir = params.get("tanggal_akhir");
      setTanggalAwalInput(String(tanggalAwal));
      setTanggalAkhirInput(String(tanggalAkhir));
    }
  }, [loading]);

  //   setelah submit form, kirimkan tanggal awal dan tanggal akhir ke params
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(window.location.search);
    params.set("tanggal_awal", tanggalAwalInput);
    params.set("tanggal_akhir", tanggalAkhirInput);
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params.toString()}`,
    );
    // reload halaman setelah 2 detik

    // munculkan loading dari swalet
    Swal.fire({
      title: "Loading...",
      timer: 1000,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };
  return (
    <div className="">
      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <form
          action=""
          className="flex items-end justify-between max-[504px]:flex-col max-[504px]:items-start max-[504px]:gap-y-3"
          onSubmit={handleSubmit}
        >
          <div className="w-[44%] max-[504px]:w-full">
            <DatePicker
              id="tanggalAwal"
              label="Tanggal Awal"
              placeholder="Pilih Tanggal Awal"
              defaultDate={tanggalAwalInput}
              onChange={(dates, currentDateString) => {
                // Handle your logic
                setTanggalAwalInput(currentDateString);
              }}
            />
          </div>
          <div className="w-[44%] max-[504px]:w-full">
            <DatePicker
              id="tanggalAkhir"
              label="Tanggal Akhir"
              placeholder="Pilih Tanggal Akhir"
              defaultDate={tanggalAkhirInput}
              onChange={(dates, currentDateString) => {
                // Handle your logic
                setTanggalAkhirInput(currentDateString);
              }}
            />
          </div>
          <Button size="sm" className="w-[10%] max-[504px]:w-[40%]">
            Cari
          </Button>
        </form>
      </div>
      {/* <!-- Metric Item End --> */}
    </div>
  );
};
