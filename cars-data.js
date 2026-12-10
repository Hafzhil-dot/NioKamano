/* =========================================
   DATA MOBIL DEMO (PENGGANTI TABEL `cars`)
   =========================================
   Sebelumnya daftar mobil diambil dari tabel MySQL `cars`
   melalui api/get-cars.php. Agar website berjalan penuh di
   GitHub Pages (tanpa PHP/MySQL), data mobil disimpan sebagai
   seed statis di bawah ini dan di-copy ke localStorage oleh
   store.js pada kunjungan pertama.

   CATATAN: nilai spesifikasi (harga, tahun, km, deskripsi)
   adalah data DEMO yang meniru isi tabel cars. Ubah langsung
   di file ini bila ingin memakai data mobil lain.
   ========================================= */

const SEED_CARS = [
    {
        id: 1,
        slug: "toyota-avanza-1-5-g",
        brand: "Toyota",
        model: "Avanza 1.5 G",
        car_type: "MPV",
        transmission: "Manual",
        price: 186000000,
        year: 2021,
        mileage: 42000,
        image: "Picture/ToyotaAvanza1.5G.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "MPV keluarga yang terawat baik dan nyaman digunakan sehari-hari. Servis rutin di dealer resmi, interior bersih, dan siap pakai tanpa perbaikan."
    },
    {
        id: 2,
        slug: "honda-brio-satya-e",
        brand: "Honda",
        model: "Brio Satya E",
        car_type: "Hatchback",
        transmission: "CVT",
        price: 139500000,
        year: 2022,
        mileage: 28500,
        image: "Picture/HondaBrioSatyaE.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "Hatchback compact yang lincah dan hemat bahan bakar, cocok untuk mobilitas perkotaan. Kondisi masih seperti baru dengan pemakaian pribadi."
    },
    {
        id: 3,
        slug: "honda-civic-turbo",
        brand: "Honda",
        model: "Civic Turbo",
        car_type: "Sedan",
        transmission: "CVT",
        price: 385000000,
        year: 2019,
        mileage: 55000,
        image: "Picture/HondaCivicTurbo.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "Sedan sporty bermesin turbo dengan akselerasi responsif dan fitur lengkap. Dokumen lengkap, ban masih bagus, dan siap dipakai jauh."
    },
    {
        id: 4,
        slug: "honda-hr-v-se",
        brand: "Honda",
        model: "HR-V SE",
        car_type: "SUV",
        transmission: "CVT",
        price: 279000000,
        year: 2021,
        mileage: 38000,
        image: "Picture/HondaHR-vSE.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "SUV urban dengan kabin lega dan posisi duduk tinggi yang nyaman. Unit istimewa, jarang dipakai, dan perawatan selalu tepat waktu."
    },
    {
        id: 5,
        slug: "mitsubishi-xpander-ultimate",
        brand: "Mitsubishi",
        model: "Xpander Ultimate",
        car_type: "MPV",
        transmission: "Automatic",
        price: 209000000,
        year: 2021,
        mileage: 45500,
        image: "Picture/MitsubishiXpander.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "MPV tujuh penumpang dengan transmisi otomatis yang halus. Cocok untuk keluarga besar, interior rapi, dan AC tetap dingin."
    },
    {
        id: 6,
        slug: "suzuki-xl7-alpha",
        brand: "Suzuki",
        model: "XL7 Alpha",
        car_type: "SUV",
        transmission: "Automatic",
        price: 217500000,
        year: 2020,
        mileage: 51000,
        image: "Picture/SuzukiXL7Alpha.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "SUV dengan tampilan maskulin, irit bahan bakar, dan fitur keselamatan lengkap. Kondisi mesin sehat dan bodi mulus tanpa cacat."
    },
    {
        id: 7,
        slug: "daihatsu-terios-r",
        brand: "Daihatsu",
        model: "Terios R",
        car_type: "SUV",
        transmission: "Manual",
        price: 178000000,
        year: 2019,
        mileage: 63500,
        image: "Picture/DaihatsuTeriosR.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "SUV ringkas dengan suspensi nyaman untuk jalan rusak. Terawat rutin, mesin standar, dan kelengkapan surat-surat lengkap."
    },
    {
        id: 8,
        slug: "toyota-fortuner-2-4-vrz",
        brand: "Toyota",
        model: "Fortuner 2.4 VRZ",
        car_type: "SUV",
        transmission: "Automatic",
        price: 459000000,
        year: 2021,
        mileage: 47000,
        image: "Picture/ToyotaFortuner2.4.jpg",
        location: "Tangerang Selatan",
        status: "tersedia",
        description: "SUV premium bermesin diesel dengan torsi besar dan fitur kenyamanan kelas atas. Unit terawat, siap dipakai untuk perjalanan jauh."
    }
];
