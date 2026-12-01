<?php

namespace App\Http\Controllers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Inertia\Inertia;

abstract class Controller
{
    protected function flashSuccess(string $message): void
    {
        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $message,
        ]);
    }

    protected function flashInfo(string $message): void
    {
        Inertia::flash('toast', [
            'type' => 'info',
            'message' => $message,
        ]);
    }

    /**
     * Form admin menandai penghapusan gambar lewat field `remove_<nama>`.
     */
    protected function shouldRemoveImage(Request $request, string $field): bool
    {
        return $request->boolean("remove_{$field}");
    }

    /**
     * @param  class-string<Model>  $model
     */
    protected function nextSortOrder(string $model): int
    {
        return (int) $model::query()->max('sort_order') + 1;
    }
}
