<?php

namespace App\Http\Controllers\Admin;

use App\Exports\UmkmBeneficiaryTemplateExport;
use App\Http\Controllers\Controller;
use App\Imports\UmkmBeneficiariesImport;
use App\Models\UmkmBeneficiary;
use App\Models\UmkmRegion;
use App\Support\ImageUploader;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class UmkmRegionController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/umkm/index', [
            'regions' => UmkmRegion::query()
                ->withCount(['images', 'beneficiaries'])
                ->orderBy('sort_order')
                ->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/umkm/edit', [
            'region' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateRegion($request);

        $region = UmkmRegion::query()->create([
            'city' => $validated['city'],
            'description' => $validated['description'] ?? null,
            'long_description' => $validated['long_description'] ?? null,
            'gallery_title' => $validated['gallery_title'] ?? null,
            'gallery_description' => $validated['gallery_description'] ?? null,
            'sort_order' => $this->nextSortOrder(UmkmRegion::class),
        ]);

        $this->storeImages($request, $region);
        $this->storeBeneficiaries($request, $region);

        $this->flashSuccess('Wilayah UMKM berhasil ditambahkan.');

        return to_route('admin.umkm.beneficiaries.index', $region);
    }

    public function edit(UmkmRegion $region): Response
    {
        return Inertia::render('admin/umkm/edit', [
            'region' => $region->load(['images', 'beneficiaries']),
        ]);
    }

    public function beneficiaries(UmkmRegion $region): Response
    {
        return Inertia::render('admin/umkm/beneficiaries', [
            'region' => $region,
            'beneficiaries' => $region->beneficiaries()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(),
        ]);
    }

    public function update(Request $request, UmkmRegion $region): RedirectResponse
    {
        $validated = $this->validateRegion($request);

        $region->update([
            'city' => $validated['city'],
            'description' => $validated['description'] ?? null,
            'long_description' => $validated['long_description'] ?? null,
            'gallery_title' => $validated['gallery_title'] ?? null,
            'gallery_description' => $validated['gallery_description'] ?? null,
        ]);

        $removeIds = collect($request->input('remove_images', []))->map(fn ($id): int => (int) $id);

        if ($removeIds->isNotEmpty()) {
            foreach ($region->images()->whereIn('id', $removeIds)->get() as $image) {
                ImageUploader::delete($image->image_path);
                $image->delete();
            }
        }

        $this->storeImages($request, $region);

        $region->beneficiaries()->delete();
        $this->storeBeneficiaries($request, $region);

        $this->flashSuccess('Wilayah UMKM berhasil diperbarui.');

        return to_route('admin.umkm.beneficiaries.index', $region);
    }

    public function destroy(UmkmRegion $region): RedirectResponse
    {
        foreach ($region->images as $image) {
            ImageUploader::delete($image->image_path);
        }

        $region->delete();

        $this->flashSuccess('Wilayah UMKM berhasil dihapus.');

        return back();
    }

    public function importBeneficiaries(Request $request, UmkmRegion $region): JsonResponse
    {
        $validated = $request->validate([
            'beneficiaries_file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:4096'],
        ]);

        $import = new UmkmBeneficiariesImport;

        Excel::import($import, $validated['beneficiaries_file']);

        if ($import->beneficiaries->isEmpty() && $import->errors->isEmpty()) {
            return response()->json([
                'message' => 'File tidak berisi data penerima manfaat. Pastikan baris pertama adalah header kolom.',
                'beneficiaries' => [],
                'errors' => [],
            ], 422);
        }

        return response()->json([
            'message' => $import->beneficiaries->count().' baris berhasil dibaca dari '.$region->city.'.',
            'beneficiaries' => $import->beneficiaries->values(),
            'errors' => $import->errors->values(),
        ]);
    }

    public function downloadTemplate(): BinaryFileResponse
    {
        return Excel::download(
            new UmkmBeneficiaryTemplateExport,
            'template-penerima-manfaat-umkm.xlsx',
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function validateRegion(Request $request): array
    {
        return $request->validate([
            'city' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'long_description' => ['nullable', 'string'],
            'gallery_title' => ['nullable', 'string', 'max:255'],
            'gallery_description' => ['nullable', 'string'],
            'images' => ['nullable', 'array'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp,avif', 'max:8192'],
            'remove_images' => ['nullable', 'array'],
            'remove_images.*' => ['integer'],
            'beneficiaries' => ['nullable', 'array'],
            'beneficiaries.*.name' => ['nullable', 'string', 'max:255'],
            'beneficiaries.*.program' => ['nullable', 'string', 'max:255'],
            'beneficiaries.*.nik' => ['nullable', 'string', 'max:16', 'regex:/^\d{16}$/'],
            'beneficiaries.*.birth_place' => ['nullable', 'string', 'max:255'],
            'beneficiaries.*.birth_date' => ['nullable', 'date'],
            'beneficiaries.*.gender' => ['nullable', Rule::in(UmkmBeneficiary::GENDERS)],
            'beneficiaries.*.address' => ['nullable', 'string', 'max:1000'],
            'beneficiaries.*.regency' => ['nullable', 'string', 'max:255'],
            'beneficiaries.*.province' => ['nullable', 'string', 'max:255'],
            'beneficiaries.*.postal_code' => ['nullable', 'string', 'max:10'],
            'beneficiaries.*.status' => ['nullable', Rule::in(UmkmBeneficiary::STATUSES)],
            'beneficiaries.*.recipient_year' => ['nullable', 'integer', 'between:1900,2100'],
            'beneficiaries.*.exit_year' => ['nullable', 'integer', 'between:1900,2100'],
        ]);
    }

    private function storeImages(Request $request, UmkmRegion $region): void
    {
        foreach ($request->file('images', []) as $index => $file) {
            $region->images()->create([
                'image_path' => ImageUploader::store($file, 'umkm'),
                'sort_order' => $region->images()->count() + $index,
            ]);
        }
    }

    private function storeBeneficiaries(Request $request, UmkmRegion $region): void
    {
        foreach ($request->input('beneficiaries', []) as $index => $beneficiary) {
            $data = $this->normalizeBeneficiary($beneficiary);

            if ($data === null) {
                continue;
            }

            $region->beneficiaries()->create($data + ['sort_order' => $index]);
        }
    }

    /**
     * @return array<string, string|int|null>|null
     */
    private function normalizeBeneficiary(mixed $beneficiary): ?array
    {
        if (! is_array($beneficiary)) {
            return null;
        }

        $value = static function (string $key) use ($beneficiary): ?string {
            $text = trim((string) ($beneficiary[$key] ?? ''));

            return $text === '' ? null : $text;
        };

        $name = $value('name');
        $program = $value('program');
        $recipientYear = $value('recipient_year');
        $exitYear = $value('exit_year');

        if ($name === null || $program === null) {
            return null;
        }

        return [
            'name' => $name,
            'program' => $program,
            'nik' => $value('nik'),
            'birth_place' => $value('birth_place'),
            'birth_date' => $value('birth_date'),
            'gender' => $value('gender'),
            'address' => $value('address'),
            'regency' => $value('regency'),
            'province' => $value('province'),
            'postal_code' => $value('postal_code'),
            'status' => $value('status'),
            'recipient_year' => $recipientYear === null ? null : (int) $recipientYear,
            'exit_year' => $exitYear === null ? null : (int) $exitYear,
        ];
    }
}
