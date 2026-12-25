import type { Language } from '../shared/profile.mjs'

let language: Language = 'en'
export function setLanguage(value: Language) {
  language = value
}

const entries = `
Girl|Perempuan|女孩|சிறுமி
Boy|Lelaki|男孩|சிறுவன்
T-shirt & shorts|Kemeja-T dan seluar pendek|短袖和短裤|டி-ஷர்ட் மற்றும் அரைக்கால் சட்டை
Chef uniform|Pakaian cef|厨师服|சமையலர் சீருடை
Batik|Batik|蜡染服|பாத்திக்
Space · Mop water|Space · Mop air|Space · 拖干积水|Space · நீரைத் துடை
MOP|MOP|拖把|துடைப்பான்
E · Take mop|E · Ambil mop|E · 拿起拖把|E · துடைப்பானை எடு
Space · Mop near water / E · Put away|Space · Mop dekat air / E · Simpan|Space · 拖干附近积水 / E · 收起拖把|Space · நீரைத் துடை / E · திருப்பி வை
Move closer to a puddle.|Dekati air yang tumpah.|请靠近积水。|நீருக்கு அருகில் செல்லுங்கள்.
Free your hands to take the mop.|Kosongkan tangan untuk mengambil mop.|请先放下手中的物品再拿拖把。|துடைப்பானை எடுக்க முதலில் கையில் உள்ளதை வையுங்கள்.
Mopping…|Sedang mengemop…|正在拖地…|துடைக்கிறது…
Career|Kerjaya|生涯|தொழில்
Wardrobe|Almari|衣柜|அலமாரி
Makeup desk|Meja solek|梳妆台|ஒப்பனை மேசை
Apprentice|Perantis|学徒|பயிற்சியாளர்
Chef|Cef|厨师|சமையலர்
Master Chef|Cef Utama|大厨|தலைமைச் சமையலர்
My kampung home|Rumah kampung saya|我的甘榜小屋|என் கிராம வீடு
Round score|Markah pusingan|本局得分|சுற்று மதிப்பெண்
points|mata|分|புள்ளிகள்
Coins|Syiling|金币|நாணயங்கள்
Order|Pesanan|订单|ஆர்டர்
No training rewards|Latihan tanpa ganjaran|训练无奖励|பயிற்சியில் பரிசு இல்லை
Decorate|Hias|布置|அலங்காரம்
Upgrades|Naik taraf|升级|மேம்பாடுகள்
Move furniture|Alih perabot|移动家具|பொருட்களை நகர்த்து
Paint mural|Lukis mural|绘制壁画|சுவர் ஓவியம்
Wall colour|Warna dinding|墙壁颜色|சுவர் நிறம்
Brush colour|Warna berus|画笔颜色|தூரிகை நிறம்
Drag furniture in the room.|Seret perabot dalam bilik.|拖动家具来布置房间。|அறையில் பொருட்களை இழுக்கவும்.
Reset layout|Susun semula|重置布局|அமைப்பை மீட்டமை
Draw on the wall|Lukis pada dinding|在墙上画画|சுவரில் வரையுங்கள்
Undo|Buat asal|撤销|செயல்தவிர்
Owned|Dimiliki|已拥有|வாங்கியது
Buy|Beli|购买|வாங்கு
Chef knife|Pisau cef|厨刀|சமையல் கத்தி
Cookware|Alat memasak|炊具|சமையல் பாத்திரங்கள்
Areca palm|Pokok pinang|槟榔树|பாக்கு மரம்
Batik stool|Bangku batik|蜡染凳|பாத்திக் முக்காலி
Silk lantern|Tanglung sutera|丝绸灯笼|பட்டு விளக்கு
Vintage radio|Radio klasik|复古收音机|பழைய வானொலி
Chopping time|Masa memotong|切菜时间|நறுக்கும் நேரம்
Cooking time|Masa memasak|烹饪时间|சமையல் நேரம்
Upgrade|Naik taraf|升级|மேம்படுத்து
Max level|Tahap maksimum|最高等级|உச்ச நிலை
Rounds|Pusingan|局数|சுற்றுகள்
Highest grade|Gred tertinggi|最高等级|உயர்ந்த நிலை
Higher grades bring faster orders and shorter timers.|Gred lebih tinggi membawa pesanan lebih kerap dan masa lebih singkat.|等级越高，订单来得越快，限时越短。|நிலை உயரும்போது ஆர்டர்கள் வேகமாக வரும், நேரம் குறையும்.
Team difficulty follows the host.|Tahap pasukan mengikut hos.|组队难度由房主等级决定。|குழுவின் சிரமம் அறைத் தலைவரின் நிலையைப் பொறுத்தது.
Menu|Menu|菜单|உணவுப் பட்டியல்
Roti dough|Doh roti|面团|ரொட்டி மாவு
ROTI DOUGH|DOH ROTI|面团|ரொட்டி மாவு
Butter|Mentega|黄油|வெண்ணெய்
BUTTER|MENTEGA|黄油|வெண்ணெய்
Sugar|Gula|糖|சர்க்கரை
SUGAR|GULA|糖|சர்க்கரை
View recipe|Lihat resipi|查看食谱|செய்முறை காண்க
Hide recipe|Tutup resipi|收起食谱|செய்முறையை மூடு
Start cooking|Mula masak|开始烹饪|சமைக்கத் தொடங்கு
When prompted|Bila diminta|出现提示时|சைகை வந்ததும்
Clear grill|Bersihkan gril|清理烤架|கிரிலைச் சுத்தம் செய்
Wait for Flip|Tunggu arahan terbalikkan|等待翻面提示|திருப்பும் வரை காத்திரு
Wait until ready|Tunggu hingga masak|等待煮熟|வேகும் வரை காத்திரு
Collect at grill|Ambil di gril|到烤架取餐|கிரிலில் எடு
Start grilling|Mula panggang|开始烤饼|சுடத் தொடங்கு
Pick up|Ambil|拿取|எடு
Wash a plate first|Basuh pinggan dahulu|先洗盘子|முதலில் தட்டைக் கழுவு
Remove extra ingredient|Keluarkan bahan tambahan|取出多余食材|கூடுதல் பொருளை எடு
Put dough and butter on the grill. Start cooking, then flip once when prompted.|Letak doh dan mentega di gril. Mula panggang dan terbalikkan sekali apabila diminta.|把面团和黄油放到烤架上。开始烤饼，看到提示后翻面一次。|மாவையும் வெண்ணெயையும் கிரிலில் வைத்து சுடத் தொடங்கவும். சைகை வந்ததும் ஒருமுறை திருப்பவும்.
Put dough and sugar on the grill. Start cooking, then flip once when prompted.|Letak doh dan gula di gril. Mula panggang dan terbalikkan sekali apabila diminta.|把面团和糖放到烤架上。开始烤饼，看到提示后翻面一次。|மாவையும் சர்க்கரையையும் கிரிலில் வைத்து சுடத் தொடங்கவும். சைகை வந்ததும் ஒருமுறை திருப்பவும்.
Customer|Pelanggan|顾客|வாடிக்கையாளர்
Could I have one|Boleh saya pesan satu|我想点一份|எனக்கு ஒன்று கிடைக்குமா
Coming right up!|Sekejap ya!|马上来！|இதோ வருகிறது!
Any tips, chef?|Ada petua, cef?|厨师，有什么窍门吗？|சமையல் குறிப்பு சொல்ல முடியுமா?
ORDERS|PESANAN|点餐|ஆர்டர்
Take order|Ambil pesanan|接单|ஆர்டர் எடு
No customers waiting.|Tiada pelanggan menunggu.|没有顾客在等。|யாரும் காத்திருக்கவில்லை.
Go to Orders on the green rug and press {use}.|Pergi ke Pesanan di atas permaidani hijau dan tekan {use}.|到绿色地毯上的点餐台按 {use}。|பச்சைக் கம்பளத்தில் உள்ள ஆர்டர் மேசையில் {use} அழுத்தவும்.
Serve at the check mark.|Hidang di tanda semak.|在打勾处上菜。|டிக் குறியுள்ள இடத்தில் பரிமாறவும்.
Vent steam|Lepas wap|排气|ஆவி விடு
Flip|Terbalikkan|翻面|திருப்பு
Pull tea|Tarik teh|拉茶|தேநீர் ஆற்று
Strain|Tapis|过滤|வடிகட்டு
Crushed ice|Ais hancur|碎冰|நொறுக்கிய பனி
CRUSH|HANCUR|碎冰机|நொறுக்கு
Crush the ice first.|Hancurkan ais dahulu.|先把冰打碎。|முதலில் பனியை நொறுக்கவும்.
Load ice at Crush with {use}.|Tekan {use} di mesin Hancur untuk letak ais.|在碎冰机按 {use} 放入冰块。|பனியை நொறுக்கும் இயந்திரத்தில் {use} அழுத்தவும்.
Press {work} three times to crush ice.|Tekan {work} tiga kali untuk hancurkan ais.|按三次 {work} 碎冰。|பனியை நொறுக்க {work} மூன்று முறை அழுத்தவும்.
Wait at {station} for the next step.|Tunggu di {station} untuk langkah seterusnya.|在{station}等待下一步。|அடுத்த படிக்கு {station} அருகே காத்திருக்கவும்.
Bring a clean cup to strain the coffee.|Bawa cawan bersih untuk tapis kopi.|拿干净的杯子来过滤咖啡。|காபியை வடிகட்டச் சுத்தமான கோப்பை கொண்டு வரவும்.
Vent the steam halfway through the chicken rice. Roast whole chicken in the oven for the roast version.|Lepaskan wap separuh jalan. Panggang ayam di dalam ketuhar untuk nasi ayam panggang.|鸡饭煮到一半时排气。烤鸡饭要先用烤箱烤鸡。|சிக்கன் சாதம் பாதி வெந்ததும் ஆவி விடவும். வறுத்த கோழிக்கு அடுப்பில் கோழியைச் சுடவும்.
Flip the roti on the grill. Pull the tea three times at Mix to make it frothy!|Terbalikkan roti di gril. Tarik teh tiga kali di tempat bancuh!|在烤架上把饼翻面，在搅拌台拉茶三次！|ரொட்டியைத் திருப்பவும். தேநீரை மூன்று முறை ஆற்றவும்!
For Ais Kacang, load ice at Crush, work three times, then take the crushed ice to the ice station.|Untuk ais kacang, masukkan ais ke mesin Hancur, tekan Kerja tiga kali dan bawa ais hancur ke stesen ais.|制作红豆冰时，把冰放入碎冰机，操作三次，再把碎冰拿到刨冰台。|ஐஸ் கச்சாங்கிற்கு பனியை இயந்திரத்தில் மூன்று முறை நொறுக்கி பனி நிலையத்துக்குக் கொண்டு செல்லவும்.
Play Solo|Main Solo|单人游戏|தனியாக விளையாடு
Choose how to play|Pilih cara bermain|选择游戏模式|விளையாட்டு முறையைத் தேர்ந்தெடுக்கவும்
Play Team|Main Berpasukan|组队游戏|குழுவாக விளையாடு
Sign in|Log masuk|登录|உள்நுழை
Create account|Cipta akaun|创建账号|கணக்கை உருவாக்கு
Username|Nama pengguna|用户名|பயனர்பெயர்
Password|Kata laluan|密码|கடவுச்சொல்
Chef nickname|Nama panggilan cef|厨师昵称|சமையலர் புனைப்பெயர்
Language|Bahasa|语言|மொழி
Profile & outfit|Profil dan pakaian|个人资料与服装|சுயவிவரமும் உடையும்
Your profile|Profil anda|你的个人资料|உங்கள் சுயவிவரம்
Tap a path to walk · Swipe to turn the globe|Ketik laluan untuk berjalan · Leret untuk memutar dunia|点击道路行走 · 滑动转动地球|நடக்கப் பாதையைத் தட்டவும் · சுழற்றத் தேய்க்கவும்
Design your chef|Reka cef anda|设计你的厨师|உங்கள் சமையலரை வடிவமைக்கவும்
Save and continue|Simpan dan teruskan|保存并继续|சேமித்துத் தொடரவும்
Traditional clothing|Pakaian tradisional|传统服装|பாரம்பரிய உடை
Chef character|Watak cef|厨师角色|சமையலர் பாத்திரம்
Chop first|Potong dahulu|先切好|முதலில் நறுக்கவும்
Chop or roast|Potong atau panggang|切或烤|நறுக்கு அல்லது சுடு
Loaded|Dimasukkan|已加入|சேர்த்தவை
Take this ingredient to a cutting board first.|Bawa bahan ini ke papan pemotong dahulu.|先把这种食材拿到砧板上。|இந்தப் பொருளை முதலில் வெட்டும் பலகைக்கு எடுத்துச் செல்லவும்.
Customise|Sesuaikan|自定义|தனிப்பயனாக்கு
Skin colour|Warna kulit|肤色|தோல் நிறம்
Original skin colour|Warna kulit asal|原始肤色|அசல் தோல் நிறம்
Facial expression|Ekspresi muka|面部表情|முகபாவனை
Hairstyle|Gaya rambut|发型|சிகை அலங்காரம்
No hair|Tiada rambut|无头发|முடி இல்லை
Short hair|Rambut pendek|短发|குட்டை முடி
Bob|Rambut bob|波波头|பாப் முடி
Bun|Sanggul|发髻|கொண்டை
Braids|Rambut tocang|辫子|ஜடை
No clothing|Tanpa pakaian|未穿服装|உடை இல்லை
Blank face|Muka kosong|无表情五官|முக அம்சங்கள் இல்லை
Relaxed hands|Tangan santai|双手放松|தளர்ந்த கைகள்
Hand sign|Isyarat tangan|手势|கை சைகை
Calm|Tenang|平静|அமைதி
Happy|Gembira|开心|மகிழ்ச்சி
Wink|Kenyit mata|眨眼|கண் சிமிட்டு
Worried|Risau|担心|கவலை
Determined|Bertekad|坚定|உறுதி
Sleepy|Mengantuk|困倦|தூக்கக் கலக்கம்
Peace sign|Isyarat damai|比耶|வெற்றி சைகை
Wave|Lambai|挥手|கையசை
Fist|Genggam|握拳|முஷ்டி
Point|Tuding|指向|சுட்டிக்காட்டு
OK sign|Isyarat OK|OK 手势|சரி சைகை
Clothing|Pakaian|服装|உடை
Casual|Kasual|休闲|சாதாரண உடை
Striped shirt|Baju berjalur|条纹上衣|கோடிட்ட சட்டை
Sprout|Pucuk|嫩芽|தளிர்
Fabric colour|Warna kain|布料颜色|துணி நிறம்
Trim colour|Warna hiasan|饰边颜色|கரை நிறம்
Headwear|Penutup kepala|头饰|தலை அலங்காரம்
Chef hat|Topi cef|厨师帽|சமையலர் தொப்பி
Flower|Bunga|花饰|மலர்
No headwear|Tiada penutup kepala|无头饰|தலை அலங்காரம் இல்லை
Save profile|Simpan profil|保存资料|சுயவிவரத்தைச் சேமி
Profile saved|Profil disimpan|资料已保存|சுயவிவரம் சேமிக்கப்பட்டது
Sign out|Log keluar|退出登录|வெளியேறு
Dishes served|Hidangan disaji|已上菜品|பரிமாறிய உணவுகள்
Already have an account?|Sudah ada akaun?|已有账号？|ஏற்கெனவே கணக்கு உள்ளதா?
New player?|Pemain baharu?|新玩家？|புதிய வீரரா?
Sign in to continue.|Log masuk untuk meneruskan.|请登录后继续。|தொடர உள்நுழையுங்கள்.
Incorrect username or password.|Nama pengguna atau kata laluan salah.|用户名或密码错误。|பயனர்பெயர் அல்லது கடவுச்சொல் தவறு.
That username is already taken.|Nama pengguna itu sudah digunakan.|该用户名已被使用。|அந்தப் பயனர்பெயர் ஏற்கெனவே பயன்பாட்டில் உள்ளது.
Back to main page|Kembali ke laman utama|返回主页|முகப்புக்குத் திரும்பு
Settings|Tetapan|设置|அமைப்புகள்
Sound effects|Kesan bunyi|音效|ஒலி விளைவுகள்
Play cues for actions and successful orders.|Bunyi untuk tindakan dan pesanan yang berjaya.|操作及完成订单时播放提示音。|செயல்களுக்கும் முடித்த ஆர்டர்களுக்கும் ஒலி எழுப்பும்.
On|Hidup|开|இயக்கு
Off|Mati|关|அணை
Connected|Bersambung|已连接|இணைக்கப்பட்டது
Connecting…|Sedang menyambung…|正在连接…|இணைக்கிறது…
Find your kitchen|Cari dapur anda|寻找你的厨房|உங்கள் சமையலறையைக் கண்டுபிடி
Choose a nickname, then host a private room or join your friends.|Pilih nama panggilan, kemudian cipta bilik peribadi atau sertai rakan.|选择昵称，然后创建私人房间或加入好友。|புனைப்பெயரைத் தேர்ந்தெடுத்து தனி அறையை உருவாக்குங்கள் அல்லது நண்பர்களுடன் சேருங்கள்.
Create private room|Cipta bilik peribadi|创建私人房间|தனி அறையை உருவாக்கு
or join a friend|atau sertai rakan|或加入好友|அல்லது நண்பருடன் சேர்
Room code|Kod bilik|房间代码|அறைக் குறியீடு
Join room|Sertai bilik|加入房间|அறையில் சேர்
Kitchen lobby|Lobi dapur|厨房大厅|சமையலறைக் கூடம்
PRIVATE ROOM|BILIK PERIBADI|私人房间|தனி அறை
Chef crew|Pasukan cef|厨师队伍|சமையலர் குழு
Waiting for a chef|Menunggu cef|等待厨师加入|சமையலருக்காகக் காத்திருக்கிறது
Choose an apron|Pilih apron|选择围裙|மேலங்கியைத் தேர்ந்தெடு
Invite friends|Jemput rakan|邀请好友|நண்பர்களை அழை
Share this code with your crew.|Kongsi kod ini dengan pasukan anda.|将代码分享给队友。|இந்தக் குறியீட்டைக் குழுவுடன் பகிருங்கள்.
Copy code|Salin kod|复制代码|குறியீட்டை நகலெடு
Copy invite link|Salin pautan jemputan|复制邀请链接|அழைப்பு இணைப்பை நகலெடு
Difficulty|Kesukaran|难度|கடின நிலை
Easy|Mudah|简单|எளிது
Normal|Sederhana|普通|இயல்பு
Hard|Sukar|困难|கடினம்
Ready|Sedia|已准备|தயார்
Not ready|Belum sedia|未准备|தயாரில்லை
I’m ready|Saya sedia|我准备好了|நான் தயார்
Mark not ready|Tandakan belum sedia|取消准备|தயார்நிலையை நீக்கு
Start game|Mula permainan|开始游戏|விளையாட்டைத் தொடங்கு
Before service|Sebelum servis|开餐前|சேவைக்கு முன்
PRE-GAME GUIDE|PANDUAN PERMAINAN|赛前指南|விளையாட்டு வழிகாட்டி
UNTIMED PRACTICE|LATIHAN TANPA HAD MASA|不限时练习|நேர வரம்பில்லாப் பயிற்சி
Practice recipe|Resipi latihan|练习食谱|பயிற்சி செய்முறை
Ready to cook|Sedia untuk memasak|准备烹饪|சமைக்கத் தயார்
Customer orders|Pesanan pelanggan|顾客订单|வாடிக்கையாளர் ஆர்டர்கள்
Training order|Pesanan latihan|练习订单|பயிற்சி ஆர்டர்
Untimed practice|Latihan tanpa had masa|不限时练习|நேர வரம்பில்லாப் பயிற்சி
Round left|Baki masa|回合剩余|மீதமுள்ள நேரம்
TIME LEFT|BAKI MASA|剩余时间|மீதமுள்ள நேரம்
Score|Markah|得分|மதிப்பெண்
Total score|Jumlah markah|总分|மொத்த மதிப்பெண்
Orders served|pesanan disaji|份订单已上菜|ஆர்டர்கள் பரிமாறப்பட்டன
Serve first|Hidang dahulu|优先上菜|முதலில் பரிமாறு
Selected|Dipilih|已选择|தேர்ந்தெடுக்கப்பட்டது
Speed bonus|Bonus pantas|快速上菜奖励|வேக போனஸ்
Optional order|Pesanan pilihan|可选订单|விருப்ப ஆர்டர்
Orders missed|pesanan terlepas|份订单未完成|ஆர்டர்கள் தவறின
Stars|bintang|星|நட்சத்திரங்கள்
Quick order|Pesanan ringkas|快捷订单|விரைவு ஆர்டர்
Clean plates|Pinggan bersih|干净餐盘|சுத்தமான தட்டுகள்
Returned|Dipulangkan|退回餐盘|திரும்பிய தட்டுகள்
Ingredients|Bahan|食材|பொருட்கள்
Kitchen|Dapur|厨房|சமையலறை
Move|Bergerak|移动|நகர்
Pick up, place, plate, or serve|Ambil, letak, hidang atau sajikan|拿取、放置、装盘或上菜|எடு, வை, தட்டில் இடு அல்லது பரிமாறு
Work at the highlighted station|Gunakan stesen yang diserlahkan|操作高亮工作台|ஒளிரும் நிலையத்தைப் பயன்படுத்து
Waiting for the next order…|Menunggu pesanan seterusnya…|等待下一份订单…|அடுத்த ஆர்டருக்குக் காத்திருக்கிறது…
Service complete!|Servis selesai!|营业结束！|சேவை முடிந்தது!
Training complete!|Latihan selesai!|练习完成！|பயிற்சி முடிந்தது!
Play again|Main semula|再玩一次|மீண்டும் விளையாடு
Served|Disaji|已上菜|பரிமாறியது
Expired|Tamat masa|已超时|காலாவதியானது
Best streak|Rentetan terbaik|最佳连击|சிறந்த தொடர்
Coconut rice|Nasi santan|椰浆饭|தேங்காய்ப் பால் சாதம்
Sambal|Sambal|参巴酱|சம்பல்
Chopped cucumber|Timun dipotong|切好的黄瓜|நறுக்கிய வெள்ளரிக்காய்
Chopped pineapple|Nanas dipotong|切好的菠萝|நறுக்கிய அன்னாசி
Chopped chicken|Ayam dipotong|切好的鸡肉|நறுக்கிய கோழி
Fried ikan bilis|Ikan bilis goreng|炸小鱼干|வறுத்த நெத்திலி
Rojak sauce|Sos rojak|罗惹酱|ரோஜாக் சாஸ்
Flat rice noodles|Kuetiau|河粉|தட்டையான அரிசி நூடுல்ஸ்
Prawns|Udang|虾|இறால்
Curry broth|Kuah kari|咖喱汤底|கறி குழம்பு
Bean sprouts|Taugeh|豆芽|முளைகட்டிய பயறு
Peanut sauce|Kuah kacang|花生酱|கடலைச் சாஸ்
Ice|Ais|冰块|பனிக்கட்டி
Red beans|Kacang merah|红豆|சிவப்பு பீன்ஸ்
Rose syrup|Sirap ros|玫瑰糖浆|ரோஜா பாகு
Cook at the stove|Masak di dapur|在炉灶上烹煮|அடுப்பில் சமை
Toss in the mixing bowl|Gaul dalam mangkuk|在拌碗中拌匀|கலவைப் பாத்திரத்தில் கிளறு
Shave and top at the ice station|Kisar ais dan tambah bahan di stesen ais|在刨冰台刨冰并加配料|பனிக்கட்டி நிலையத்தில் துருவிப் பொருட்களைச் சேர்
Stir-fry at the stove|Goreng di dapur|在炉灶上翻炒|அடுப்பில் வதக்கு
Cook on the grill|Bakar di pemanggang|在烤架上烤制|கிரில்லில் சமை
Simmer at the stove|Reneh di dapur|在炉灶上炖煮|அடுப்பில் மெல்லக் கொதிக்க விடு
Malay|Melayu|马来|மலாய்
Chinese|Cina|华人|சீன
Indian|India|印度|இந்திய
Training|Latihan|练习|பயிற்சி
Rice & dessert|Nasi dan pencuci mulut|米饭和甜品|சாதமும் இனிப்பும்
Hot favourites|Hidangan panas|热门热菜|பிரியமான சூடான உணவுகள்
Full hawker menu|Menu penjaja penuh|完整小贩菜单|முழு தெருவுணவு மெனு
Chop marked ingredients at a cutting board. Fry ikan bilis at the fryer when it’s on the recipe.|Potong bahan bertanda di papan pemotong. Goreng ikan bilis jika diperlukan.|在砧板上切好标注的食材。食谱需要时，用炸锅炸小鱼干。|குறிக்கப்பட்ட பொருட்களை வெட்டுப் பலகையில் நறுக்குங்கள். தேவைப்பட்டால் நெத்திலியைப் பொரியுங்கள்.
Collect hot food before the burn countdown reaches zero. Use clean dishware to plate and deliver at Serve.|Angkat makanan panas sebelum hangus. Gunakan pinggan bersih dan hantar ke kaunter sajian.|在烧焦倒计时结束前取出热菜。用干净餐盘装盘并送到出餐台。|கருகும் நேரம் முடியும் முன் சூடான உணவை எடுங்கள். சுத்தமான தட்டில் வைத்து பரிமாறும் இடத்தில் கொடுங்கள்.
Work at a station|Gunakan stesen|操作工作台|நிலையத்தைப் பயன்படுத்து
On-screen controls|Kawalan pada skrin|屏幕操控|திரைக் கட்டுப்பாடுகள்
Edit controls|Ubah kawalan|调整操控|கட்டுப்பாடுகளை மாற்று
Chicken Rice: add chopped chicken, soy dressing and fragrant rice at the stove.|Nasi ayam: masukkan ayam cincang, sos kicap dan nasi wangi di dapur.|鸡饭要在炉灶加入切好的鸡肉、酱油和香饭。|சிக்கன் சாதத்திற்கு நறுக்கிய கோழி, சோயா சாஸ் மற்றும் மணமுள்ள சாதத்தை அடுப்பில் சேர்க்கவும்.
E · Put whole or chopped chicken in the oven|E · Masukkan ayam seekor atau yang dipotong ke dalam ketuhar|E · 把整鸡或切好的鸡肉放入烤箱|E · முழு அல்லது நறுக்கிய கோழியை ஓவனில் வைக்கவும்
Joystick|Kayu ria|摇杆|இயக்கக் குச்சி
Size|Saiz|大小|அளவு
Save|Simpan|保存|சேமி
Reset|Set semula|重置|மீட்டமை
Drag a control to move it. Use the slider to resize it.|Seret kawalan untuk memindahkannya. Laraskan saiz dengan peluncur.|拖动控件调整位置，用滑块调整大小。|கட்டுப்பாட்டை இழுத்து நகர்த்தவும். அளவை மாற்ற ஸ்லைடரைப் பயன்படுத்தவும்.
Time out!|Masa tamat!|时间到！|நேரம் முடிந்தது!
Continue to shop|Teruskan ke kedai|继续前往店铺|கடைக்குச் செல்
Go to Serve and press {use} to complete the lesson.|Pergi ke kaunter hidangan dan tekan {use} untuk tamatkan latihan.|到出餐台按 {use}，完成练习。|பரிமாறும் இடத்திற்குச் சென்று {use} அழுத்திப் பயிற்சியை முடிக்கவும்.
Return to {station} and press {use} to collect the order.|Kembali ke {station} dan tekan {use} untuk ambil pesanan.|回到{station}按 {use} 取餐。|{station} திரும்பிச் சென்று {use} அழுத்தி உணவை எடுக்கவும்.
Wait at {station} until the order is ready.|Tunggu di {station} sehingga pesanan siap.|在{station}等餐点做好。|உணவு தயாராகும் வரை {station} அருகே காத்திருக்கவும்.
Put down your item with {use} to free your hands.|Tekan {use} untuk letak barang dan kosongkan tangan.|按 {use} 放下手中的物品。|கையில் உள்ள பொருளை வைக்க {use} அழுத்தவும்.
Go to Cups and press {use} for a clean cup.|Pergi ke stesen cawan dan tekan {use} untuk ambil cawan bersih.|到杯架按 {use} 取干净的杯子。|கோப்பை அலமாரியில் {use} அழுத்திச் சுத்தமான கோப்பையை எடுக்கவும்.
Go to Plates and press {use} for a clean plate.|Pergi ke stesen pinggan dan tekan {use} untuk ambil pinggan bersih.|到盘架按 {use} 取干净的盘子。|தட்டு அலமாரியில் {use} அழுத்திச் சுத்தமான தட்டை எடுக்கவும்.
Go to the burned batch and press {work} to clear it.|Pergi ke masakan hangus dan tekan {work} untuk membuangnya.|走到烧焦的餐点旁，按 {work} 清理。|கருகிய உணவின் அருகே சென்று {work} அழுத்தி அகற்றவும்.
Go to Chop and press {use} to put down {ingredient}.|Pergi ke papan pemotong dan tekan {use} untuk letak {ingredient}.|到砧板按 {use} 放下{ingredient}。|வெட்டும் பலகையில் {ingredient} வைக்க {use} அழுத்தவும்.
Go to the fryer and press {use} to load ikan bilis.|Pergi ke penggoreng dan tekan {use} untuk masukkan ikan bilis.|到炸锅按 {use} 放入江鱼仔。|பொரிப்பானில் நெத்திலியைப் போட {use} அழுத்தவும்.
Go to {station} and press {use} to add {ingredient}.|Pergi ke {station} dan tekan {use} untuk masukkan {ingredient}.|到{station}按 {use} 加入{ingredient}。|{station} அருகே சென்று {ingredient} சேர்க்க {use} அழுத்தவும்.
Press {work} at the fryer to fry the ikan bilis.|Tekan {work} di penggoreng untuk menggoreng ikan bilis.|在炸锅旁按 {work} 炸江鱼仔。|நெத்திலியைப் பொரிக்க {work} அழுத்தவும்.
Press {work} at the cutting board to chop {ingredient}.|Tekan {work} di papan pemotong untuk potong {ingredient}.|在砧板旁按 {work} 切{ingredient}。|வெட்டும் பலகையில் {ingredient} வெட்ட {work} அழுத்தவும்.
Wait for {ingredient} to finish.|Tunggu sehingga {ingredient} siap.|等待{ingredient}处理完成。|{ingredient} தயாராகும் வரை காத்திருக்கவும்.
Press {use} to pick up the prepared {ingredient}.|Tekan {use} untuk ambil {ingredient} yang sudah disediakan.|按 {use} 拿起处理好的{ingredient}。|தயாரான {ingredient} எடுக்க {use} அழுத்தவும்.
Press {work} at the fryer to clear the burned ikan bilis.|Tekan {work} di penggoreng untuk membuang ikan bilis hangus.|在炸锅旁按 {work} 清掉烧焦的江鱼仔。|கருகிய நெத்திலியை அகற்ற {work} அழுத்தவும்.
Find {ingredient} and press {use} to pick it up.|Cari {ingredient} dan tekan {use} untuk mengambilnya.|找到{ingredient}，按 {use} 拿取。|{ingredient} எடுக்க அதன் அருகே சென்று {use} அழுத்தவும்.
All ingredients are in. Press {work} at {station}.|Semua bahan sudah dimasukkan. Tekan {work} di {station}.|食材已放齐。在{station}按 {work} 开始制作。|எல்லாப் பொருட்களும் சேர்க்கப்பட்டன. {station} அருகே {work} அழுத்தவும்.
Move up|Gerak ke atas|向上移动|மேலே நகர்
Move down|Gerak ke bawah|向下移动|கீழே நகர்
Move left|Gerak ke kiri|向左移动|இடப்புறம் நகர்
Move right|Gerak ke kanan|向右移动|வலப்புறம் நகர்
Use|Guna|拿取或放下|பயன்படுத்து
Work|Sediakan|操作工作台|சமை
Drop or pick up a floor item|Letak atau ambil barang di lantai|放下或捡起地上的物品|தரையில் வை அல்லது தரையிலிருந்து எடு
There’s already an item here. Move to a clear tile.|Sudah ada barang di sini. Pindah ke petak kosong.|这里已有物品。请移到空格。|இங்கே ஏற்கெனவே ஒரு பொருள் உள்ளது. காலியான கட்டத்திற்குச் செல்லுங்கள்.
Stand on a dropped item and press E to pick it up.|Berdiri di atas barang dan tekan E untuk mengambilnya.|站到物品所在格，按 E 捡起。|கீழே வைத்த பொருளின் மீது நின்று E அழுத்தி எடுங்கள்.
Pick up, drop, serve|Ambil, letak, sajikan|拿取、放下、上菜|எடு, வை, பரிமாறு
E · Pick up floor item|E · Ambil barang di lantai|E · 捡起地上的物品|E · தரையிலிருந்து பொருளை எடு
E · Drop held item|E · Letak barang di lantai|E · 放下手中的物品|E · கையிலுள்ள பொருளைத் தரையில் வை
Pick up, place, serve|Ambil, letak, sajikan|拿取、放置、上菜|எடு, வை, பரிமாறு
Arrow keys|Kekunci anak panah|方向键|அம்புக்குறி விசைகள்
The timer starts when you’re ready.|Masa bermula apabila anda sedia.|准备好后开始计时。|நீங்கள் தயாரானதும் நேரம் தொடங்கும்.
Follow the recipe and serve one dish to complete the lesson.|Ikut resipi dan sajikan satu hidangan untuk melengkapkan latihan.|按食谱完成并上菜即可结束练习。|பயிற்சியை முடிக்கச் செய்முறையைப் பின்பற்றி ஒரு உணவைப் பரிமாறுங்கள்.
Collect the listed ingredients. Chop marked ingredients at a board and fry ikan bilis when listed.|Ambil bahan yang disenaraikan. Potong bahan bertanda dan goreng ikan bilis jika diperlukan.|领取所列食材。切好标注的食材，需要时炸小鱼干。|பட்டியலில் உள்ள பொருட்களை எடுங்கள். குறிக்கப்பட்டவற்றை நறுக்கி, தேவைப்பட்டால் நெத்திலியைப் பொரியுங்கள்.
Use a clean plate to collect the finished dish before it burns, then bring it to Serve.|Gunakan pinggan bersih untuk mengangkat makanan sebelum hangus dan bawa ke kaunter sajian.|烧焦前用干净餐盘装盘，然后送到出餐台。|உணவு கருகும் முன் சுத்தமான தட்டில் எடுத்து, பரிமாறும் இடத்தில் கொடுங்கள்.
Sambal is provided at the stove.|Sambal disediakan di dapur.|炉灶已备好参巴酱。|அடுப்பில் சம்பல் தயாராக உள்ளது.
Rose syrup is provided at the ice station.|Sirap ros disediakan di stesen ais.|刨冰台已备好玫瑰糖浆。|பனிக்கட்டி நிலையத்தில் ரோஜா பாகு தயாராக உள்ளது.
Walk up to a station to interact.|Dekati stesen untuk menggunakannya.|靠近工作台进行操作。|பயன்படுத்த நிலையத்தை அணுகுங்கள்.
Connection lost. Reconnecting…|Sambungan terputus. Menyambung semula…|连接中断。正在重连…|இணைப்பு துண்டிக்கப்பட்டது. மீண்டும் இணைகிறது…
E · Serve a plated order|E · Sajikan hidangan|E · 上菜|E · தட்டிலுள்ள உணவைப் பரிமாறு
E · Take or return a clean plate|E · Ambil atau pulangkan pinggan bersih|E · 拿取或归还干净餐盘|E · சுத்தமான தட்டை எடு அல்லது திருப்பிக் கொடு
E · Add the ingredients listed on the ticket|E · Masukkan bahan pada tiket|E · 加入订单上的食材|E · ஆர்டரில் உள்ள பொருட்களைச் சேர்
E · Pick up the dish with clean dishware|E · Ambil hidangan dengan pinggan bersih|E · 用干净餐盘装盘|E · சுத்தமான தட்டில் உணவை எடு
E · Pick up|E · Ambil|E · 拿取|E · எடு
Burns in|Hangus dalam|烧焦倒计时|கருகும் நேரம்
BURN|HANGUS|烧焦|கருகும்
BURNED|HANGUS|已烧焦|கருகியது
READY|SEDIA|已完成|தயார்
CHOP|POTONG|切菜|நறுக்கு
STOVE|DAPUR|炉灶|அடுப்பு
GRILL|PEMANGGANG|烤架|கிரில்
MIX|GAUL|拌料|கிளறு
ICE STATION|STESEN AIS|刨冰台|பனிக்கட்டி நிலையம்
WASH|BASUH|清洗|கழுவு
SERVE|SAJI|出餐|பரிமாறு
PLATES|PINGGAN|餐盘|தட்டுகள்
CUPS|CAWAN|杯子|கோப்பைகள்
CUP RETURN|CAWAN KOTOR|杯子回收|கோப்பைத் திருப்புக
TABLE|MEJA|备餐台|மேசை
Clean cups|Cawan bersih|干净杯子|சுத்தமான கோப்பைகள்
Cup returns|Cawan kotor|已退回的杯子|திரும்பிய கோப்பைகள்
Serve in a cup|Hidang dalam cawan|用杯子盛装|கோப்பையில் பரிமாறு
E · Fill a clean cup|E · Isi cawan bersih|E · 用干净杯子盛装|E · சுத்தமான கோப்பையை நிரப்பு
E · Use a clean plate|E · Guna pinggan bersih|E · 用干净餐盘装盘|E · சுத்தமான தட்டைப் பயன்படுத்து
RETURN|PULANG|回收|திருப்புக
BIN|TONG|垃圾桶|குப்பைத்தொட்டி
FRYER|PENGGORENG|炸锅|பொரிப்பான்
Room host|Hos bilik|房主|அறை நடத்துபவர்
Reconnecting|Menyambung semula|正在重连|மீண்டும் இணைகிறது
Copied!|Disalin!|已复制！|நகலெடுக்கப்பட்டது!
Ready to start.|Sedia untuk bermula.|可以开始了。|தொடங்கத் தயார்.
Waiting for the host to start.|Menunggu hos memulakan permainan.|等待房主开始。|அறை நடத்துபவர் தொடங்கக் காத்திருக்கிறது.
Waiting for the host to start a rematch.|Menunggu hos memulakan perlawanan semula.|等待房主开始新一局。|அறை நடத்துபவர் மறுபோட்டியைத் தொடங்கக் காத்திருக்கிறது.
Return to town?|Kembali ke pekan?|返回小镇？|ஊருக்குத் திரும்பவா?
Keep cooking|Teruskan memasak|继续烹饪|தொடர்ந்து சமை
Return to town|Kembali ke pekan|返回小镇|ஊருக்குத் திரும்பு
Leaving will end this training session.|Latihan ini akan tamat jika anda keluar.|离开将结束本次训练。|வெளியேறினால் இந்தப் பயிற்சி முடியும்.
Your team will keep cooking without you.|Pasukan anda akan terus memasak tanpa anda.|离开后，队友会继续烹饪。|நீங்கள் வெளியேறினாலும் உங்கள் குழு தொடர்ந்து சமைக்கும்.
Leaving will end this round. You keep the coins you earned.|Pusingan ini akan tamat. Syiling yang diperoleh tetap milik anda.|离开将结束本局，已赚取的金币会保留。|வெளியேறினால் இந்தச் சுற்று முடியும். ஈட்டிய நாணயங்கள் உங்களிடமே இருக்கும்.
Kitchen layout|Susun atur dapur|厨房布局|சமையலறை அமைப்பு
Tap two stations to swap. Locked stations stay in place.|Tekan dua stesen untuk bertukar tempat. Stesen berkunci kekal.|点击两个工作台交换位置。带锁的工作台不能移动。|இடம் மாற்ற இரண்டு நிலையங்களைத் தொடவும். பூட்டியவற்றை நகர்த்த முடியாது.
Saves left|Baki simpanan|剩余保存次数|மீதமுள்ள சேமிப்புகள்
Default layout|Susun atur asal|默认布局|இயல்பான அமைப்பு
Undo all|Batal semua|撤销全部|அனைத்தையும் மீட்டமை
50 coins buys 3 saves across all shops. Teams use the room creator’s layout.|50 syiling untuk 3 simpanan di semua kedai. Pasukan guna susun atur pembuka bilik.|50 金币可保存 3 次，所有店铺通用。组队使用建房者的布局。|50 நாணயங்களுக்கு எல்லாக் கடைகளிலும் மொத்தம் 3 முறை சேமிக்கலாம். குழு அறையை உருவாக்கியவரின் அமைப்பைப் பயன்படுத்தும்.
Layout saved|Susun atur disimpan|布局已保存|அமைப்பு சேமிக்கப்பட்டது
Not enough coins|Syiling tidak cukup|金币不足|நாணயங்கள் போதாது
Pay 50 & save · 2 left|Bayar 50 dan simpan · baki 2|支付 50 并保存 · 剩余 2 次|50 செலுத்திச் சேமி · மீதி 2
Save · use 1|Simpan · guna 1|保存 · 消耗 1 次|சேமி · 1 பயன்படுத்தவும்
Back|Kembali|返回|திரும்பு
Turn your phone sideways|Pusing telefon anda|请横放手机|கைபேசியைத் திருப்பவும்
Play in landscape. Turn on auto-rotate if needed.|Main secara melintang. Hidupkan putaran automatik jika perlu.|请使用横屏游玩。如有需要，请开启自动旋转。|கிடைமட்டமாக விளையாடவும். தேவைப்பட்டால் தானியங்கித் திருப்பத்தை இயக்கவும்.
Room code not found.|Kod bilik tidak ditemui.|找不到房间代码。|அறைக் குறியீடு கிடைக்கவில்லை.
This kitchen is full.|Dapur ini penuh.|此房间已满。|இந்தச் சமையலறை நிரம்பியுள்ளது.
Enter a chef nickname.|Masukkan nama panggilan cef.|请输入厨师昵称。|சமையலர் புனைப்பெயரை உள்ளிடுங்கள்.
Too many attempts. Try again later.|Terlalu banyak percubaan. Cuba lagi nanti.|尝试次数过多，请稍后重试。|அதிக முயற்சிகள். பிறகு மீண்டும் முயலுங்கள்.
Use 3–24 letters, numbers, underscores or hyphens and a password of 8–128 characters.|Gunakan 3–24 huruf, nombor, garis bawah atau sempang dan kata laluan 8–128 aksara.|用户名须为 3–24 位字母、数字、下划线或连字符，密码须为 8–128 个字符。|3–24 ஆங்கில எழுத்துகள், எண்கள், அடிக்கோடுகள் அல்லது இணைப்புக்கோடுகளையும் 8–128 எழுத்துக் கடவுச்சொல்லையும் பயன்படுத்துங்கள்.
Check your profile details.|Semak butiran profil anda.|请检查个人资料。|உங்கள் சுயவிவர விவரங்களைச் சரிபாருங்கள்.
`.trim().split('\n').map(line => line.split('|'))
const dictionary = new Map(entries.map(([key, ms, zh, ta]) => [key, { ms, zh, ta }]))
export function t(text: string) {
  return language === 'en' ? text : dictionary.get(text)?.[language] ?? text
}
