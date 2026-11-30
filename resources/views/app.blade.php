<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
        <style>
            html {
                background-color: #f7f9f0;
            }
        </style>

        <link rel="icon" type="image/webp" href="{{ asset('favicon-lba.webp') }}">
        <link rel="icon" type="image/png" href="{{ asset('favicon-lba.png') }}">
        <link rel="apple-touch-icon" href="{{ asset('favicon-lba.png') }}">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased bg-[#f7f9f0] text-gray-900">
        <x-inertia::app />
    </body>
</html>