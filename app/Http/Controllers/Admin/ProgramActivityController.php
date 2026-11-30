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

        if ($request->hasFile('image')) {
            ImageUploader::delete($activity->image_path);
            $data['image_path'] = ImageUploader::store($request->file('image'), 'activities');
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
            'details' => ['nullable', 'string'],
            'long_description' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:8192'],
        ]);

        return [
            'city' => $validated['city'],
            'category' => $validated['category'] ?? null,
            'long_description' => $validated['long_description'] ?? null,
        ];
    }

    /**
     * @return array<int, string>
     */
    private function detailItems(Request $request): array
    {
        return collect(preg_split('/\R/', (string) $request->input('details', '')) ?: [])
            ->map(fn (string $item): string => trim($item))
            ->filter()
            ->values()
            ->all();
    }
}
