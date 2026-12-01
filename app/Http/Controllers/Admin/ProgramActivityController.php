<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\ProgramActivity;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProgramActivityController extends Controller
{
    public function index(Program $program): Response|RedirectResponse
    {
        if ($redirect = $this->redirectUmkmProgram($program)) {
            return $redirect;
        }

        return Inertia::render('admin/programs/activities/index', [
            'program' => $program,
            'activities' => $program->activities()->get(),
        ]);
    }

    public function create(Program $program): Response|RedirectResponse
    {
        if ($redirect = $this->redirectUmkmProgram($program)) {
            return $redirect;
        }

        return Inertia::render('admin/programs/activities/edit', [
            'program' => $program,
            'activity' => null,
        ]);
    }

    public function store(Request $request, Program $program): RedirectResponse
    {
        if ($redirect = $this->redirectUmkmProgram($program)) {
            return $redirect;
        }

        $validated = $this->validateActivity($request);

        $program->activities()->create([
            ...$validated,
            'sort_order' => $this->nextSortOrder(ProgramActivity::class),
            'detail_items' => $this->detailItems($request),
            'image_path' => ImageUploader::store($request->file('image'), 'activities'),
            'testimonial_image_path' => ImageUploader::store($request->file('testimonial_image'), 'activities'),
        ]);

        $this->flashSuccess('Kegiatan berhasil ditambahkan.');

        return to_route('admin.programs.activities.index', $program);
    }

    public function edit(Program $program, ProgramActivity $activity): Response|RedirectResponse
    {
        if ($redirect = $this->redirectUmkmProgram($program)) {
            return $redirect;
        }

        abort_unless($activity->program_id === $program->id, 404);

        return Inertia::render('admin/programs/activities/edit', [
            'program' => $program,
            'activity' => $activity,
        ]);
    }

    public function update(Request $request, Program $program, ProgramActivity $activity): RedirectResponse
    {
        if ($redirect = $this->redirectUmkmProgram($program)) {
            return $redirect;
        }

        abort_unless($activity->program_id === $program->id, 404);

        $validated = $this->validateActivity($request);
        $data = [
            ...$validated,
            'detail_items' => $this->detailItems($request),
        ];

        if ($this->shouldRemoveImage($request, 'image')) {
            ImageUploader::delete($activity->image_path);
            $data['image_path'] = null;
        } elseif ($request->hasFile('image')) {
            ImageUploader::delete($activity->image_path);
            $data['image_path'] = ImageUploader::store($request->file('image'), 'activities');
        }

        if ($this->shouldRemoveImage($request, 'testimonial_image')) {
            ImageUploader::delete($activity->testimonial_image_path);
            $data['testimonial_image_path'] = null;
        } elseif ($request->hasFile('testimonial_image')) {
            ImageUploader::delete($activity->testimonial_image_path);
            $data['testimonial_image_path'] = ImageUploader::store($request->file('testimonial_image'), 'activities');
        }

        $activity->update($data);

        $this->flashSuccess('Kegiatan berhasil diperbarui.');

        return to_route('admin.programs.activities.index', $program);
    }

    public function destroy(Program $program, ProgramActivity $activity): RedirectResponse
    {
        if ($redirect = $this->redirectUmkmProgram($program)) {
            return $redirect;
        }

        abort_unless($activity->program_id === $program->id, 404);

        ImageUploader::delete($activity->image_path);
        ImageUploader::delete($activity->testimonial_image_path);
        $activity->delete();

        $this->flashSuccess('Kegiatan berhasil dihapus.');

        return back();
    }

    private function redirectUmkmProgram(Program $program): ?RedirectResponse
    {
        if ($program->slug !== 'umkm') {
            return null;
        }

        $this->flashInfo('Program UMKM Bangkit tidak menggunakan kegiatan. Kelola penerima manfaat lewat Program Pemberdayaan → UMKM Bangkit → Kelola PM.');

        return to_route('admin.umkm.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateActivity(Request $request): array
    {
        $validated = $request->validate([
            'city' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'start_program' => ['nullable', 'string', 'max:255'],
            'land_area' => ['nullable', 'string', 'max:255'],
            'total_harvest' => ['nullable', 'string', 'max:255'],
            'beneficiaries' => ['nullable', 'string', 'max:255'],
            'extra_details' => ['nullable', 'string'],
            'long_description' => ['nullable', 'string'],
            'intervention_title' => ['nullable', 'string', 'max:255'],
            'intervention_description' => ['nullable', 'string'],
            'testimonial_quote' => ['nullable', 'string'],
            'testimonial_author' => ['nullable', 'string', 'max:255'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:8192'],
            'testimonial_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:8192'],
        ]);

        return [
            'city' => $validated['city'],
            'category' => $validated['category'] ?? null,
            'long_description' => $validated['long_description'] ?? null,
            'intervention_title' => $validated['intervention_title'] ?? null,
            'intervention_description' => $validated['intervention_description'] ?? null,
            'testimonial_quote' => $validated['testimonial_quote'] ?? null,
            'testimonial_author' => $validated['testimonial_author'] ?? null,
        ];
    }

    /**
     * Susun ringkasan terstruktur sebagai baris detail_items agar statistik
     * program (ProgramStats) tetap terbaca dari satu sumber yang sama.
     *
     * @return array<int, string>
     */
    private function detailItems(Request $request): array
    {
        $summaryFields = [
            'Lokasi' => 'location',
            'Start Program' => 'start_program',
            'Luasan Lahan' => 'land_area',
            'Total Hasil Panen' => 'total_harvest',
            'Jumlah PM' => 'beneficiaries',
        ];

        $summaryLines = [];

        foreach ($summaryFields as $label => $key) {
            $value = trim((string) $request->input($key, ''));

            if ($value !== '') {
                $summaryLines[] = "{$label}: {$value}";
            }
        }

        $extraLines = collect(preg_split('/\R/', (string) $request->input('extra_details', '')) ?: [])
            ->map(fn (string $item): string => trim($item))
            ->filter()
            ->reject(function (string $item) use ($summaryFields): bool {
                foreach (array_keys($summaryFields) as $label) {
                    if (preg_match('/^'.preg_quote($label, '/').'\s*:/iu', $item)) {
                        return true;
                    }
                }

                return false;
            })
            ->values()
            ->all();

        return [...$summaryLines, ...$extraLines];
    }
}
