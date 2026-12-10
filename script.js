/* NioKamano AUTOMOTIVE - versi statis GitHub Pages */
const NIOKAMANO_CARS = [
  {id:'avanza',brand:'Toyota',model:'Avanza 1.5 G',price:220000000,year:2022,mileage:45000,transmission:'Automatic',image:'Picture/ToyotaAvanza1.5G.jpg',status:'Tersedia'},
  {id:'brio',brand:'Honda',model:'Brio Satya E',price:175000000,year:2023,mileage:30000,transmission:'Manual',image:'Picture/HondaBrioSatyaE.jpg',status:'Tersedia'},
  {id:'xpander',brand:'Mitsubishi',model:'Xpander',price:245000000,year:2022,mileage:40000,transmission:'Automatic',image:'Picture/MitsubishiXpander.jpg',status:'Tersedia'},
  {id:'hrv',brand:'Honda',model:'HR-V SE',price:295000000,year:2022,mileage:35000,transmission:'CVT',image:'Picture/HondaHR-vSE.jpg',status:'Tersedia'},
  {id:'fortuner',brand:'Toyota',model:'Fortuner 2.4',price:420000000,year:2021,mileage:52000,transmission:'Automatic',image:'Picture/ToyotaFortuner2.4.jpg',status:'Tersedia'},
  {id:'xl7',brand:'Suzuki',model:'XL7 Alpha',price:215000000,year:2022,mileage:38000,transmission:'Automatic',image:'Picture/SuzukiXL7Alpha.jpg',status:'Tersedia'},
  {id:'terios',brand:'Daihatsu',model:'Terios R',price:195000000,year:2021,mileage:48000,transmission:'Manual',image:'Picture/DaihatsuTeriosR.jpg',status:'Tersedia'},
  {id:'civic',brand:'Honda',model:'Civic Turbo',price:380000000,year:2021,mileage:32000,transmission:'CVT',image:'Picture/HondaCivicTurbo.jpg',status:'Tersedia'}
];
function formatRupiah(value){return new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(value||0)}
function toggleMenu(){
 const menu=document.querySelector('.nav-menu'); const button=document.querySelector('.mobile-menu-btn');
 if(!menu||!button)return; const open=menu.classList.toggle('mobile-active');
 button.setAttribute('aria-expanded',String(open));
 const icon=button.querySelector('i'); if(icon){icon.classList.toggle('fa-bars',!open);icon.classList.toggle('fa-xmark',open)}
}
function searchFromHome(){const input=document.getElementById('heroSearch');if(!input)return;const q=input.value.trim();if(!q){alert('Silakan masukkan merek atau model mobil.');input.focus();return}location.href='mobil.html?search='+encodeURIComponent(q)+'#katalog'}
function searchBrand(brand){location.href='mobil.html?brand='+encodeURIComponent(brand)+'#katalog'}
function renderFeaturedCars(){
 const target=document.getElementById('featuredCars');if(!target)return;
 target.innerHTML=NIOKAMANO_CARS.slice(0,4).map(car=>`<article class="car-card"><div class="car-image"><img src="${car.image}" alt="${car.brand} ${car.model}" loading="lazy"><span class="car-badge">${car.status}</span></div><div class="car-info"><span class="car-brand">${car.brand}</span><h3>${car.brand} ${car.model}</h3><div class="car-specs"><span><i class="fa-regular fa-calendar"></i> ${car.year}</span><span><i class="fa-solid fa-gauge"></i> ${car.mileage.toLocaleString('id-ID')} km</span><span><i class="fa-solid fa-gears"></i> ${car.transmission}</span></div><div class="car-price"><div><small>Harga</small><strong>${formatRupiah(car.price)}</strong></div><a class="detail-button" href="detail-mobil.html?id=${car.id}">Detail</a></div></div></article>`).join('');
}
document.addEventListener('DOMContentLoaded',()=>{
 renderFeaturedCars();
 const menu=document.querySelector('.nav-menu'),button=document.querySelector('.mobile-menu-btn');
 if(menu&&button)menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('mobile-active');button.setAttribute('aria-expanded','false')}));
 const search=document.getElementById('heroSearch');if(search)search.addEventListener('keydown',e=>{if(e.key==='Enter')searchFromHome()});
 // Auth hanya simulasi tampilan pada versi GitHub Pages.
 const authLink=document.getElementById('authLink');if(authLink){authLink.addEventListener('click',e=>{if(authLink.dataset.demo==='true'){e.preventDefault();alert('Versi demo GitHub Pages tidak menggunakan sistem akun/database.')}})}
});
