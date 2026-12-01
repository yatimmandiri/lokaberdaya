<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Support\ImageUploader;
use App\Support\ProgramStats;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProgramController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/programs/index', [
            'programs' => Program::query()
                ->with(['activities'])
                ->withCount('activities')
                ->orderBy('sort_order')
                ->get()
                ->map(function (Program $program): Program {
                    $program->setAttribute('stats_count', count(ProgramStats::for($program)));
                    $program->setAttribute('beneficiaries_count', ProgramStats::beneficiaries($program));

                    return $program->setAttribute('locations_count', ProgramStats::locations($program));
                }),
        ]);
    }

    public function edit(Program $program): Response
    {
        $settings = SiteSetting::allValues();

        return Inertia::render('admin/programs/edit', [
            'program' => $program,
            'peternakanSettings' => $program->slug === 'peternakan' ? [
                'peternakan_fattening_description' => $settings['peternakan_fattening_description'] ?? '',
                'peternakan_breeding_description' => $settings['peternakan_breeding_description'] ?? '',
            ] : null,
        ]);
    }

    public function update(Request $request, Program $program): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('programs', 'slug')->ignore($program)],
            'page_title' => ['nullable', 'string', 'max:255'],
            'short_description' => ['nullable', 'string'],
            'hero_description' => ['nullable', 'string'],
            'hero_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:8192'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $peternakanSettings = null;

        if ($program->slug === 'peternakan') {
            $peternakanSettings = $request->validate([
                'peternakan_fattening_description' => ['nullable', 'string'],
                'peternakan_breeding_description' => ['nullable', 'string'],
            ]);
        }

        $data = [
            'title' => $validated['title'],
            'slug' => $validated['slug'],
            'page_title' => $validated['page_title'] ?? null,
            'short_description' => $validated['short_description'] ?? null,
            'hero_description' => $validated['hero_description'] ?? null,
            'is_active' => $request->boolean('is_active'),
        ];

        if ($this->shouldRemoveImage($request, 'hero_image')) {
            ImageUploader::delete($program->hero_image);
            $data['hero_image'] = null;
        } elseif ($request->hasFile('hero_image')) {
            ImageUploader::delete($program->hero_image);
            $data['hero_image'] = ImageUploader::store($request->file('hero_image'), 'programs');
        }

        $program->update($data);

        if ($peternakanSettings !== null) {
            SiteSetting::setMany([
                'peternakan_fattening_description' => $peternakanSettings['peternakan_fattening_description'] ?? null,
                'peternakan_breeding_description' => $peternakanSettings['peternakan_breeding_description'] ?? null,
            ]);
        }

        $this->flashSuccess('Data program berhasil diperbarui.');

        return back();
    }
}
