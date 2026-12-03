<?php

namespace App\Imports;

use App\Models\UmkmBeneficiary;
use DateTimeImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;
use Throwable;

class UmkmBeneficiariesImport implements ToCollection, WithHeadingRow
{
    /**
     * Header aliases are matched against the slug of the Excel heading.
     * RT/RW/Kelurahan/Kecamatan are no longer imported; write them in Alamat.
     * Bidang Program is matched before Program when a file contains both.
     *
     * @var array<string, list<string>>
     */
    private const array HEADING_ALIASES = [
        'name' => ['name', 'nama', 'nama_lengkap', 'nama_sesuai_ktp', 'nama_penerima'],
        'program' => ['bidang_program', 'program', 'bidang_usaha', 'jenis_usaha', 'usaha'],
        'nik' => ['nik', 'no_ktp', 'nomor_ktp', 'nomer_ktp'],
        'birth_place' => ['birth_place', 'tempat_lahir', 'kota_lahir'],
        'birth_date' => ['birth_date', 'tanggal_lahir', 'tgl_lahir'],
        'gender' => ['gender', 'jenis_kelamin', 'jk'],
        'address' => ['address', 'alamat', 'alamat_lengkap'],
        'regency' => ['regency', 'kabupatenkota', 'kotakabupaten', 'kota_kabupaten', 'kabupaten_kota', 'kota', 'kabupaten'],
        'province' => ['province', 'provinsi'],
        'postal_code' => ['postal_code', 'kode_pos', 'kode_pos_opsional'],
        'recipient_year' => ['recipient_year', 'tahun_penerima', 'tahun_menerima', 'tahun'],
        'exit_year' => ['exit_year', 'tahun_exit', 'tahun_keluar'],
        'status' => ['status', 'status_yatimdhuafa', 'status_penerima', 'status_ekonomi'],
    ];

    /**
     * @var Collection<int, array<string, string|null>>
     */
    public Collection $beneficiaries;

    /**
     * @var Collection<int, string>
     */
    public Collection $errors;

    public function __construct()
    {
        $this->beneficiaries = collect();
        $this->errors = collect();
    }

    public function collection(Collection $rows): void
    {
        foreach ($rows as $index => $row) {
            $rowNumber = (int) $index + 2;
            $raw = $row instanceof Collection ? $row->toArray() : (array) $row;
            $values = $this->mapRow($raw);

            if ($this->isEmptyRow($values)) {
                continue;
            }

            $validator = Validator::make($values, $this->rules(), $this->messages(), $this->attributes());

            if ($validator->fails()) {
                $messages = implode(' ', $validator->errors()->all());
                $this->errors->push("Baris {$rowNumber}: {$messages}");

                continue;
            }

            $this->beneficiaries->push([
                'name' => $values['name'],
                'program' => $values['program'],
                'nik' => $values['nik'],
                'birth_place' => $values['birth_place'],
                'birth_date' => $values['birth_date'],
                'gender' => $values['gender'],
                'address' => $values['address'],
                'regency' => $values['regency'],
                'province' => $values['province'],
                'postal_code' => $values['postal_code'],
                'recipient_year' => $values['recipient_year'],
                'exit_year' => $values['exit_year'],
                'status' => $values['status'],
            ]);
        }
    }

    /**
     * @param  array<array-key, mixed>  $row
     * @return array<string, string|null>
     */
    private function mapRow(array $row): array
    {
        $headings = [];

        foreach ($row as $key => $value) {
            $headings[Str::slug((string) $key, '_')] = $value;
        }

        $mapped = [];

        foreach (self::HEADING_ALIASES as $field => $aliases) {
            $value = null;

            foreach ($aliases as $alias) {
                if (array_key_exists($alias, $headings)) {
                    $value = $headings[$alias];

                    break;
                }
            }

            $mapped[$field] = $this->normalizeValue($field, $value);
        }

        return $mapped;
    }

    private function normalizeValue(string $field, mixed $value): ?string
    {
        if ($field === 'birth_date') {
            return $this->normalizeDate($value);
        }

        if ($field === 'gender') {
            return $this->normalizeGender($value);
        }

        if ($field === 'status') {
            return $this->normalizeStatus($value);
        }

        if ($field === 'recipient_year' || $field === 'exit_year') {
            return $this->normalizeYear($value);
        }

        $text = $this->stringValue($value);

        if ($field === 'nik' && $text !== null) {
            $digits = preg_replace('/\D+/', '', $text) ?? '';

            return $digits === '' ? null : $digits;
        }

        return $text;
    }

    private function normalizeDate(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if ($value instanceof DateTimeImmutable) {
            return $value->format('Y-m-d');
        }

        if (is_int($value) || is_float($value)) {
            if ($value < 1 || $value > 100000) {
                return null;
            }

            try {
                return ExcelDate::excelToDateTimeObject((float) $value)->format('Y-m-d');
            } catch (Throwable) {
                return null;
            }
        }

        $text = $this->stringValue($value);

        if ($text === null || $text === '') {
            return null;
        }

        foreach (['Y-m-d', 'd/m/Y', 'd-m-Y', 'd.m.Y', 'Y/m/d'] as $format) {
            $parsed = DateTimeImmutable::createFromFormat('!'.$format, $text);
            $errors = DateTimeImmutable::getLastErrors();

            if ($parsed !== false && ($errors === false || ($errors['warning_count'] === 0 && $errors['error_count'] === 0))) {
                return $parsed->format('Y-m-d');
            }
        }

        try {
            return (new DateTimeImmutable($text))->format('Y-m-d');
        } catch (Throwable) {
            return null;
        }
    }

    private function normalizeGender(mixed $value): ?string
    {
        $text = $this->stringValue($value);

        if ($text === null || $text === '') {
            return null;
        }

        $slug = Str::slug($text, '-');

        return match ($slug) {
            'l', 'laki-laki', 'laki', 'pria', 'male' => UmkmBeneficiary::GENDERS[0],
            'p', 'perempuan', 'wanita', 'female' => UmkmBeneficiary::GENDERS[1],
            default => $text,
        };
    }

    private function normalizeStatus(mixed $value): ?string
    {
        $text = $this->stringValue($value);

        if ($text === null || $text === '') {
            return null;
        }

        $slug = Str::slug($text, '-');

        return match ($slug) {
            'y', 'yatim' => UmkmBeneficiary::STATUSES[0],
            'd', 'dhuafa' => UmkmBeneficiary::STATUSES[1],
            default => $slug,
        };
    }

    private function normalizeYear(mixed $value): ?string
    {
        $text = $this->stringValue($value);

        if ($text === null) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', $text) ?? '';

        return $digits === '' ? $text : $digits;
    }

    private function stringValue(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        if ($value instanceof DateTimeImmutable) {
            return $value->format('Y-m-d');
        }

        if (is_bool($value)) {
            return $value ? '1' : '0';
        }

        if (is_array($value) || is_object($value)) {
            return null;
        }

        return trim((string) $value) ?: null;
    }

    /**
     * @param  array<string, string|null>  $values
     */
    private function isEmptyRow(array $values): bool
    {
        foreach ($values as $value) {
            if ($value !== null && $value !== '') {
                return false;
            }
        }

        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    private function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'program' => ['required', 'string', 'max:255'],
            'nik' => ['nullable', 'string', 'regex:/^\d{16}$/'],
            'birth_place' => ['nullable', 'string', 'max:255'],
            'birth_date' => ['nullable', 'date_format:Y-m-d'],
            'gender' => ['nullable', Rule::in(UmkmBeneficiary::GENDERS)],
            'address' => ['nullable', 'string', 'max:1000'],
            'regency' => ['nullable', 'string', 'max:255'],
            'province' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:10'],
            'recipient_year' => ['nullable', 'integer', 'between:1900,2100'],
            'exit_year' => ['nullable', 'integer', 'between:1900,2100'],
            'status' => ['nullable', Rule::in(UmkmBeneficiary::STATUSES)],
        ];
    }

    /**
     * @return array<string, string>
     */
    private function messages(): array
    {
        return [
            'nik.regex' => 'NIK harus 16 digit angka. Simpan kolom NIK sebagai teks di Excel.',
            'status.in' => 'Status harus Yatim atau Dhuafa.',
            'recipient_year.between' => 'Tahun penerima harus antara 1900 dan 2100.',
            'exit_year.between' => 'Tahun exit harus antara 1900 dan 2100.',
            'gender.in' => 'Jenis kelamin harus Laki-laki atau Perempuan.',
        ];
    }

    /**
     * @return array<string, string>
     */
    private function attributes(): array
    {
        return [
            'name' => 'Nama',
            'program' => 'Bidang program',
            'nik' => 'NIK',
            'birth_place' => 'Tempat lahir',
            'birth_date' => 'Tanggal lahir',
            'gender' => 'Jenis kelamin',
            'address' => 'Alamat',
            'regency' => 'Kota/Kabupaten',
            'province' => 'Provinsi',
            'postal_code' => 'Kode pos',
            'recipient_year' => 'Tahun penerima',
            'exit_year' => 'Tahun exit',
            'status' => 'Status',
        ];
    }
}
