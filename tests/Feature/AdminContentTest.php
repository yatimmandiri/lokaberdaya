<?php

use App\Exports\UmkmBeneficiaryTemplateExport;
use App\Models\ContactMessage;
use App\Models\CoreValue;
use App\Models\HeroSlide;
use App\Models\Partner;
use App\Models\Post;
use App\Models\PostCategory;
use App\Models\Program;
use App\Models\ProgramActivity;
use App\Models\SiteSetting;
use App\Models\Testimonial;
use App\Models\UmkmRegion;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Maatwebsite\Excel\Excel as ExcelWriter;
use Maatwebsite\Excel\Facades\Excel;

beforeEach(function () {
    Storage::fake('public');
    $this->seed(ContentSeeder::class);

    $this->actingAs(User::factory()->create());
});

test('admin can update site settings', function () {
    $this->put(route('admin.settings.update'), [
        'site_name' => 'Loka Baru',
        'site_tagline' => 'Tagline baru',
        'phone' => '08123456789',
        'email' => 'halo@example.com',
        'address' => 'Jl. Baru No. 1',
    ])->assertRedirect();

    expect(SiteSetting::get('site_name'))->toBe('Loka Baru')
        ->and(SiteSetting::get('phone'))->toBe('08123456789');
});

test('admin can create update and delete a hero slide', function () {
    $this->post(route('admin.hero-slides.store'), [
        'image' => UploadedFile::fake()->image('hero.jpg'),
        'title' => 'Slide Baru',
        'subtitle' => 'Subjudul',
        'sort_order' => 2,
        'is_active' => true,
    ])->assertRedirect();

    $slide = HeroSlide::query()->where('title', 'Slide Baru')->firstOrFail();
    expect($slide->image_path)->not->toBeNull();

    $this->put(route('admin.hero-slides.update', $slide), [
        'title' => 'Slide Diperbarui',
        'sort_order' => 5,
        'is_active' => false,
    ])->assertRedirect();

    expect($slide->fresh())
        ->title->toBe('Slide Diperbarui')
        ->is_active->toBeFalse();

    $this->delete(route('admin.hero-slides.destroy', $slide))->assertRedirect();

    $this->assertDatabaseMissing('hero_slides', ['id' => $slide->id]);
});

test('sort order is assigned automatically and preserved on update', function () {
    $nextOrder = (int) HeroSlide::query()->max('sort_order') + 1;

    $this->post(route('admin.hero-slides.store'), [
        'image' => UploadedFile::fake()->image('auto-order.jpg'),
        'title' => 'Slide Otomatis',
    ])->assertRedirect();

    $slide = HeroSlide::query()->where('title', 'Slide Otomatis')->firstOrFail();

    expect($slide->sort_order)->toBe($nextOrder);

    $this->put(route('admin.hero-slides.update', $slide), [
        'title' => 'Slide Otomatis Diubah',
    ])->assertRedirect();

    expect($slide->fresh()->sort_order)->toBe($nextOrder);
});

test('admin can update a program without manual statistics', function () {
    $program = Program::query()->firstOrFail();

    $this->put(route('admin.programs.update', $program), [
        'title' => 'Program Diperbarui',
        'slug' => $program->slug.'-baru',
        'page_title' => 'Halaman Program',
        'short_description' => 'Deskripsi singkat',
        'hero_description' => 'Deskripsi hero',
        'sort_order' => 1,
        'is_active' => true,
        'stats' => [
            ['label' => 'Manual', 'value' => '999', 'icon' => 'users', 'sort_order' => 0],
        ],
    ])->assertRedirect();

    expect($program->fresh()->title)->toBe('Program Diperbarui');

    $this->assertDatabaseCount('program_stats', 0);
});

test('admin can create update and delete a program activity with all public content', function () {
    $program = Program::query()->firstOrFail();

    $this->post(route('admin.programs.activities.store', $program), [
        'city' => 'Kota Baru',
        'category' => 'Fattening',
        'location' => 'Desa A',
        'start_program' => 'Jan 2025',
        'land_area' => '5 Ha',
        'total_harvest' => '30 Ton',
        'beneficiaries' => '13',
        'extra_details' => "Mitra: Kelompok Tani Mandiri\nLokasi: baris yang diabaikan",
        'long_description' => 'Penjelasan',
        'intervention_title' => 'Intervensi Uji',
        'intervention_description' => 'Deskripsi intervensi uji',
        'testimonial_quote' => 'Kutipan uji',
        'testimonial_author' => 'Nama Uji',
        'image' => UploadedFile::fake()->image('activity.jpg'),
        'testimonial_image' => UploadedFile::fake()->image('testimonial.jpg'),
    ])->assertRedirect();

    $activity = ProgramActivity::query()->where('city', 'Kota Baru')->firstOrFail();

    expect($activity->detail_items)->toBe([
        'Lokasi: Desa A',
        'Start Program: Jan 2025',
        'Luasan Lahan: 5 Ha',
        'Total Hasil Panen: 30 Ton',
        'Jumlah PM: 13',
        'Mitra: Kelompok Tani Mandiri',
    ])
        ->and($activity->intervention_title)->toBe('Intervensi Uji')
        ->and($activity->intervention_description)->toBe('Deskripsi intervensi uji')
        ->and($activity->testimonial_quote)->toBe('Kutipan uji')
        ->and($activity->testimonial_author)->toBe('Nama Uji')
        ->and($activity->testimonial_image_path)->not->toBeNull()
        ->and($activity->testimonial_image_url)->not->toBeNull();

    $testimonialPath = $activity->testimonial_image_path;

    $this->put(route('admin.programs.activities.update', [$program, $activity]), [
        'city' => 'Kota Diperbarui',
        'beneficiaries' => '20',
        'extra_details' => 'Poin baru',
        'intervention_title' => 'Intervensi Diperbarui',
        'testimonial_quote' => 'Kutipan diperbarui',
        'testimonial_author' => 'Nama Diperbarui',
    ])->assertRedirect();

    expect($activity->fresh())
        ->city->toBe('Kota Diperbarui')
        ->detail_items->toBe(['Jumlah PM: 20', 'Poin baru'])
        ->intervention_title->toBe('Intervensi Diperbarui')
        ->testimonial_quote->toBe('Kutipan diperbarui')
        ->testimonial_author->toBe('Nama Diperbarui')
        ->testimonial_image_path->toBe($testimonialPath)
        ->long_description->toBeNull();

    $this->delete(route('admin.programs.activities.destroy', [$program, $activity]))
        ->assertRedirect();

    $this->assertDatabaseMissing('program_activities', ['id' => $activity->id]);
});

test('public program activity page receives editable intervention and testimonial content', function () {
    $program = Program::query()->where('slug', 'agriculture')->firstOrFail();
    $activity = $program->activities()->firstOrFail();

    $activity->update([
        'intervention_title' => 'Judul Intervensi Publik',
        'intervention_description' => 'Deskripsi intervensi publik',
        'testimonial_quote' => 'Kutipan testimoni publik',
        'testimonial_author' => 'Penulis Publik',
    ]);

    $this->get(route('program.activity', [$program->slug, Str::slug($activity->city)]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('program-activity')
            ->where('activity.intervention_title', 'Judul Intervensi Publik')
            ->where('activity.intervention_description', 'Deskripsi intervensi publik')
            ->where('activity.testimonial_quote', 'Kutipan testimoni publik')
            ->where('activity.testimonial_author', 'Penulis Publik'));
});

test('admin can remove uploaded images from every image field', function () {
    // Pengaturan situs: logo
    SiteSetting::setMany(['logo' => 'settings/logo.jpg']);
    Storage::disk('public')->put('settings/logo.jpg', 'logo');

    $this->put(route('admin.settings.update'), [
        'remove_logo' => true,
    ])->assertRedirect();

    expect(SiteSetting::get('logo'))->toBeNull();
    Storage::disk('public')->assertMissing('settings/logo.jpg');

    // Halaman tentang: gambar
    SiteSetting::setMany(['about_image' => 'settings/about.jpg']);
    Storage::disk('public')->put('settings/about.jpg', 'about');

    $this->put(route('admin.about.update'), [
        'remove_about_image' => true,
    ])->assertRedirect();

    expect(SiteSetting::get('about_image'))->toBeNull();
    Storage::disk('public')->assertMissing('settings/about.jpg');

    // Slide hero
    $slide = HeroSlide::query()->create([
        'image_path' => 'hero/slide.jpg',
        'title' => 'Slide Hapus',
    ]);
    Storage::disk('public')->put('hero/slide.jpg', 'hero');

    $this->put(route('admin.hero-slides.update', $slide), [
        'remove_image' => true,
    ])->assertRedirect();

    expect($slide->fresh()->image_path)->toBeNull();
    Storage::disk('public')->assertMissing('hero/slide.jpg');

    // Testimoni
    $testimonial = Testimonial::query()->create([
        'quote' => 'Kutipan uji',
        'name' => 'Nama Uji',
        'photo_path' => 'testimonials/photo.jpg',
    ]);
    Storage::disk('public')->put('testimonials/photo.jpg', 'photo');

    $this->put(route('admin.testimonials.update', $testimonial), [
        'quote' => 'Kutipan uji',
        'name' => 'Nama Uji',
        'remove_photo' => true,
    ])->assertRedirect();

    expect($testimonial->fresh()->photo_path)->toBeNull();
    Storage::disk('public')->assertMissing('testimonials/photo.jpg');

    // Mitra
    $partner = Partner::query()->create([
        'name' => 'Mitra Uji',
        'logo_path' => 'partners/logo.jpg',
    ]);
    Storage::disk('public')->put('partners/logo.jpg', 'logo');

    $this->put(route('admin.partners.update', $partner), [
        'name' => 'Mitra Uji',
        'remove_logo' => true,
    ])->assertRedirect();

    expect($partner->fresh()->logo_path)->toBeNull();
    Storage::disk('public')->assertMissing('partners/logo.jpg');

    // Artikel blog
    $post = Post::query()->create([
        'title' => 'Artikel Uji',
        'slug' => 'artikel-hapus-gambar',
        'image_path' => 'posts/cover.jpg',
    ]);
    Storage::disk('public')->put('posts/cover.jpg', 'cover');

    $this->put(route('admin.posts.update', $post), [
        'title' => 'Artikel Uji',
        'slug' => 'artikel-hapus-gambar',
        'remove_image' => true,
    ])->assertRedirect();

    expect($post->fresh()->image_path)->toBeNull();
    Storage::disk('public')->assertMissing('posts/cover.jpg');

    // Gambar hero program
    $program = Program::query()->where('slug', 'agriculture')->firstOrFail();
    $program->update(['hero_image' => 'programs/hero.jpg']);
    Storage::disk('public')->put('programs/hero.jpg', 'hero');

    $this->put(route('admin.programs.update', $program), [
        'title' => $program->title,
        'slug' => $program->slug,
        'remove_hero_image' => true,
    ])->assertRedirect();

    expect($program->fresh()->hero_image)->toBeNull();
    Storage::disk('public')->assertMissing('programs/hero.jpg');

    // Gambar kegiatan dan foto testimoni kegiatan
    $activity = $program->activities()->firstOrFail();
    $activity->update([
        'image_path' => 'activities/main.jpg',
        'testimonial_image_path' => 'activities/testimonial.jpg',
    ]);
    Storage::disk('public')->put('activities/main.jpg', 'main');
    Storage::disk('public')->put('activities/testimonial.jpg', 'testimonial');

    $this->put(route('admin.programs.activities.update', [$program, $activity]), [
        'city' => $activity->city,
        'remove_image' => true,
        'remove_testimonial_image' => true,
    ])->assertRedirect();

    expect($activity->fresh())
        ->image_path->toBeNull()
        ->testimonial_image_path->toBeNull();
    Storage::disk('public')->assertMissing('activities/main.jpg');
    Storage::disk('public')->assertMissing('activities/testimonial.jpg');
});

test('umkm program redirects activity management to beneficiary regions', function () {
    $program = Program::query()->where('slug', 'umkm')->firstOrFail();

    $this->get(route('admin.programs.activities.index', $program))
        ->assertRedirect(route('admin.umkm.index'));
    $this->get(route('admin.programs.activities.create', $program))
        ->assertRedirect(route('admin.umkm.index'));

    $this->post(route('admin.programs.activities.store', $program), [
        'city' => 'Kota Yang Tidak Dipakai',
    ])->assertRedirect(route('admin.umkm.index'));

    $this->assertDatabaseMissing('program_activities', ['city' => 'Kota Yang Tidak Dipakai']);
});

test('admin can create update and delete an umkm region with images and beneficiaries', function () {
    $storeResponse = $this->post(route('admin.umkm.store'), [
        'city' => 'Kota UMKM',
        'description' => 'Deskripsi wilayah',
        'sort_order' => 2,
        'images' => [UploadedFile::fake()->image('one.jpg'), UploadedFile::fake()->image('two.jpg')],
        'beneficiaries' => [
            [
                'name' => 'Budi',
                'program' => 'Pendampingan Kopi',
                'nik' => '1234567890123456',
                'birth_place' => 'Surabaya',
                'birth_date' => '1990-01-01',
                'gender' => 'laki-laki',
                'address' => 'Jl. Test No. 1',
                'regency' => 'Surabaya',
                'province' => 'Jawa Timur',
                'postal_code' => '60111',
                'recipient_year' => 2025,
                'status' => 'yatim',
            ],
            [
                'name' => 'Sari',
                'program' => 'Pendampingan Batik',
                'status' => 'dhuafa',
                'recipient_year' => 2026,
            ],
        ],
    ])->assertRedirect();

    $region = UmkmRegion::query()->where('city', 'Kota UMKM')->firstOrFail();

    $storeResponse->assertRedirect(
        route('admin.umkm.beneficiaries.index', $region),
    );

    expect($region->images)->toHaveCount(2)
        ->and($region->beneficiaries)->toHaveCount(2);

    $budi = $region->beneficiaries->firstWhere('name', 'Budi');

    expect($budi->nik)->toBe('1234567890123456')
        ->and($budi->birth_date->format('Y-m-d'))->toBe('1990-01-01')
        ->and($budi->gender)->toBe('laki-laki')
        ->and($budi->address)->toBe('Jl. Test No. 1')
        ->and($budi->regency)->toBe('Surabaya')
        ->and($budi->province)->toBe('Jawa Timur')
        ->and($budi->postal_code)->toBe('60111')
        ->and($budi->program)->toBe('Pendampingan Kopi')
        ->and($budi->status)->toBe('yatim')
        ->and($budi->recipient_year)->toBe(2025);

    $updateResponse = $this->put(route('admin.umkm.update', $region), [
        'city' => 'Kota UMKM Baru',
        'description' => 'Deskripsi baru',
        'sort_order' => 3,
        'remove_images' => [$region->images->first()->id],
        'beneficiaries' => [
            ['name' => 'Andi', 'program' => 'Pendampingan Tenun'],
        ],
    ])->assertRedirect();

    $updateResponse->assertRedirect(
        route('admin.umkm.beneficiaries.index', $region),
    );

    $region->refresh();

    expect($region->city)->toBe('Kota UMKM Baru')
        ->and($region->images)->toHaveCount(1)
        ->and($region->beneficiaries)->toHaveCount(1)
        ->and($region->beneficiaries->first()->name)->toBe('Andi');

    $this->delete(route('admin.umkm.destroy', $region))->assertRedirect();

    $this->assertDatabaseMissing('umkm_regions', ['id' => $region->id]);
});

test('admin can edit public content for an umkm region', function () {
    $region = UmkmRegion::query()->where('city', 'Banyuwangi')->firstOrFail();

    $this->get(route('admin.umkm.edit', $region))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/umkm/edit')
            ->where('region.description', 'Terdapat 3 pelaku usaha yang telah mendapatkan pendampingan dan permodalan di wilayah ini.')
            ->where('region.gallery_title', 'Penerima Manfaat di Banyuwangi')
        );

    $description = 'Ringkasan wilayah yang diedit admin.';
    $longDescription = "Paragraf pertama tentang UMKM Banyuwangi.\n\nParagraf kedua tentang dampak pendampingan.";
    $galleryTitle = 'Galeri Pelaku UMKM Banyuwangi';
    $galleryDescription = 'Dokumentasi kegiatan dan produk unggulan binaan.';

    $this->put(route('admin.umkm.update', $region), [
        'city' => $region->city,
        'description' => $description,
        'long_description' => $longDescription,
        'gallery_title' => $galleryTitle,
        'gallery_description' => $galleryDescription,
        'beneficiaries' => [
            ['name' => 'Nur Jannah', 'business' => 'Pentol Tahu'],
        ],
    ])->assertRedirect(route('admin.umkm.beneficiaries.index', $region));

    $region->refresh();

    expect($region->description)->toBe($description)
        ->and($region->long_description)->toBe($longDescription)
        ->and($region->gallery_title)->toBe($galleryTitle)
        ->and($region->gallery_description)->toBe($galleryDescription);

    $program = Program::query()->where('slug', 'umkm')->firstOrFail();

    $this->get(route('program.activity', [$program->slug, Str::slug($region->city)]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('umkm-region')
            ->where('region.description', $description)
            ->where('region.long_description', $longDescription)
            ->where('region.gallery_title', $galleryTitle)
            ->where('region.gallery_description', $galleryDescription)
        );
});

test('admin can view a read-only beneficiary table for a region', function () {
    $region = UmkmRegion::query()->create([
        'city' => 'Wilayah Tabel',
        'sort_order' => 99,
    ]);

    $beneficiary = $region->beneficiaries()->create([
        'name' => 'Penerima Tabel',
        'program' => 'Pendampingan Kerajinan',
        'nik' => '1111111111111111',
        'birth_place' => 'Bandung',
        'birth_date' => '1985-05-12',
        'gender' => 'perempuan',
        'address' => 'Jl. Contoh No. 5',
        'regency' => 'Bandung',
        'province' => 'Jawa Barat',
        'postal_code' => '40111',
        'status' => 'dhuafa',
        'recipient_year' => 2024,
        'exit_year' => 2026,
    ]);

    $this->get(route('admin.umkm.beneficiaries.index', $region))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/umkm/beneficiaries')
            ->where('region.id', $region->id)
            ->where('region.city', 'Wilayah Tabel')
            ->where('beneficiaries.0.id', $beneficiary->id)
            ->where('beneficiaries.0.nik', '1111111111111111')
            ->where('beneficiaries.0.program', 'Pendampingan Kerajinan')
            ->where('beneficiaries.0.status', 'dhuafa')
            ->where('beneficiaries.0.recipient_year', 2024)
            ->where('beneficiaries.0.exit_year', 2026)
        );
});

test('admin can import umkm beneficiaries from excel into the edit form', function () {
    $region = UmkmRegion::query()->firstOrFail();
    $originalCount = $region->beneficiaries()->count();

    $csv = implode("\n", [
        'NIK,Nama,Program,Bidang Program,Status,Tahun Penerima,Tempat Lahir,Tanggal Lahir,Jenis Kelamin,Alamat,Kabupaten/Kota,Provinsi,Kode Pos (Opsional)',
        '1234567890123456,Sari Import,UMKM Bangkit,Pendampingan Kue,yatim,2025,Surabaya,01/01/1990,P,Jl. Test 1 RT 001/RW 002 Kelurahan A Kecamatan B,Surabaya,Jawa Timur,60111',
        '1234567890123457,Budi Import,UMKM Bangkit,Pendampingan Gorengan,dhuafa,2024,Surabaya,1991-02-03,Laki-laki,Jl. Test 2 RT 003/RW 004 Kelurahan C Kecamatan D,Surabaya,Jawa Timur,60112',
    ]);

    $response = $this->post(route('admin.umkm.beneficiaries.import', $region), [
        'beneficiaries_file' => UploadedFile::fake()->createWithContent('penerima.csv', $csv),
    ]);

    $response->assertOk()->assertJsonCount(2, 'beneficiaries');

    $first = $response->json('beneficiaries.0');

    expect($first['name'])->toBe('Sari Import')
        ->and($first['nik'])->toBe('1234567890123456')
        ->and($first['program'])->toBe('Pendampingan Kue')
        ->and($first['birth_date'])->toBe('1990-01-01')
        ->and($first['gender'])->toBe('perempuan')
        ->and($first['status'])->toBe('yatim')
        ->and($first['recipient_year'])->toBe('2025')
        ->and($first['exit_year'])->toBeNull()
        ->and($first['address'])->toContain('RT 001')
        ->and($first['regency'])->toBe('Surabaya')
        ->and(array_key_exists('rt', $first))->toBeFalse()
        ->and(array_key_exists('village', $first))->toBeFalse()
        ->and($response->json('beneficiaries.1.gender'))->toBe('laki-laki')
        ->and($region->beneficiaries()->count())->toBe($originalCount);
});

test('admin import reads bidang program status and kabupaten kota from the supplied format', function () {
    $region = UmkmRegion::query()->firstOrFail();

    $csv = implode("\n", [
        'Program,Bidang Program,Nama,NIK,Tempat Lahir,Tanggal Lahir,Alamat,Kabupaten/Kota,Provinsi,Status (Yatim/Dhuafa),Tahun Menerima,Tahun Exit',
        'UMKM Bangkit,Pentol Tahu,Nur Jannah,0000000000000000,Banyuwangi,12/12/1999,Dsn. Krajan RT/RW 01/01 Ds. Badean Kec. Blimbingsari,Banyuwangi,Jawa Timur,Dhuafa,2026,2028',
    ]);

    $response = $this->post(route('admin.umkm.beneficiaries.import', $region), [
        'beneficiaries_file' => UploadedFile::fake()->createWithContent('format-baru.csv', $csv),
    ]);

    $response->assertOk()->assertJsonCount(1, 'beneficiaries');

    $first = $response->json('beneficiaries.0');

    expect($first['name'])->toBe('Nur Jannah')
        ->and($first['program'])->toBe('Pentol Tahu')
        ->and($first['nik'])->toBe('0000000000000000')
        ->and($first['birth_date'])->toBe('1999-12-12')
        ->and($first['address'])->toContain('RT/RW 01/01')
        ->and($first['regency'])->toBe('Banyuwangi')
        ->and($first['province'])->toBe('Jawa Timur')
        ->and($first['status'])->toBe('dhuafa')
        ->and($first['recipient_year'])->toBe('2026')
        ->and($first['exit_year'])->toBe('2028');
});

test('admin import ignores removed legacy address columns', function () {
    $region = UmkmRegion::query()->firstOrFail();

    $csv = implode("\n", [
        'Nama,Bidang Program,Alamat,RT,RW,Kelurahan,Kecamatan',
        'Sari Legacy,Program Legacy,Jl. Lama,001,002,Kelurahan Lama,Kecamatan Lama',
    ]);

    $response = $this->post(route('admin.umkm.beneficiaries.import', $region), [
        'beneficiaries_file' => UploadedFile::fake()->createWithContent('legacy.csv', $csv),
    ]);

    $response->assertOk()->assertJsonCount(1, 'beneficiaries');

    $first = $response->json('beneficiaries.0');

    expect($first['address'])->toBe('Jl. Lama')
        ->and(array_key_exists('rt', $first))->toBeFalse()
        ->and(array_key_exists('rw', $first))->toBeFalse()
        ->and(array_key_exists('village', $first))->toBeFalse()
        ->and(array_key_exists('district', $first))->toBeFalse();
});

test('admin can import umkm beneficiaries from an xlsx file', function () {
    $region = UmkmRegion::query()->firstOrFail();

    $xlsx = Excel::raw(new UmkmBeneficiaryTemplateExport, ExcelWriter::XLSX);

    $response = $this->post(route('admin.umkm.beneficiaries.import', $region), [
        'beneficiaries_file' => UploadedFile::fake()->createWithContent('penerima.xlsx', $xlsx),
    ]);

    $response->assertOk()->assertJsonCount(1, 'beneficiaries');

    expect($response->json('beneficiaries.0.name'))->toBe('Nama Contoh')
        ->and($response->json('beneficiaries.0.nik'))->toBe('1234567890123456')
        ->and($response->json('beneficiaries.0.program'))->toBe('Pendampingan UMKM')
        ->and($response->json('beneficiaries.0.status'))->toBe('yatim')
        ->and($response->json('beneficiaries.0.recipient_year'))->toBe('2026')
        ->and($response->json('beneficiaries.0.exit_year'))->toBe('2027')
        ->and($response->json('beneficiaries.0.address'))->toContain('RT 001')
        ->and($response->json('beneficiaries.0.birth_date'))->toBe('1990-01-01')
        ->and($response->json('beneficiaries.0.postal_code'))->toBe('60111')
        ->and($response->json('beneficiaries.0.regency'))->toBe('Surabaya')
        ->and(array_key_exists('rt', $response->json('beneficiaries.0')))->toBeFalse();
});

test('admin sees row level errors when importing invalid umkm beneficiaries', function () {
    $region = UmkmRegion::query()->firstOrFail();

    $csv = implode("\n", [
        'Nama,Bidang Program,NIK,Status,Jenis Kelamin',
        ',Tanpa Nama,1234567890123456,yatim,L',
        'Sari,Program,123,status salah,unknown',
    ]);

    $response = $this->post(route('admin.umkm.beneficiaries.import', $region), [
        'beneficiaries_file' => UploadedFile::fake()->createWithContent('invalid.csv', $csv),
    ]);

    $response->assertOk()
        ->assertJsonCount(2, 'errors')
        ->assertJsonCount(0, 'beneficiaries');

    expect($response->json('errors.0'))->toContain('Baris 2')
        ->and($response->json('errors.1'))->toContain('Baris 3')
        ->and($response->json('errors.1'))->toContain('Status harus Yatim atau Dhuafa');
});

test('admin cannot import an empty excel file', function () {
    $region = UmkmRegion::query()->firstOrFail();

    $this->post(route('admin.umkm.beneficiaries.import', $region), [
        'beneficiaries_file' => UploadedFile::fake()->createWithContent(
            'kosong.csv',
            'Nama,Bidang Program,NIK',
        ),
    ])->assertStatus(422)->assertJsonCount(0, 'beneficiaries');
});

test('admin can download the beneficiary import template', function () {
    $response = $this->get(route('admin.umkm.beneficiaries.template'))->assertOk();

    expect($response->headers->get('content-disposition'))
        ->toContain('template-penerima-manfaat-umkm.xlsx');

    $export = new UmkmBeneficiaryTemplateExport;

    expect($export->headings())->toHaveCount(13)
        ->and($export->headings()[0])->toBe('NIK')
        ->and($export->headings()[2])->toBe('Bidang Program')
        ->and($export->headings()[3])->toBe('Status')
        ->and($export->headings()[4])->toBe('Tahun Penerima')
        ->and($export->headings()[5])->toBe('Tahun Exit')
        ->and($export->headings()[9])->toBe('Alamat')
        ->and($export->headings()[10])->toBe('Kabupaten/Kota')
        ->and($export->headings()[11])->toBe('Provinsi')
        ->and($export->headings()[12])->toBe('Kode Pos (Opsional)')
        ->and($export->headings())->not->toContain('RT')
        ->and($export->collection())->toHaveCount(1);
});

test('admin can create update and delete a blog post', function () {
    $category = PostCategory::query()->firstOrFail();

    $this->post(route('admin.posts.store'), [
        'title' => 'Artikel Baru',
        'post_category_id' => $category->id,
        'author' => 'Admin',
        'published_at' => '2026-01-10',
        'excerpt' => 'Ringkasan',
        'body' => 'Isi artikel',
        'sort_order' => 1,
        'is_published' => true,
        'image' => UploadedFile::fake()->image('post.jpg'),
    ])->assertRedirect(route('admin.posts.index'));

    $post = Post::query()->where('title', 'Artikel Baru')->firstOrFail();

    expect($post->slug)->toBe('artikel-baru')
        ->and($post->is_published)->toBeTrue();

    $this->put(route('admin.posts.update', $post), [
        'title' => 'Artikel Diperbarui',
        'slug' => 'artikel-diperbarui',
        'post_category_id' => $category->id,
        'sort_order' => 2,
        'is_published' => false,
    ])->assertRedirect(route('admin.posts.index'));

    expect($post->fresh())
        ->title->toBe('Artikel Diperbarui')
        ->is_published->toBeFalse();

    $this->delete(route('admin.posts.destroy', $post))->assertRedirect();

    $this->assertDatabaseMissing('posts', ['id' => $post->id]);
});

test('admin can create update and delete a blog category', function () {
    $this->post(route('admin.categories.store'), [
        'name' => 'Kategori Baru',
        'sort_order' => 1,
    ])->assertRedirect();

    $category = PostCategory::query()->where('name', 'Kategori Baru')->firstOrFail();
    expect($category->slug)->toBe('kategori-baru');

    $this->put(route('admin.categories.update', $category), [
        'name' => 'Kategori Diperbarui',
        'slug' => 'kategori-baru',
        'sort_order' => 2,
    ])->assertRedirect();

    expect($category->fresh()->name)->toBe('Kategori Diperbarui');

    $this->delete(route('admin.categories.destroy', $category))->assertRedirect();

    $this->assertDatabaseMissing('post_categories', ['id' => $category->id]);
});

test('admin can create update and delete a testimonial', function () {
    $this->post(route('admin.testimonials.store'), [
        'quote' => 'Kutipan baru',
        'name' => 'Nama Baru',
        'role' => 'Petani',
        'sort_order' => 1,
        'is_active' => true,
        'photo' => UploadedFile::fake()->image('photo.jpg'),
    ])->assertRedirect();

    $testimonial = Testimonial::query()->where('name', 'Nama Baru')->firstOrFail();

    $this->put(route('admin.testimonials.update', $testimonial), [
        'quote' => 'Kutipan diperbarui',
        'name' => 'Nama Diperbarui',
        'is_active' => false,
    ])->assertRedirect();

    expect($testimonial->fresh())
        ->name->toBe('Nama Diperbarui')
        ->is_active->toBeFalse();

    $this->delete(route('admin.testimonials.destroy', $testimonial))->assertRedirect();

    $this->assertDatabaseMissing('testimonials', ['id' => $testimonial->id]);
});

test('admin can create update and delete a partner', function () {
    $this->post(route('admin.partners.store'), [
        'name' => 'Mitra Baru',
        'url' => 'https://example.com',
        'sort_order' => 1,
        'is_active' => true,
        'logo' => UploadedFile::fake()->image('logo.jpg'),
    ])->assertRedirect();

    $partner = Partner::query()->where('name', 'Mitra Baru')->firstOrFail();

    $this->put(route('admin.partners.update', $partner), [
        'name' => 'Mitra Diperbarui',
        'is_active' => false,
    ])->assertRedirect();

    expect($partner->fresh())
        ->name->toBe('Mitra Diperbarui')
        ->is_active->toBeFalse();

    $this->delete(route('admin.partners.destroy', $partner))->assertRedirect();

    $this->assertDatabaseMissing('partners', ['id' => $partner->id]);
});

test('admin can create update and delete a core value', function () {
    $this->post(route('admin.core-values.store'), [
        'title' => 'Nilai Baru',
        'description' => 'Deskripsi nilai',
        'icon' => 'leaf',
        'sort_order' => 1,
    ])->assertRedirect();

    $value = CoreValue::query()->where('title', 'Nilai Baru')->firstOrFail();

    $this->put(route('admin.core-values.update', $value), [
        'title' => 'Nilai Diperbarui',
        'description' => 'Deskripsi baru',
    ])->assertRedirect();

    expect($value->fresh()->title)->toBe('Nilai Diperbarui');

    $this->delete(route('admin.core-values.destroy', $value))->assertRedirect();

    $this->assertDatabaseMissing('core_values', ['id' => $value->id]);
});

test('messages page receives the contact messages prop', function () {
    $message = ContactMessage::query()->create([
        'name' => 'Pengunjung',
        'email' => 'pengunjung@example.com',
        'subject' => 'Halo',
        'message' => 'Isi pesan',
    ]);

    $this->get(route('admin.messages.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/messages/index')
            ->has('messages', 1)
            ->where('messages.0.id', $message->id)
        );
});

test('admin can toggle and delete a contact message', function () {
    $message = ContactMessage::query()->create([
        'name' => 'Pengunjung',
        'email' => 'pengunjung@example.com',
        'subject' => 'Halo',
        'message' => 'Isi pesan',
    ]);

    $this->patch(route('admin.messages.toggle-read', $message))->assertRedirect();
    expect($message->fresh()->is_read)->toBeTrue();

    $this->patch(route('admin.messages.toggle-read', $message))->assertRedirect();
    expect($message->fresh()->is_read)->toBeFalse();

    $this->delete(route('admin.messages.destroy', $message))->assertRedirect();

    $this->assertDatabaseMissing('contact_messages', ['id' => $message->id]);
});

test('guests cannot mutate admin content', function () {
    auth()->logout();
    $this->app['auth']->forgetGuards();

    $this->post(route('admin.core-values.store'), [
        'title' => 'Tidak Boleh',
        'description' => 'Tidak boleh',
    ])->assertRedirect(route('login'));

    $this->assertDatabaseMissing('core_values', ['title' => 'Tidak Boleh']);
});
