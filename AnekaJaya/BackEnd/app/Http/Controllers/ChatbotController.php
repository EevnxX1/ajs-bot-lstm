<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\Http;
use Illuminate\Http\Request;
use App\Models\Produk;
use App\Models\PembelianTunai;
use App\Models\PembelianKredit;
use App\Models\PembelianTunaiContent;
use App\Models\PembelianKreditContent;
use App\Models\PembayaranHutangCustomer;
use App\Models\PembayaranHutangSupplier;
use App\Models\ReturCustomerContent;
use App\Models\ReturSupplierContent;

class ChatbotController extends Controller
{
    // Fungsi pembantu API Gemini milikmu (tetap dipertahankan)
    private function callGemini($payload, $modelName = null) {
        $apiKey = env('GEMINI_API_KEY');
        $model = $modelName ?? env('GEMINI_MODEL'); // Pastikan env terisi, misal gemini-2.5-flash
        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";
        
        return Http::post($url, $payload);
    }

    public function handleChat(Request $request)
    {
        $userMessage = $request->input('message');
        $history = $request->input('history', []);

        // --- LANGKAH 1: EKSTRAKSI INTENT (Sesuai Gaya Kamu) ---
        $intentPayload = [
            "contents" => [
                ["role" => "user", "parts" => [["text" => 
                    "Analisis pesan user ini: '$userMessage'. 
                    Tentukan klasifikasi intent dengan aturan ketat berikut:
                    1. Jawab 'PREDIKSI' jika user meminta ramalan, perkiraan, atau prediksi omset/penjualan masa depan.
                    2. Jawab 'STOK_PRODUK' jika user mencari informasi, stok, atau keberadaan suatu produk olahraga.
                    3. Jawab 'KONSULTASI' jika hanya obrolan biasa atau tanya tips di luar dua hal di atas.
                    
                    PENTING: Balas HANYA dengan satu kata kunci di atas (PREDIKSI / STOK_PRODUK / KONSULTASI). Jangan ada penjelasan!"
                ]]]
            ],
            "generationConfig" => ["temperature" => 0]
        ];

        $intentResponse = $this->callGemini($intentPayload, 'gemini-2.5-flash');
        $botIntent = trim($intentResponse->json()['candidates'][0]['content']['parts'][0]['text'] ?? 'KONSULTASI');

        // PONDASI DATA GROUNDING
        $contextData = "";

        // --- LANGKAH 2: PERCABANGAN LOGIKA DATA (Hybrid System) ---
        if ($botIntent === 'PREDIKSI') {
            
            // 2A. Query Ambil Histori Omset Bulanan Riil dari DB (Minimal 3-12 bulan terakhir)
            $historiOmset = \App\Models\PembelianTunai::selectRaw("DATE_FORMAT(tanggal, '%Y-%m') as bulan, SUM(total_harga) as total_omset")
                ->groupBy('bulan')
                ->orderBy('bulan', 'asc')
                ->take(12)
                ->get()
                ->toArray(); // Diubah ke array agar siap dikirim ke Python

            // 2B. Query Tambahan untuk Bahan Kritik & Saran Gemini (Laba Rugi & Produk)
            // Mengambil 3 produk paling laris bulan ini
            // Pastikan relasi produk() ada di model PembelianTunaiContent
            $produkLaris = \App\Models\PembelianTunaiContent::selectRaw('kode_produk, SUM(qty) as total_terjual')
                ->groupBy('kode_produk')
                ->orderBy('total_terjual', 'desc')
                ->with('produk') // Asumsi ada relasi ke model Produk
                ->take(3)
                ->get()
                ->map(function($item) {
                    return ($item->produk->nama_produk ?? 'Produk Unregistered') . " (Terjual: " . $item->total_terjual . " pcs)";
                })->implode(', ');

            // Mengambil 3 produk paling sepi bulan ini
            $produkSepi = \App\Models\PembelianTunaiContent::selectRaw('kode_produk, SUM(qty) as total_terjual')
                ->groupBy('kode_produk')
                ->orderBy('total_terjual', 'asc')
                ->with('produk')
                ->take(3)
                ->get()
                ->map(function($item) {
                    return ($item->produk->nama_produk ?? 'Produk Unregistered') . " (Terjual: " . $item->total_terjual . " pcs)";
                })->implode(', ');
            
                // Jika data omset di database kamu masih kosong/kurang dari 3 bulan maka munculkan teks ini (Syarat minimal LSTM)
                if (count($historiOmset) < 3) {
                    $contextData = "Data omset tidak mencukupi untuk prediksi. Minimal 3 bulan terakhir diperlukan.";
                }

            try {
                // 2B. TEMBAK LANGSUNG KE FASTAPI PYTHON
                // Kita kirim array di atas ke dalam key 'sales_data' sesuai format Python
                $pythonResponse = Http::post('http://127.0.0.1:8000/predict', [
                    'sales_data' => $historiOmset
                ]);
                
                // Ambil respons dari Python
                $hasilLstm = $pythonResponse->json();
                
                // Masukkan hasil hitungan Python ke dalam konteks grounding untuk dibaca Gemini Langkah 3
                $contextData = "Hasil Perhitungan Akurat Model AI LSTM dari Python:\n" . json_encode($hasilLstm) . "\n\n" .
                               "Data Pendukung Toko Saat Ini:\n" .
                               "- 3 Produk Paling Laris: " . ($produkLaris ?: 'Belum ada data') . "\n" .
                               "- 3 Produk Paling Sepi: " . ($produkSepi ?: 'Belum ada data') . "\n";
                
            } catch (\Exception $e) {
                // Jika server Python mati, fallback ke teks error
                $contextData = "Sistem Error: Gagal terhubung ke engine LSTM Python. Pesan: " . $e->getMessage();
            }

        }

        // --- LANGKAH 3: JAWABAN FINAL GROUNDING (Sesuai Gaya Kamu) ---
        $finalPayload = [
            "contents" => array_merge($history, [
                ["role" => "user", "parts" => [["text" => $userMessage]]]
            ]),
            "systemInstruction" => [
                "parts" => [
                    ["text" => "Kamu adalah AJS-Bot, asisten cerdas Toko Aneka Jaya Sport di Cirebon. 
                    
                    KONTEKS DATA SISTEM (RAW DATA):
                    $contextData
                    
                    ATURAN JAWABAN:
                    1. Jika konteks berisi 'Hasil Perhitungan Akurat Model AI LSTM', sampaikan angka prediksi tersebut kepada user dengan gaya analisis bisnis yang profesional dan optimis.
                    2. Jika konteks berisi 'Data Terkini dari Database Stok Toko', gunakan data itu untuk menjawab ketersediaan barang. Jangan mengarang stok atau harga.
                    3. Jawab selalu menggunakan Bahasa Indonesia yang sopan."]
                ]
            ],
            "generationConfig" => ["temperature" => 0.2]
        ];

        try {
            // Kita pakai model gemini-3-flash seperti standar kodemu
            $response = $this->callGemini($finalPayload);
            return response()->json($response->json());
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}