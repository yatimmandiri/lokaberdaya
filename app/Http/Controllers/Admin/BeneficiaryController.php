<?php

namespace App\Http\Controllers\Admin;

use App\Exports\BeneficiariesExport;
use App\Exports\BeneficiariesTemplateExport;
use App\Http\Controllers\Controller;
use App\Imports\BeneficiariesImport;
use App\Models\Beneficiary;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class BeneficiaryController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Beneficiary::query();

        // Filter by tahun_program
        if ($request->filled('tahun')) {
            $query->where('tahun_program', $request->integer('tahun'));
        }

        // Filter by titik_pemberdayaan
        if ($request->filled('titik')) {
            $query->where('titik_pemberdayaan', $request->string('titik'));
        }

        // Filter by status_ekonomi
        if ($request->filled('status')) {
            $query->where('status_ekonomi', $request->string('status'));
        }

        $beneficiaries = $query
            ->orderBy('tahun_program', 'desc')
            ->orderBy('nama_lengkap')
            ->get()
            ->map(fn (Beneficiary $b) => [
                'id' => $b->id,
                'nama_lengkap' => $b->nama_lengkap,
                'nik_sensor' => $b->nik_sensor,
                'alamat' => $b->alamat,
                'status_ekonomi' => $b->status_ekonomi,
                'titik_pemberdayaan' => $b->titik_pemberdayaan,
                'penanggung_jawab' => $b->penanggung_jawab,
                'tahun_program' => $b->tahun_program,
            ]);

        // Statistik untuk dashboard cards
        $totalPenerima = Beneficiary::count();
        $totalTitik = Beneficiary::distinct('titik_pemberdayaan')->count('titik_pemberdayaan');
        $totalTahun = Beneficiary::distinct('tahun_program')->count('tahun_program');

        // Data per tahun (untuk chart)
        $perTahun = Beneficiary::query()
            ->select('tahun_program', DB::raw('count(*) as total'))
            ->groupBy('tahun_program')
            ->orderBy('tahun_program')
            ->get()
            ->map(fn ($item) => [
                'tahun' => $item->tahun_program,
                'total' => $item->total,
            ]);

        // Data per status ekonomi (untuk chart)
        $perStatus = Beneficiary::query()
            ->select('status_ekonomi', DB::raw('count(*) as total'))
            ->groupBy('status_ekonomi')
            ->orderBy('total', 'desc')
            ->get()
            ->map(fn ($item) => [
                'status' => $item->status_ekonomi,
                'total' => $item->total,
            ]);

        // Data per titik pemberdayaan (untuk chart)
        $perTitik = Beneficiary::query()
            ->select('titik_pemberdayaan', DB::raw('count(*) as total'))
            ->groupBy('titik_pemberdayaan')
            ->orderBy('total', 'desc')
            ->get()
            ->map(fn ($item) => [
                'titik' => $item->titik_pemberdayaan,
                'total' => $item->total,
            ]);

        // Filter options
        $tahunOptions = Beneficiary::distinct()
            ->orderBy('tahun_program', 'desc')
            ->pluck('tahun_program');

        $titikOptions = Beneficiary::distinct()
            ->orderBy('titik_pemberdayaan')
            ->pluck('titik_pemberdayaan');

        $statusOptions = Beneficiary::distinct()
            ->orderBy('status_ekonomi')
            ->pluck('status_ekonomi');

        return Inertia::render('admin/beneficiaries/index', [
            'beneficiaries' => $beneficiaries,
            'stats' => [
                'total_penerima' => $totalPenerima,
                'total_titik' => $totalTitik,
                'total_tahun' => $totalTahun,
                'per_tahun' => $perTahun,
                'per_status' => $perStatus,
                'per_titik' => $perTitik,
            ],
            'filters' => [
                'tahun' => $request->input('tahun', ''),
                'titik' => $request->input('titik', ''),
                'status' => $request->input('status', ''),
            ],
            'filterOptions' => [
                'tahun' => $tahunOptions,
                'titik' => $titikOptions,
                'status' => $statusOptions,
            ],
        ]);
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx,csv,xls'],
        ], [
            'file.required' => 'File Excel wajib diunggah.',
            'file.mimes' => 'Format file harus .xlsx, .xls, atau .csv.',
        ]);

        $import = new BeneficiariesImport;

        try {
            DB::transaction(function () use ($request, $import): void {
                Excel::import($import, $request->file('file'));

                // Jika ada error validasi, rollback semua
                if (count($import->errors) > 0) {
                    throw new \RuntimeException(implode("\n", $import->errors));
                }
            });
        } catch (\RuntimeException $e) {
            return back()->with('error', 'Import gagal: ' . $e->getMessage());
        } catch (\Throwable $e) {
            return back()->with('error', 'Import gagal: Terjadi kesalahan saat memproses file. Pastikan format kolom sesuai template.');
        }

        $message = "Berhasil mengimport {$import->importedCount} data penerima manfaat.";

        if (count($import->skipped) > 0) {
            $message .= ' ' . count($import->skipped) . ' baris dilewati (NIK duplikat).';
        }

        return back()->with([
            'success' => $message,
            'skipped' => $import->skipped,
        ]);
    }

    public function export(): BinaryFileResponse
    {
        return Excel::download(new BeneficiariesExport, 'data-penerima-manfaat.xlsx');
    }

    public function downloadTemplate(): BinaryFileResponse
    {
        return Excel::download(new BeneficiariesTemplateExport, 'template-penerima-manfaat.xlsx');
    }

    public function destroy(Beneficiary $beneficiary): RedirectResponse
    {
        $beneficiary->delete();

        return back()->with('success', "Data \"{$beneficiary->nama_lengkap}\" berhasil dihapus.");
    }
}
