# Koncar Elektro: Meta Pixel i Google Ads

Sve radi sa nalogom koji ima pristup Meta Business nalogu i Google Ads nalogu Končar Elektro.

---

## Šta treba da pošaljete (4 vrednosti)

| # | Šta | Kako izgleda | Odakle |
|---|-----|--------------|--------|
| 1 | Meta Pixel ID | `123456789012345` (15–16 cifara) | Meta, korak A |
| 2 | Google Ads ID | `AW-123456789` | Google Ads, korak B |
| 3 | Label za „Kupovinu“ | npr. `AbC1dEfGhIjK` | Google Ads, korak B |
| 4 | Label za „Poziv / Viber“ | npr. `XyZ9kLmNoPqR` | Google Ads, korak C (opciono) |

---

## A) Meta Pixel ID (Facebook / Instagram)

1. Otvorite **https://business.facebook.com/events_manager2** i prijavite se nalogom koji vodi reklame.
2. Gore levo izaberite poslovni nalog (Business portfolio) **Končar Elektro**.
3. U levom meniju kliknite **Izvori podataka (Data sources)**.
4. **Ako na spisku već postoji pixel / dataset** (ime je obično „Končar…“ ili „… Pixel“):
   - kliknite na njega;
   - **ID** je broj ispisan ispod imena, a vidi se i u **Podešavanja (Settings)**;
   - kopirajte ga i pošaljite. Ako ih ima više, pošaljite onaj koji je vezan za oglase koje vodite.
5. **Ako nema nijednog:**
   - kliknite zeleno dugme **+ Poveži izvore podataka (Connect data)** → **Veb (Web)** → **Poveži (Connect)**;
   - za ime upišite `Končar Elektro sajt` i kliknite **Napravi (Create)**;
   - kada traži adresu sajta, upišite `koncarelektro.rs`;
   - kada pita kako da instalirate kod, izaberite **ručnu instalaciju (Install code manually)**. Kod ne morate da kopirate, ugradili smo ga mi. Zatvorite prozor;
   - pixel se sada vidi pod **Izvori podataka**. Kopirajte njegov ID.

**Preporučeno (5 minuta): potvrda domena.** U **Business settings → Bezbednost brenda (Brand safety) → Domeni (Domains) → Dodaj** upišite `koncarelektro.rs`. Izaberite opciju **Meta-tag** i pošaljite nam ceo red koji počinje sa `<meta name="facebook-domain-verification"…`. Ubacićemo ga na sajt, a vi posle kliknete **Potvrdi (Verify)**.

---

## B) Google Ads: konverzija „Kupovina“

1. Otvorite **https://ads.google.com** i izaberite nalog **Končar Elektro**. Broj naloga `123-456-7890` stoji gore desno.
2. U levom meniju: **Ciljevi (Goals) → Konverzije (Conversions) → Rezime (Summary)**.
3. **Prvo proverite spisak.** Ako već postoji konverzija „Purchase“ ili „Kupovina“, posebno uvezena iz GA4 (u koloni izvora piše *Google Analytics*), javite nam pre nego što nastavite. U suprotnom bi se kupovine brojale dva puta.
4. Kliknite **+ Napravi konverziju (New conversion action)** → **Veb-sajt (Website)**.
5. Upišite `https://koncarelektro.rs` i kliknite **Skeniraj (Scan)**.
6. Ispod predloga kliknite **+ Dodaj konverziju ručno (Add a conversion action manually)** i popunite polja:
   - **Kategorija cilja:** *Kupovina (Purchase)*;
   - **Naziv:** `Kupovina – sajt`;
   - **Vrednost:** *Koristi različite vrednosti za svaku konverziju*, valuta **RSD**. Kao podrazumevanu vrednost upišite npr. `10000`;
   - **Broj (Count):** *Svaka (Every)*;
   - ostalo ostavite kako jeste i kliknite **Gotovo (Done)**, pa **Sačuvaj i nastavi (Save and continue)**.
7. Na ekranu za podešavanje taga izaberite **Instaliraj tag sami (Install the tag yourself)** ili **Use Google tag**.
8. Pronađite deo **Isečak događaja (Event snippet)**. U njemu je red poput:

   ```
   'send_to': 'AW-123456789/AbC1dEfGhIjK',
   ```

   - deo **pre** kose crte `/` je **Google Ads ID** (`AW-123456789`), stavka 2;
   - deo **posle** kose crte je **label za Kupovinu** (`AbC1dEfGhIjK`), stavka 3.
9. Na kraju kliknite **Gotovo**. Status će pisati „Neaktivno / Nema nedavnih konverzija“ sve dok ne uključimo kod na sajtu. To je normalno.

Ako prozor zatvorite pre koraka 8: **Ciljevi → Konverzije → Rezime**, kliknite na konverziju **Kupovina – sajt** → **Podešavanje taga (Tag setup)** → **Instaliraj tag sami**.

---

## C) Google Ads: konverzija „Poziv / Viber“ (opciono, preporučeno)

1. Ponovite korake **B4–B6** sa sledećim vrednostima:
   - **Kategorija:** *Kontakt (Contact)*;
   - **Naziv:** `Poziv / Viber sa sajta`;
   - **Vrednost:** *Ne koristi vrednost*;
   - **Broj:** *Jedna (One)*.
2. Iz isečka događaja uzmite **samo label** (deo posle `/`). To je stavka 4.
3. **Važna odluka za kolege:** u podešavanjima ove konverzije stoji **Primarna / Sekundarna** akcija.
   - **Sekundarna:** Google samo prikazuje broj klikova, a reklame optimizuje na kupovine. Preporuka za početak.
   - **Primarna:** Google optimizuje i na klikove za poziv. Tada broj konverzija raste, ali ne znači da je svaki klik prodaja.

---

### Šta sajt šalje

| Radnja posetioca | GA4 | Meta | Google Ads |
|---|---|---|---|
| Otvori stranu | page_view | PageView | (remarketing) |
| Pogleda proizvod | view_item | ViewContent | (remarketing) |
| Doda u korpu | add_to_cart | AddToCart | (remarketing) |
| Započne porudžbinu | begin_checkout | InitiateCheckout | — |
| **Kupi** (pouzećem, karticom ili uplatom) | purchase | **Purchase** | **Kupovina – sajt** |
| Klikne telefon / Viber / WhatsApp / e-mail | contact | Contact | Poziv / Viber sa sajta |

