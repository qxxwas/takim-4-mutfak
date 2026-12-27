# Yeniden yazdırma testleri

- ilk cevap geçerliyse model bir kez çağrılır
- reddedilen cevap sonrası nedenle yeniden yazdırılır ve geçerliyse kabul edilir
- iki cevap da uydurmaysa kod-yedek; en fazla 2 model çağrısı; uydurma süre gösterilmez
- ikinci cevap da aynı katı denetimden geçer (kalori reddedilir)
- bozuk/yarım JSON bir kez yeniden denenir
- iki kez JSON dışı cevap → kapsam dışı mesajı
