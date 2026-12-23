-- Siteworthy Restaurant POS — Bersihkan label suhu (Es/Iced/Hot) dari nama produk minuman
-- Pilihan Es / Tanpa Es dipilih di keranjang kasir dan dikirim ke catatan item.

update public.products
set
  name = case id
    when '00000000-0000-0000-0002-000000000017' then 'Kopi Susu Gula Aren'
    when '00000000-0000-0000-0002-000000000018' then 'Caffe Latte'
    when '00000000-0000-0000-0002-000000000019' then 'Americano'
    when '00000000-0000-0000-0002-000000000020' then 'Caramel Macchiato'
    when '00000000-0000-0000-0002-000000000021' then 'Teh Lemon'
    when '00000000-0000-0000-0002-000000000022' then 'Matcha Latte'
    when '00000000-0000-0000-0002-000000000023' then 'Lychee Tea'
    when '00000000-0000-0000-0002-000000000024' then 'Cokelat Klasik'
    else name
  end,
  description = case id
    when '00000000-0000-0000-0002-000000000017' then 'Espresso double shot berpadu susu segar creamy dan gula aren organik khas nusantara.'
    when '00000000-0000-0000-0002-000000000018' then 'Espresso lembut dengan microfoam susu bertekstur halus dan aroma kopi seimbang.'
    when '00000000-0000-0000-0002-000000000019' then 'Kopi hitam espresso klasik dengan rasa bold dan crema tipis.'
    when '00000000-0000-0000-0002-000000000020' then 'Susu creamy berlapis espresso dan siraman saus karamel manis gurih.'
    when '00000000-0000-0000-0002-000000000021' then 'Teh seduh menyegarkan dengan perasan dan irisan lemon segar serta daun mint.'
    when '00000000-0000-0000-0002-000000000022' then 'Matcha Jepang pilihan berlapis susu segar yang lembut dan tidak pahit.'
    when '00000000-0000-0000-0002-000000000023' then 'Teh harum dengan buah leci utuh manis dan garnish daun mint segar.'
    when '00000000-0000-0000-0002-000000000024' then 'Minuman cokelat pekat bertekstur lembut dengan taburan bubuk kakao.'
    else description
  end
where id in (
  '00000000-0000-0000-0002-000000000017',
  '00000000-0000-0000-0002-000000000018',
  '00000000-0000-0000-0002-000000000019',
  '00000000-0000-0000-0002-000000000020',
  '00000000-0000-0000-0002-000000000021',
  '00000000-0000-0000-0002-000000000022',
  '00000000-0000-0000-0002-000000000023',
  '00000000-0000-0000-0002-000000000024'
);
