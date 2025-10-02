"use client";
import React, { useState, useEffect } from "react";
// import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";

// Dynamically import the ReactApexChart component
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

interface Order {
  grafik_pengeluaran: {
    tanggal: string;
    jumlah: number;
  }[];
}

export default function StatisticsChart() {
  const [tanggalAwal, setTanggalAwal] = useState("");
  const [tanggalAkhir, setTanggalAkhir] = useState("");
  const [data, setData] = useState<Order["grafik_pengeluaran"]>([]);
  const [role, setRole] = useState("");

  // ambil role dari local storage
  useEffect(() => {
    setRole(String(localStorage.getItem("role")));
  }, []);

  // ambil tanggal awal dan tanggal akhir untuk pertama kali
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tanggalAwal = params.get("tanggal_awal");
    const tanggalAkhir = params.get("tanggal_akhir");
    setTanggalAwal(String(tanggalAwal));
    setTanggalAkhir(String(tanggalAkhir));
  }, []);

  // fetch api dashboard jika tanggal awal dan tanggal akhir ada
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (tanggalAwal && tanggalAkhir) {
      fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/laba-rugi?tanggal_awal=${tanggalAwal}&tanggal_akhir=${tanggalAkhir}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      )
        .then((response) => response.json())
        .then((data) => {
          setData(data.grafik_pengeluaran);
        })
        .catch((error) => console.error("Error fetching data:", error));
    }
  }, [tanggalAwal, tanggalAkhir]);

  // Mengelompokkan data berdasarkan tanggal menggunakan reduce
  const groupedData = data.reduce(
    (acc, item) => {
      const { tanggal, jumlah } = item;
      const existingItem = acc.find((i) => i.tanggal === tanggal);
      if (existingItem) {
        existingItem.jumlah += jumlah;
      } else {
        acc.push({ tanggal, jumlah });
      }
      return acc;
    },
    [] as { tanggal: string; jumlah: number }[],
  );

  const options: ApexOptions = {
    legend: {
      show: false, // Hide legend
      position: "top",
      horizontalAlign: "left",
    },
    colors: ["#465FFF", "#9CB9FF"], // Define line colors
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 310,
      type: "line", // Set the chart type to 'line'
      toolbar: {
        show: false, // Hide chart toolbar
      },
    },
    stroke: {
      curve: "straight", // Define the line style (straight, smooth, or step)
      width: [2, 2], // Line width for each dataset
    },

    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    markers: {
      size: 0, // Size of the marker points
      strokeColors: "#fff", // Marker border color
      strokeWidth: 2,
      hover: {
        size: 6, // Marker size on hover
      },
    },
    grid: {
      xaxis: {
        lines: {
          show: false, // Hide grid lines on x-axis
        },
      },
      yaxis: {
        lines: {
          show: true, // Show grid lines on y-axis
        },
      },
    },
    dataLabels: {
      enabled: false, // Disable data labels
    },
    tooltip: {
      enabled: true, // Enable tooltip
      x: {
        format: "dd MMM yyyy", // Format for x-axis tooltip
      },
    },
    xaxis: {
      type: "category", // Category-based x-axis
      categories: groupedData.map((item) => item.tanggal),
      axisBorder: {
        show: false, // Hide x-axis border
      },
      axisTicks: {
        show: false, // Hide x-axis ticks
      },
      tooltip: {
        enabled: false, // Disable tooltip for x-axis points
      },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "12px", // Adjust font size for y-axis labels
          colors: ["#6B7280"], // Color of the labels
        },
      },
      title: {
        text: "", // Remove y-axis title
        style: {
          fontSize: "0px",
        },
      },
    },
  };

  const series = [
    {
      name: `Total Pengeluaran`,
      data: groupedData.map((item) => item.jumlah),
    },
  ];
  return role === "admin" ? (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 pt-5 pb-5 sm:px-6 sm:pt-6 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-6 flex flex-col gap-5 sm:flex-row sm:justify-between">
        <div className="w-full">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Grafik Pengeluaran
          </h3>
        </div>
      </div>

      <div className="custom-scrollbar max-w-full overflow-x-auto">
        <div className="min-w-[1000px] xl:min-w-full">
          <ReactApexChart
            options={options}
            series={series}
            type="area"
            height={310}
          />
        </div>
      </div>
    </div>
  ) : null;
}
