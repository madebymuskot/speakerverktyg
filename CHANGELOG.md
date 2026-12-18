# Versionshistorik

Svensk, löpande historik för hubbens utgåvor och varje modul. Varje versionshöjning ska ha en rad här och i den maskinläsbara filen `changelog.json` (samma innehåll, visad på adminsidan under Versionshistorik och när man klickar på en versionsbricka).

## 1.7.26 (2026-12-18)
- OVR (1.11): i Ändra-dialogerna (och Lägg till) listas spelarna i dropdown-listorna i nummerordning (1, 2, 7, 10, 21) – Målskytt, Assist 1, Assist 2, utvisad spelare, skytt och tekningsvinnare, för båda lagen. Spelare utan nummer hamnar sist.

## 1.7.25 (2026-12-18)
- Klocka (1.8.43): klockans egen låsskärm visar nu stor vit rubrik 'Systemet låst' och gul undertext 'Tryck för att låsa upp' i stället för 'Systemet är låst från klockan', i samma stil som modulernas låsskärm. Klick på låsskärmen öppnar PIN-rutan som tidigare.
- Låsskärmen på modulerna (Speaker, På isen, Skott och tekning, Zon och innehav, OVR, Båsskärm, Domarskärm) är oförändrad: 'Systemet låst' / 'Lås upp via klockan'.

## 1.7.24 (2026-12-18)
- Klocka (1.8.42): knappen 'Lås systemet' är borttagen ur startrutan som öppnas med Nollställ match eller vid första start. Kvar i startrutan är 'Starta utan matchnummer' och, när en match finns att gå tillbaka till, 'Avbryt' – samma bredd, centrerade och med neutral grå ram.
- Klocka: 'Lås systemet' i bottenraden (bredvid Nollställ match och Kommunikationstest) och låsningen med PIN är oförändrade.

## 1.7.23 (2026-12-18)
- Klocka (1.8.41): Inställningar → Matchtider har ett tydligt mellanrum mellan rutan för Matchstart (klockslag) och texten 'räknar mot angiven matchstart', i både Chrome och Safari.
- Klocka: när man väljer en förinställning under Matchtider följer alla val med – antal perioder (3), periodlängd, paus, övertidslängd och antal förlängningar. Förbundsserie (Hockeyettan, U20, U18), U16, U15 och U14 ställer antal förlängningar på 1; U13 (ingen OT) ställer det på 0.
- Klocka: Nollställ match öppnar startrutan utan att rensa något. Matchen nollställs först när man väljer en ny match eller Starta utan matchnummer. Den nya knappen Avbryt (eller Esc) stänger rutan och går tillbaka till pågående match. Vid första start, när ingen match finns, visas ingen Avbryt-knapp.
- Klocka: knapparna Starta utan matchnummer, Lås systemet och Avbryt i startrutan är ungefär en tredjedel så breda som tidigare och centrerade. Den röda ramen runt Starta utan matchnummer och den röda ramen runt startrutan är borttagna; startrutan har samma neutrala ram som Ladda-menyn.
- Låsskärmen på modulerna när systemet är låst från klockan har samma stil som rutan 'Ingen match laddad': halvgenomskinlig bakgrund, skarp Piteå HC-logo, stor vit rubrik 'Systemet låst' och gul undertext 'Lås upp via klockan'. Gäller Speaker (1.9.9), På isen (1.9), Skott och tekning (1.7), Zon och innehav (1.6), OVR Rapport (1.10), Båsskärm (1.7) och Domarskärm (1.7). Klockans egen låsskärm med PIN är oförändrad.

## 1.7.22 (2026-12-18)
- Låsskärmen 'Systemet är låst från klockan' visar den skarpa högupplösta Piteå HC-logon (/publik/logos/pitea.png, 400×357 px) i stället för den lilla inbakade logon (140×125 px). Gäller Klocka (1.8.40) samt Båsskärm (1.6), Domarskärm (1.6), Speaker (1.9.8), På isen (1.8), Skott och tekning (1.6), Zon och innehav (1.5) och OVR Rapport (1.9) när systemet är låst från klockan.
- Rutan 'Ingen match laddad' visar samma skarpa Piteå HC-logo. Gäller Båsskärm, Domarskärm, Speaker, På isen, Skott och tekning, Zon och innehav, OVR Rapport, Resolume (1.7), Kommentator (1.2) och Serverskärm (1.2). Har hemmalaget en egen vald logo visas den som tidigare.
- Om den skarpa logofilen inte kan laddas (t.ex. fristående fil utan publik-mappen) visas den inbakade logon som reserv, så att ingen trasig bild syns.

## 1.7.21 (2026-12-18)
- Klocka (1.8.39): Mer luft mellan den stora klockan och raden 'spelat …' under den, så att kommatecknet inte nuddar raden när klockan visar tiondelar. Det tomma utrymmet under BUZZER/Mute, ovanför lagdelarna, är minskat med måtta.
- Klocka: Ladda-menyn vid Hemmalogo och Bortalogo har ingen rubrik och ingen röd linje överst längre. 'Ladda upp' (Välj en egen bildfil) och 'Ladda ner' (Sök logon på nätet igen) är kvar. Vid Hemmalogo har menyn dessutom valet 'Piteå HC' (Laddar förinställd logo), som återställer hemmalagets förinställda Piteå-logo.
- Admin (1.5.1): Ladda-menyn under 'Sparade lag' har ingen rubrik och ingen röd linje överst längre. 'Ladda upp' och 'Ladda ner' med sina förklarande texter är kvar.

## 1.7.20 (2026-12-18)
- OVR (1.8): Protokollet kan redigeras i OVR. Varje mål, utvisning, skott, tekning, på isen-händelse och plus/minus har 'Ändra' med Spara, Avbryt och Ta bort, och nya poster kan läggas till med '+ Lägg till …'. Ändringarna sparas i det gemensamma protokollet.
- Skott och tekning (1.5): Ny kryssruta 'Rapportera endast lag' – skott och tekningar registreras per lag utan spelare.
- Speaker (1.9.7), Speaker fristående (1.9.3), På isen (1.7) och Skott och tekning: ändringar från OVR visas direkt i öppna sidor, och ett klick i de modulerna skriver inte längre över OVR:s ändringar.

## 1.7.19 (2026-12-18)
- Klocka (1.8.38): Logoknappen vid Hemmalogo och Bortalogo heter nu 'Ladda'. Ett tryck ger valet 'Ladda upp' (egen bildfil, som tidigare) eller 'Ladda ner' (ny sökning efter lagets logo på nätet, med förhandsvisning på mörk yta och rutmönster och 'Använd logo'). Saknar laget namn skriver man lagnamnet i sökrutan.
- Klocka: Längst ner ligger 'Lås systemet', 'Nollställ match' och 'Kommunikationstest' på en rak linje på samma höjd (på smal telefonbredd staplas de).
- 'Lås klocka' heter nu 'Lås systemet' (bottenknappen och startrutan i Klocka). Låsskärmen i Klocka och i övriga moduler visar 'Systemet är låst från klockan'. Upplåsningsrutan heter 'Lås upp systemet'. Lås, PIN och sparade PIN-koder är oförändrade.
- Admin (1.5): Under 'Sparade lag' finns knappen 'Ladda' vid varje sparat lag, med samma val 'Ladda upp' / 'Ladda ner'.

## 1.7.18 (2026-12-18)
- Speaker (1.9.6): Mindre nedräkningssiffra (110 → 72 px) i fulltaligt-rutan och 1-minutsrutan, och något mindre rubrik (28 px) i fulltaligt-rutan, så att OK-knappen ryms helt inne i den fasta rutan (480×268 px) med marginal, även när den gröna rubriken går över två rader. Rutans storlek är oförändrad i gult och grönt läge.
- Klocka (1.8.37): Powerbreak-knappen blinkade direkt efter att en match laddats, innan nedsläpp. Nu lyser den stadigt redan när matchen är laddad, och ett tryck före nedsläpp startar Powerbreak. Medan klockan går är knappen grå och spärrad som tidigare.

## 1.7.17 (2026-12-18)
- Klocka (1.8.36): Flyttade knappen 'Skicka match till moduler' (med bekräftelse) in i Kommunikationstest-rutan och tog bort extra 'Ladda match'-knapp längst ner.
- Lås klocka: Halvtransparent svart bakgrund med lätt oskärpa på Klocka och låsta moduler så bakgrunden skymtar igenom.
- Speaker (1.9.5): Tog bort minutvalet i hubbkopplade Speaker (behålls i fristående Speaker 1.9.2), tog bort 'Ctrl+Enter'-text på 'Spara till protokoll', kortare gula banners ('Händelse från klockan - Mål 1-0' / 'UTVISNING LAG #NR'), samlad gul banner + korrekt delvis kvittning för 2+2, samt fast 480×268-storlek och samma rubrik ('1 minut - Period X') i 1-minutsrutan.
- OVR (1.7): Alla sektionsrubriker är nu utfällbara/ihopfällbara med pilindikator och sparas i localStorage.

## 1.7.16 (2026-12-17) – HOC-126: Klocka, systemlås, Speaker och moduler
- Klocka v1.8.35: sidhuvudet rensat (utan mellanslagstips), Lås klocka (utan låsikon) och Ladda match intill Kommunikationstest, ny knapp Skicka match till moduler, Matchstart under Matchtider, Starta nedräkning intill Time of day (grå/spärrad när match startat), Powerbreak På/Av-reglage, Tvinga period under Inställningar i exakt ordning 1–8, buggfix för Ta bort logo samt direkt lagnamnssynk till hubb och alla moduler.
- Systemlås: låsning i Klocka synkas via hubben så operatörsmoduler visar mörk logoskärm och blockerar inmatning, Jumbotron/Omklädningsrum visar Time of day och Domarskärm/Båsskärm visar mörk logoskärm tills PIN låser upp i Klocka.
- Speaker v1.9.4: gul hemma/borta-markering på Lineup (samma som flikarna), Utvisning rensar vald spelare helt vid tom input, Fulltaligt-rutan har fast storlek och texten <Lag> fulltaligt, fullbredds standardknapp Spara till protokoll, hubbens egna SOG per period inkl. dynamiska OT1/OT2/…, manuell inmatning med Spara för Publik samt Nästa hemma-/bortamatch.
- Skott & Teckning v1.4, Zon & Innehav v1.4, På isen v1.6: auto-byte av match och direkt lagnamnssynk från Klocka, gemensam bottenruta (Match – följer Klockan) på Skott och Zon, ~15 % större spelarcirklar på På isen och Lägg till nummer borttagen.

## Regler

- **Hubb-utgåva** (till exempel Hubb 1.0) höjs vid varje publicering till Mac.
- **Modulversion** (till exempel Klocka v1.0) höjs bara när just den modulen ändras. Mindre ändring = mindre steg (1.0 → 1.1). Stor eller brytande ändring = nytt huvudnummer (1.1 → 2.0).
- Varje höjning ska ha en kort, vanlig svenska förklaring i den här filen och i `changelog.json`. Siffrorna står i `modver.json`.

## Hubb

### 1.7.15 – 17 december 2026
Hubb 1.7.15: HOC-124. Lagloggor: hubben kan söka klubbloggor online (hockeyettan.se, Wikipedia, Wikimedia Commons) när ett lag saknar logga, visa förslagen på mörk bakgrund och spara den godkända loggan lokalt i hubben (mappen custom-logos/ bredvid lan-state.json). Sparade loggor fungerar sedan helt offline och följer med uppdateringar av hubben. Klocka 1.8.34 – bannern 'Saknar logga för …' högst upp med 'Sök logga' och ×; ett klick på 'Använd logga' sparar loggan och den visas direkt på alla skärmar. Admin 1.4 – nytt kort 'Lagloggor': sök logga online, godkänn med ett klick, se och ta bort sparade loggor.

### 1.7.14 – 17 december 2026
Hubb 1.7.14: HOC-123. Klocka 1.8.33 – nytt läge 'Lås klocka': knappen '🔒 Lås klocka' i startrutan (KLOCKA, efter Nollställ match) täcker Klockan med en mörk skärm med Piteå HC-loggan och texten 'Tryck för att låsa upp'. Kortkommandon (mellanslag, summer m.m.) fungerar inte när Klockan är låst, och låset finns kvar efter omladdning. Ett tryck på låsskärmen öppnar en PIN-ruta; rätt PIN-kod låser upp. Admin 1.3 – nytt kort 'Klocka PIN-kod' på adminsidan: PIN-koden (4–8 siffror, standard 1234) visas och kan ändras, sparas i hubben (klocka-pin.json) och gäller direkt för Klocka på alla enheter i nätverket, även efter omstart av hubben. I demoläget sparas PIN-koden i webbläsaren.

### 1.7.13 – 17 december 2026
Hubb 1.7.13: HOC-122. Klocka 1.8.32 – när den enda förlängningen (Antal förlängningar = 1) tar slut oavgjort går Klockan inte längre till SLUT. Klockan står kvar på 0:00 i förlängningen, stoppad, och en banner 'Straffar – förlängningen slutade oavgjort' visas högst upp med knappen 'Avsluta match'. Avsluta match sätter SLUT, och då startar automatisk Time of day som vanligt. Vid fler förlängningar, eller om någon leder, fungerar allt som tidigare.

### 1.7.12 – 17 december 2026
Hubb 1.7.12: HOC-121. Klocka 1.8.31 – bannern för automatisk Time of day efter matchslut ('Matchen är slut. Time of day slås på automatiskt om …', med krysset ×) ligger nu högst upp på Klockans sida, direkt under sidhuvudet, på samma plats som 'Laguppställning släppt – uppdatera'. Banderollerna ligger i en gemensam bannerplats som följer med överst vid scroll och staplas utan överlapp om flera visas samtidigt.

### 1.7.11 – 17 december 2026
Hubb 1.7.11: HOC-119. På isen 1.5 – de två knapparna Registrera mål och Registrera händelse överst är ersatta med en enda bred knapp Registrera händelse, lika bred som Töm isen. Knappen blinkar gult när Klockan registrerar ett mål eller en utvisning, och ett tryck bekräftar vilka som var på isen.

### 1.7.10 – 17 december 2026
Hubb 1.7.10: HOC-121. Klocka 1.8.30 – på bannern som visas när matchen är slut ('Matchen är slut. Time of day slås på automatiskt om …') är knappen 'Avbryt automatisk Time of day' ersatt med ett kryss × till höger på bannern. Krysset avbryter den automatiska Time of day precis som knappen gjorde.

### 1.7.9 – 17 december 2026
Hubb 1.7.9: HOC-120. Klocka 1.8.29 – knappen 'Laguppställning släppt – uppdatera' ligger nu högst upp på Klockans sida, direkt under sidhuvudet och ovanför klockan, så att den syns direkt utan att man behöver scrolla. Den följer med högst upp om man scrollar. Samma funktion som tidigare: visas när laguppställningen är släppt och laddar den vid klick.

### 1.7.8 – 17 december 2026
Hubb 1.7.8: HOC-118. Klocka 1.8.28 – om man redigerar tiden under pausen stoppas inte pausklockan, och efter Spara löper den vidare från den nya tiden utan att man behöver trycka START. Under perioder och förlängning fungerar Redigera tid som tidigare (klockan stoppas och står still efteråt).

### 1.7.7 – 17 december 2026
Hubb 1.7.7: HOC-117. Speaker 1.9.3 – Utvisning → Typ har en egen mörk väljare med knappar, i samma stil som Line-up, i stället för webbläsarens vita lista. Alla 24 engelska IIHF-typer visas som knappar; man kan skriva för att filtrera, även med svenska namn (t.ex. 'hög' ger High-sticking). Gäller Hemma, Borta och extrarader, och även Speaker fristående.

### 1.7.6 – 17 december 2026
Hubb 1.7.6: HOC-115. Speaker 1.9.2 – Snart-rutan ('Snart: 1 minut kvar av period X', i sista perioden 2 minuter) visar klockans aktuella tid, t.ex. 1:15, som räknas ner live, i stället för 'säg vid 1:00 · X s kvar'. Stoppuret ⏱ först i den gula remsan 'händelse från klockan väntar' är borttaget.

### 1.7.5 – 17 december 2026
Hubb 1.7.5: HOC-113. Klocka 1.8.27 – kortare knapptexter i Inställningar: Antal förlängningar heter nu 0, 1 och 1+ (tidigare Ingen, 1 och Tills mål), och SOG → Skott på tavlan heter Match och Period (tidigare Matchens (totalt) och Per period). Värdena och funktionen är desamma.

### 1.7.4 – 17 december 2026
Hubb 1.7.4: HOC-113. Klocka 1.8.26 – i Inställningar väljs Antal perioder (1, 2, 3), Antal förlängningar (Ingen, 1, Tills mål) och SOG (Matchens (totalt), Per period) med samma knappar som Klockans riktning, där det valda är markerat. Informationstexterna under SOG är borttagna.

### 1.7.3 – 17 december 2026
Hubb 1.7.3: Klocka 1.8.25 – även krysset ✕ (Ta bort utvisningen) på en 5-minutersutvisning (5 min och båda delarna av 5+20) är grått och frågar först 'Vill du verkligen ta bort utvisningen?' (Avbryt/Ta bort). Tidigare gällde frågan bara kvittningsrutan, så krysset tog bort 5-minutersutvisningen direkt.

### 1.7.2 – 16 december 2026
Hubb 1.7.2: HOC-111. Klockans inställningar (Matchtider) har Antal perioder (1–5, standard 3) och Antal förlängningar (0 = ingen förlängning, 1 standard, 2, 3 … eller Obegränsat – tills mål). Efter sista ordinarie perioden blir det som efter period 3 tidigare: förlängning vid oavgjort, annars slut. Efter en förlängning är matchen slut om någon leder; vid oavgjort kommer nästa förlängning om det finns fler (eller obegränsat), annars är matchen slut. Mellan förlängningar är det samma öppna paus (väntar på domare) som före första förlängningen. Ett mål under förlängning avslutar inte matchen automatiskt, som tidigare; matchen avslutas när förlängningen tar slut. Förlängningar visas som ÖT1, ÖT2, ÖT3 … i Klocka, Speaker, Båsskärm, Jumbotron, NDI Scorebug, TV, Domarskärm, Omklädningsrum, OVR och På isen. Inställningarna sparas med övriga inställningar, delas via hubben och behålls vid Nollställ match. Ingår tillsammans med Hubb 1.7 och 1.7.1.

### 1.7.1 – 16 december 2026
Hubb 1.7.1: Hubb 1.7 (en utvisning = en registerpost, spelarnumret kan rättas i efterhand) plus Klocka 1.8.23: kvittningsrutan på en 5-minutersutvisning (5 min och 5+20) är grå och frågar innan utvisningen kvittas.

### 1.7 – 16 december 2026
Hubb 1.7: en utvisning är en registerpost. Spelarnumret kan rättas i efterhand i Klocka (även medan utvisningen går) och följer med till Speaker, OVR, Domarskärm, NDI Utvisning, jumbotron, TV, båsskärm och tavlan; rättningar från Speaker går som tidigare tillbaka till Klocka. Klocka 1.8.22, Speaker 1.9, OVR Rapport 1.5, Domarskärm 1.3 och NDI Utvisning 1.3.

### 1.6 – 16 december 2026
Hubb 1.6: Klocka 1.8.21 med ny inställning SOG för skotten på tavlan (matchens totala eller per period) installerad på Macen. Westerstrand-bryggan kan läsa värdena, men skottens plats i tavlans protokoll mäts upp först.

### 1.5 – 15 december 2026
Hubb 1.5: På isen 1.3 installerad på Macen (tröghet vid markering av spelare och line, 3 sekunder).

### 1.4 – 15 december 2026
Ingen match laddad: rutan är borttagen från de publika skärmarna (jumbotron, TV, NDI-skärmarna och Omklädningsrum). Den finns kvar på Båsskärm, Domarskärm, Serverskärm och operatörsmodulerna. Samma utgåva: Klocka 1.8.20 går automatiskt över i Time of day fem minuter efter avslutad match. Samma utgåva: målknapparna +/− är gråa medan klockan går, och Båsskärm 1.3 visar pausskylt under periodpausen.

### 1.3 – 15 december 2026
Ingen match laddad: en halvgenomskinlig ruta med klubbloggan ligger över alla moduler och visningsskärmar (utom Klocka, Admin och startsidan) tills Klocka har laddat en match. Installerad på Macen.

### 1.2 – 15 december 2026
Klocka 1.8.19 installerad på Macen: Powerbreak och Timeout är gråa och spärrade medan klockan går, Timeout även under periodpausen och under en pågående powerbreak, och Avbryt stänger powerbreaken vid första trycket (felet gällde knappar som skrevs om flera gånger per sekund).

### 1.1 – 14 december 2026
Hubbens riktiga källa är synkad med sajten och installerad på Macen: Klocka 1.8.18, Speaker 1.7, Speaker fristående 1.9, OVR Rapport 1.3, Domarskärm 1.1, Båsskärm 1.1, Admin 1.2 med kortet Spelarbilder, samt periodlås-fixen. Speakergeneratorns mallar (template.html och template-fristaende.html) är uppdaterade så att nya byggen ger samma Speaker som sajten.

### 1.0 – 2 december 2026
Första utgåvan med synliga versionsnummer på alla moduler, rapport till admin när en enhet ansluter, och en gemensam versionshistorik. Hubben innehåller Klocka, Speaker, På isen, Skott och tekning, Zon och innehav, OVR Rapport, visningsskärmar, admin och serverskärm i det skick de hade den 2 december 2026.

## Moduler

### Klocka v1.8.34 – 17 december 2026
Lagloggor: när en match är laddad och ett lag saknar logga visas bannern 'Saknar logga för [lag]' högst upp med knappen 'Sök logga' och × (döljer bannern). 'Sök logga' öppnar en mörk ruta där hubben söker loggor online; varje förslag visas på mörk jumbotronbakgrund med ett litet rutmönster (syns rutorna igenom är loggan transparent), källa och storlek. 'Använd logga' sparar loggan i hubben och lägger in den i matchen, så att jumbotron, båsskärm och övriga skärmar visar den direkt. Har hubben redan en sparad logga för laget hämtas den automatiskt, även utan internet. En logga som hämtats automatiskt för ett annat lag byts ut när motståndet ändras.

### Admin v1.4 – 17 december 2026
Nytt kort 'Lagloggor' efter kortet Klocka PIN-kod: skriv ett lagnamn eller välj ett lag i aktuell match, tryck 'Sök logga online', förhandsgranska förslagen på mörk bakgrund med rutmönster och godkänn med 'Använd logga'. Under 'Sparade loggor i hubben' visas alla sparade loggor med knappen 'Ta bort'. I demoläget visas ett meddelande om att sökningen kräver den riktiga hubben.

### Klocka v1.8.33 – 17 december 2026
Lås klocka: i startrutan (KLOCKA) finns nu knappen '🔒 Lås klocka'. Den täcker Klockan med en mörk skärm med Piteå HC-loggan och texten 'Tryck för att låsa upp'. När Klockan är låst fungerar inga kortkommandon (mellanslag start/stopp, summer m.m.), och låset finns kvar efter omladdning av sidan. Ett tryck var som helst på låsskärmen öppnar en PIN-ruta (Lås upp / Avbryt, Enter fungerar). Fel PIN-kod ger 'Fel PIN-kod'. Rätt PIN-kod låser upp och visar startrutan igen om ingen match är laddad, annars vanlig Klocka. PIN-koden ställs in på adminsidan under 'Klocka PIN-kod' (standard 1234).

### Admin v1.3 – 17 december 2026
Nytt kort 'Klocka PIN-kod' efter kortet Klocka: visar och ändrar PIN-koden som låser upp Klocka när den är låst med 'Lås klocka'. PIN-koden ska vara 4–8 siffror och är 1234 om ingen kod är sparad. Koden kan visas eller döljas. Den sparas i hubben och gäller direkt för Klocka på alla enheter i nätverket, även efter omstart av hubben. I demoläget sparas PIN-koden i den här webbläsaren.

### Klocka v1.8.32 – 17 december 2026
Straffar efter en förlängning: tidigare gick matchen till SLUT (och automatisk Time of day) när den enda förlängningen tog slut oavgjort. Nu står klockan kvar på 0:00 i förlängningen, stoppad, och bannern 'Straffar – förlängningen slutade oavgjort' visas högst upp på samma plats som övriga banderoller. Mål kan läggas till som vanligt under straffarna. När straffarna är avgjorda trycker man 'Avsluta match' på bannern: matchen går till SLUT, bannern döljs och automatisk Time of day startar som vanligt. Bannern döljs också vid periodbyte, när tiden ändras till mer än 0:00 och vid Nollställ match, och den finns kvar efter omladdning. Om någon leder när förlängningen tar slut, eller om Antal förlängningar är fler än 1, fungerar allt som tidigare.

### Klocka v1.8.31 – 17 december 2026
Bannern för automatisk Time of day efter matchslut låg under BUZZER/Mute. Den ligger nu högst upp, direkt under sidhuvudet och ovanför klockan, på samma plats som 'Laguppställning släppt – uppdatera'. Om båda visas staplas de. Krysset × och hur nedräkningen och avbryt fungerar är oförändrat.

### På isen v1.5 – 17 december 2026
Överst på lagvyn finns nu en enda bred knapp, Registrera händelse, lika bred som Töm isen, i stället för Registrera mål och Registrera händelse. I viloläge loggar knappen en händelse. När Klockan lägger till ett mål eller en utvisning blinkar knappen gult och visar vad som väntar, till exempel 'Registrera händelse – mål 1–0' eller 'Registrera händelse – utvisning #12' med lag, period och tid. Ett tryck bekräftar vilka som var på isen för den händelsen, på samma sätt som tidigare för mål, och båda lagen bekräftar var för sig (även i lagläge ?lag=hemma/?lag=borta). Siffran på lagflikarna räknar både mål och utvisningar. Om Klockan tar bort ett mål eller en utvisning slutar knappen blinka för den. OVR är oförändrad: målen kopplas som tidigare, och utvisningsraderna från På isen kommer med i CSV-exporten bland övriga händelser.

### Klocka v1.8.30 – 17 december 2026
Bannern efter matchslut (automatisk Time of day): knappen 'Avbryt automatisk Time of day' under bannern är ersatt med ett kryss × till höger på själva bannern. Krysset har texten 'Avbryt Time of day' som beskrivning och avbryter nedräkningen och döljs sedan, precis som den gamla knappen. 'Tillbaka till matchvyn' är oförändrad.

### Klocka v1.8.29 – 17 december 2026
Knappen 'Laguppställning släppt – uppdatera' låg långt ner i rutan Match (swehockey). Den ligger nu högst upp på sidan, direkt under sidhuvudet och ovanför klockan, och följer med högst upp om man scrollar. Visning, döljning och klick fungerar som tidigare.

### Klocka v1.8.28 – 17 december 2026
Redigera tid under pausen: tidigare stoppade knappen Redigera tid pausklockan, och efter Spara stod den still tills man tryckte START. Nu stoppas pausklockan inte när man öppnar Redigera tid under pausen, och när den nya paustiden sparas (Spara eller Enter) löper pausklockan vidare direkt från den nya tiden. Det gäller även om pausklockan stod still innan. Avbryt ändrar inget. Under perioder (P1, P2, P3 …) och förlängning stoppas klockan som tidigare när man redigerar tiden och står still efter Spara.

### Speaker v1.9.3 – 17 december 2026
Utvisning → Typ: när man klickar eller ställer sig i TYP-fältet öppnas en mörk panel direkt under fältet med de 24 engelska IIHF-utvisningstyperna som knappar, i samma stil som Line-up (mörka knappar, vald typ markerad med gul vänsterkant och gul text). Panelen ligger över formuläret och flyttar inte layouten. Skriver man i fältet filtreras knapparna, både på engelska namn och på svenska namn (t.ex. 'hold', 'hög', 'fasth'). Klick på en knapp fyller i typen och stänger panelen; klick utanför eller Escape stänger den. Egen text kan fortfarande skrivas. Webbläsarens vita lista (datalist) visas inte längre. Gäller Hemma, Borta och extraraderna för väntande utvisningar från klockan, samt Speaker fristående.

### Speaker v1.9.2 – 17 december 2026
Snart-rutan för tid kvar (1 minut i period 1 och 2, 2 minuter i sista perioden) visar under rubriken klockans aktuella tid i samma format som klockvisningen, t.ex. 1:15, 1:14 …, och den uppdateras live medan klockan går. Tidigare stod det 'säg vid 1:00 · X s kvar'. Den gröna rutan 'säg nu' är oförändrad. I den gula remsan överst ('1 händelse från klockan väntar …', även 'händelser' i plural) är stoppuret ⏱ borttaget, så texten börjar direkt med antalet.

### Klocka v1.8.27 – 17 december 2026
Inställningar: kortare knapptexter. Antal förlängningar har knapparna 0, 1 och 1+ i stället för Ingen, 1 och Tills mål (0 = ingen förlängning, 1+ = obegränsat tills mål). SOG → Skott på tavlan har Match och Period i stället för Matchens (totalt) och Per period. Värdena (0, 1, 'inf' respektive match/per) och funktionen är oförändrade.

### Klocka v1.8.26 – 17 december 2026
Inställningar: Antal perioder, Antal förlängningar och SOG väljs med samma knapprad som Klockans riktning, och det valda är markerat (gult kantstreck). Antal perioder har knapparna 1, 2 och 3 (standard 3). Antal förlängningar har Ingen (0), 1 (standard) och Tills mål (obegränsat, som tidigare). SOG har Matchens (totalt) och Per period. Förklaringstexten under SOG och raden 'Tavlan visar nu' är borttagna, så SOG ser lika rent ut som Klockans riktning. Valen sparas och delas via hubben som tidigare, och markeringen följer med vid omladdning och när en annan modul ändrar valet. Periodflödet och förlängningarna fungerar som tidigare (Tills mål ger ÖT1, ÖT2 … och ett mål i förlängningen avslutar inte matchen automatiskt).

### Klocka v1.8.25 – 17 december 2026
Krysset ✕ (Ta bort utvisningen) på utvisningskortet visas grått för 5-minutersutvisningar: 5 min och båda delarna av 5+20. Klickar man på det frågar Klocka i samma ruta som kvittningsrutan: "Vill du verkligen ta bort utvisningen? En 5-minutersutvisning ligger kvar oavsett mål." med Avbryt och Ta bort. Avbryt (eller Esc) ändrar inget. Ta bort tar bort utvisningen (eller den delen av 5+20), som krysset gjorde direkt tidigare. 2-minutersutvisningar tas bort direkt som tidigare.

### Klocka v1.8.24 – 16 december 2026
Inställningar → Matchtider: Antal perioder (1–5, standard 3) och Antal förlängningar (0 – ingen förlängning, 1–5, Obegränsat – tills mål), bredvid längden för Övertid (OT). Periodflödet, pauserna, slutet av matchen och Tvinga period följer antalet. Förlängningar heter ÖT1, ÖT2 …

### Speaker v1.9.1 – 16 december 2026
Speaker följer Klockans antal perioder och förlängningar: periodknapparna visar 1 … n och ÖT1, ÖT2 … när de finns, och periodvisningen visar ÖT1, ÖT2 … i stället för OT. Paus före en förlängning visar rätt föregående period även vid annat antal perioder än 3.

### Domarskärm v1.4 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### OVR Rapport v1.6 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### På isen v1.4 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### Skott och tekning v1.3 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### Zon och innehav v1.3 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### Båsskärm v1.4 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### Jumbotron v1.4 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### TV-skärm v1.3 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### NDI Scorebug v1.3 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### Omklädningsrum v1.3 – 16 december 2026
Förlängningar visas som ÖT1, ÖT2 … och period 4 och 5 fungerar när Klockan är inställd på fler perioder (HOC-111).

### Klocka v1.8.23 – 16 december 2026
Kvittningsrutan på utvisningskortet visas grå för 5-minutersutvisningar: 5 min och båda delarna av 5+20 (även 20-delen, som är personlig och inte heller försvinner vid mål; 20-delen hade ingen ruta tidigare och har nu en grå ruta). Bockar man i rutan ändå, med klick, tryck på pekskärm/iPad eller mellanslag, frågar Klocka i en egen ruta: "Vill du verkligen ta bort utvisningen? En 5-minutersutvisning ligger kvar oavsett mål." med Avbryt och Ta bort. Avbryt (eller Esc) ändrar inget. Ta bort gör samma sak som en vanlig kvittning: utvisningen markeras kvittad, registerposten uppdateras och tavlan/Westerstrand visar den inte (!p.coin). För 20-delen i 5+20, som inte kan kvittas, tar Ta bort bort den delen, som krysset gör. Att ta bort en bock (ångra kvittning) frågar inte. 2-minutersutvisningar fungerar som tidigare.

### Klocka v1.8.22 – 16 december 2026
Rätta spelarnumret på en befintlig utvisning: klicka på #numret i utvisningskortet, skriv rätt nummer och tryck Enter (Esc avbryter). Fungerar även medan klockan och utvisningen går. Det är samma utvisning som förut (samma händelse, utvisningstid och kvarvarande tid), och båda delarna i 2+2, 2+10 och 5+20 får numret. Ändringen går ut till Speaker, OVR, Domarskärm och alla skärmar. Sista ändringen vinner, så en äldre rättning från Speaker skriver inte över en senare rättning i Klocka.

### Speaker v1.9 – 16 december 2026
När Klocka rättar spelarnumret på en utvisning som redan ligger i protokollet byts spelaren på samma rad (nummer och namn ur laglistan, även båda raderna för 2+2, 2+10 och 5+20). Tid och utvisningstid ändras inte. Raden får markeringen "Ändrat i Klocka: 22 → 38" och en kort notis visas. Väntande, ännu inte sparade utvisningar med Klockans förslag uppdateras också. Rättningar från Speaker går som tidigare tillbaka till Klocka, utan att studsa tillbaka.

### OVR Rapport v1.5 – 16 december 2026
Utvisningar som kommer från Klocka visar alltid Klockans aktuella spelarnummer (med namnet ur laglistan), även om Speaker inte är öppen när numret rättas.

### Domarskärm v1.3 – 16 december 2026
Utvisningar visar Klockans aktuella spelarnummer. Speaker-radens namn och orsak används bara när numret stämmer, och raderna för 2+2, 2+10 och 5+20 kopplas till rätt utvisning.

### NDI Utvisning v1.3 – 16 december 2026
Utvisningsgrafiken läser utvisningen live, så ett spelarnummer som rättas i Klocka syns direkt även medan grafiken visas.

### Båsskärm v1.3 – 15 december 2026
Båsskärmen visar en pausskylt under periodpausen (PAUS) med pausens nedräkning, i samma stil som POWERBREAK-remsan. Skylten fyller skärmen när laget inte har några utvisningar och visas som en remsa när laget har utvisningar. Text och nedräkning är samma som på Domarskärmen, till exempel "PAUS – nästa P2". Skylten försvinner när pausen är slut.


### Klocka v1.8.21 – 16 december 2026
Ny rubrik SOG under Inställningar. Där väljer man om skotten på tavlan ska vara matchens (totalt, standard) eller per period. Per period nollas tavlans skott vid periodbyte, men först när pausen är slut, så tavlan visar periodens skott under hela pausen. Väljer man per period får man vid matchens slut frågan om matchens totala skott ska visas på tavlan, och kan växla i efterhand med en knapp under SOG. Skotten registreras som tidigare; valet påverkar bara vad tavlan visar (state-fältet sogBoard, som Westerstrand-bryggan läser). Valet behålls vid Nollställ match.

### Klocka v1.8.20 – 15 december 2026
Klockan går automatiskt över i Time of day fem minuter efter avslutad match (perioden SLUT). Den befintliga Time of day-funktionen används, så jumbotron, TV, NDI-skärmarna och Omklädningsrum visar klockslaget. Sluttiden sparas, så nedräkningen och läget överlever omladdning, och skärmarna växlar även om Klocka är stängd. I Klocka visas en nedräkning med knappen "Avbryt automatisk Time of day", och när läget är påslaget finns knappen "Tillbaka till matchvyn". Time of day-knappen fungerar som tidigare. Ny match, ny period eller nollställning återgår till normalt läge. De äldre jumbotron-sidorna (gammal och förslag) har fått samma Time of day-lager som övriga skärmar. Dessutom är målknapparna + och − för båda lagen gråa och spärrade medan matchklockan går i P1–P3 eller förlängning, precis som Utvisa, Powerbreak och Timeout. Det gäller även genvägarna (Q, A, P, L och knapplådans F14–F17) och andra sätt att ändra mål. De fungerar igen när klockan stoppas.

### Jumbotron v1.3 – 15 december 2026
Time of day: den här jumbotron-sidan har fått samma Time of day-lager som övriga skärmar, så den visar klockslaget när Time of day är på, även när det slås på automatiskt fem minuter efter avslutad match.


### Jumbotron v1.2 – 15 december 2026
Rutan "Ingen match laddad" är borttagen från den här publika skärmen. Jumbotron, TV, NDI-skärmarna och Omklädningsrum visar ingen ruta, logga eller text när ingen match är laddad, inte heller via /screens/.

### TV-skärm v1.2 – 15 december 2026
Rutan "Ingen match laddad" är borttagen från den här publika skärmen. Jumbotron, TV, NDI-skärmarna och Omklädningsrum visar ingen ruta, logga eller text när ingen match är laddad, inte heller via /screens/.

### NDI Scorebug v1.2 – 15 december 2026
Rutan "Ingen match laddad" är borttagen från den här publika skärmen. Jumbotron, TV, NDI-skärmarna och Omklädningsrum visar ingen ruta, logga eller text när ingen match är laddad, inte heller via /screens/.

### NDI Mål v1.2 – 15 december 2026
Rutan "Ingen match laddad" är borttagen från den här publika skärmen. Jumbotron, TV, NDI-skärmarna och Omklädningsrum visar ingen ruta, logga eller text när ingen match är laddad, inte heller via /screens/.

### NDI Utvisning v1.2 – 15 december 2026
Rutan "Ingen match laddad" är borttagen från den här publika skärmen. Jumbotron, TV, NDI-skärmarna och Omklädningsrum visar ingen ruta, logga eller text när ingen match är laddad, inte heller via /screens/.

### Omklädningsrum v1.2 – 15 december 2026
Rutan "Ingen match laddad" är borttagen från den här publika skärmen. Jumbotron, TV, NDI-skärmarna och Omklädningsrum visar ingen ruta, logga eller text när ingen match är laddad, inte heller via /screens/.


### Speaker v1.8 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Kommentator v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### På isen v1.3 – 15 december 2026
Tröghet vid markering: när en spelare eller en hel line markeras på eller av isen syns det direkt, men bytet skrivs i istidsloggen först när markeringen stått oförändrad i 3 sekunder. Feltryck som ångras eller rättas inom tiden kommer aldrig med i istiden, och bytet får tiden för trycket, så istiden blir exakt. Fungerar även när klockan står, över periodslut och efter omladdning.

### På isen v1.2 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Skott och tekning v1.2 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Zon och innehav v1.2 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### OVR Rapport v1.4 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Resolume v1.6 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Båsskärm v1.2 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Jumbotron v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### TV-skärm v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### NDI Scorebug v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### NDI Mål v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### NDI Utvisning v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Domarskärm v1.2 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Omklädningsrum v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.

### Serverskärm v1.1 – 15 december 2026
Ny ruta "Ingen match laddad": en halvgenomskinlig ruta med Piteå HC:s klubblogga ligger över modulen eller skärmen så länge Klocka inte har laddat någon match, i samma stil som rutan vid periodpaus. Den försvinner direkt när en match laddas i Klocka (även demomatchen) och kommer tillbaka om matchen nollställs. Rutan fångar inga klick. Klocka, Admin och startsidan täcks inte.


### Klocka v1.8.19 – 15 december 2026
Powerbreak är grå och går inte att starta medan matchklockan går i P1–P3 eller förlängning. Timeout är grå och spärrad medan klockan går, under periodpausen (PAUS) och under en pågående powerbreak, i linje med IIHF 87.1 (en timeout per avbrott). Spärren gäller också om något annat än knappen försöker starta dem. Buggfix: Avbryt stängde inte en powerbreak förrän efter många tryck. Orsaken var att Klocka skrev om innehållet i Avbryt-knappen (och i Timeout-knapparna och START/STOPP) flera gånger per sekund; i Safari/WebKit tappas ett tryck när det som trycktes på byts ut mellan nedtryck och uppsläpp. Nu skrivs knapparna bara om när texten ändras, så Avbryt (och Esc) stänger powerbreaken vid första trycket. Powerbreak-remsan på Båsskärm, Domarskärm och jumbotron försvinner när powerbreaken avbryts. Gäller hub-demon och matchklocka.

### Klocka v1.8.18 – 14 december 2026
Utvisa-knappen (båda lagen) är grå och går inte att trycka på medan matchklockan går i P1–P3 eller förlängning, och Enter/genvägen i tidsrutan stoppas också. Den blir aktiv igen så fort klockan stannar: vid avblåsning, timeout, powerbreak, paus och nedräkning före matchstart. Gäller hub-demon och matchklocka.

### Klocka v1.8.17 – 14 december 2026
Klocka: Esc fungerar som Avbryt. Esc stänger den översta öppna dialogen eller panelen (Nollställ match, Recall, timeout redan använd, Redigera tid, väljare för spelare och utvisningstid, Tvinga period). I ett textfält ångrar Esc det skrivna och lämnar fältet utan att påverka klockan. Annars gör Esc samma sak som AVBRYT-knappen: avbryter periodpaus, timeout, powerbreak eller nedräkningen före match. Esc finns nu i listan under Inställningar → Kortkommandon.

### Klocka v1.8.16 – 13 december 2026
Kontrollvyn: alla utvisningskort i listan "Utvisningar (n)" har nu samma fasta bredd, från vänsterkanten av etiketten Utvisning till högerkanten av Utvisa-knappen i samma lagkolumn. Gäller båda lagen. Långa spelarnamn kortas med … medan nummer, minuter, tid, mm:ss-fältet och ✕-knappen syns helt. Ingen sidledsscroll vid 800, 1024, 1120, 1200 eller 1280 px. Dessutom finns nu ett rejält tomrum (100 px) mellan lagdelarna med Utvisningar-listorna och den röda skiljelinjen ovanför Match (swehockey).

### Klocka v1.8.15 – 13 december 2026
Kontrollvyn: listan "Utvisningar (n)" med utvisningskorten under varje lag är vänsterställd mot etikettkolumnen, så att den börjar direkt under ordet Utvisning i stället för under Nr-fältet. Gäller båda lagen. Korten i vänster lag blir något bredare eftersom de fortfarande slutar vid samma högerkant; korten i höger lag behåller sin bredd och flyttas åt vänster, så de sticker ut mindre åt höger. Vid 1024–1269 px försvinner den sidledsscroll som utvisningskorten i höger lag tidigare kunde ge.

### Klocka v1.8.14 – 13 december 2026
Rutan Spelarbilder är borttagen ur Klockans kontrollvy. Spelarbilderna laddas nu upp centralt på hubbens adminsida (Admin), en gång per säsong.

### Klocka v1.8.13 – 13 december 2026
Ny ruta Spelarbilder i kontrollvyn, under Match (swehockey): ladda upp hemmalagets spelarbilder som flera bildfiler döpta efter tröjnummer (till exempel 17.jpg, 17.png) eller en zip med sådana. Bilderna skalas till 300 px, sparas i webbläsaren och speglas till övriga enheter av LAN-synken (nyckeln speakerapp_lineup_fotos_v1), och visas i Speakers flik Spelare. Rutan visar vilka spelare i hemmalagets laglista som saknar bild och har knappar för att ta bort en bild eller alla.

### Klocka v1.8.12 – 10 december 2026
Kontrollvyn: Paketet som centreras är nu vänsterlagets vänsterkant (rubrik/etiketter) till och med högerlagets fält för utvisningsminuter. Utvisa och Ångra räknas inte längre in, så layouten står still när Ångra visas eller försvinner. Lagdelarna ligger i två kolumner (vänster upp till 540 px, höger 344 px, 12 px emellan) som är centrerade i plattan, så paketets mitt ligger på mittpunkten mellan START:s vänsterkant och AVBRYT:s högerkant på alla bredder där lagdelarna ligger sida vid sida. Mellanrummet mellan vänster lags Utvisa och höger lags rubrik är cirka 126 px på breda skärmar (tidigare cirka 256 px); 1024–1099 px är vänster kolumn smalare (470 px) så att höger Utvisa får plats, och mellanrummet blir där cirka 56 px. Höger lags Utvisa och Ångra får sticka ut till höger om tidsfältet från 1024 px; under 1024 px faller de ner under fälten som tidigare vid smala bredder. Höger Ångra ligger under Utvisa 1024–1269 px och till höger om Utvisa från 1270 px. Skriptet och --ts-förskjutningen från v1.8.10/v1.8.11 är borttagna; placeringen görs bara med CSS. Rättningen av versionsbrickan från v1.8.11 är kvar. Staplat läge (upp till 800 px) oförändrat.

### Klocka v1.8.11 – 10 december 2026
Kontrollvyn, felrättning: (1) Versionsbrickan (modver.js) kunde låsa sidan helt i Chrome när synklampan monterades efter hörnbrickan: varje omskrivning av brickan väckte bevakningen igen i en oändlig loop. Det gav en låst sida (på demon på GitHub Pages vid varje laddning) där skriptet som placerar höger lagdel aldrig körde om, så lagdelarna kunde stå snett mot START/AVBRYT. Brickan skriver nu bara när texten ändrats och flyttar sig in i synklampan när den finns (gäller alla moduler som använder modver.js). (2) Skriptet som flyttar höger lagdel räknar nu på sitt eget senast satta värde i stället för att läsa tillbaka det ur CSS, har ett säkerhetsstopp mot orimliga värden och räknar även om vid load, pageshow och när fliken blir synlig igen. (3) CSS-startvärde för förskjutningen, så att höger lagdel står rätt redan innan första mätningen. Mått oförändrade: lika stort utstick vänster och höger (±0 px mätt på blockens synliga kanter) på 820–1920 px, ingen sidledsscroll, Ångra som tidigare.

### Klocka v1.8.10 – 10 december 2026
Kontrollvyn: På alla bredder där lagdelarna ligger sida vid sida (från 801 px, t.ex. dator i fönster och iPad liggande) flyttas nu höger lagdels hela block åt höger, så att avståndet från vänster lagdels vänstra synliga kant (Mål/Skott/Utvisning-etiketterna) till START är lika stort som avståndet från AVBRYT till höger lagdels högra synliga kant (t.ex. Utvisa-knappen), mätt på knappar, fält, etiketter och utvisningslisten och inte på rubriken. Höger lagdels rubrik (lagnamnet) är vänsterställd igen och står ovanför sina kontroller, precis som i vänster lagdel, och följer med blocket; även från 1150 px står rubriken och Laglista nu vänsterställda i blocket i stället för vid högerkanten. Den inbördes ordningen och vänsterställningen inne i blocken är oförändrad. Utvisningslisten krymper till sitt innehåll så att den inte gör ena sidan bredare. Vid 820 px behålls den tidigare brytningen där Utvisa hamnar under Nr- och tidsfältet, och höger block flyttas ändå så att avstånden blir lika; ingen sidledsscroll. Ångra ligger som tidigare till höger om Utvisa där det får plats, annars under. iPad stående oförändrat.

### Klocka v1.8.9 – 10 december 2026
Kontrollvyn: På alla bredder där lagdelarna ligger sida vid sida (från 801 px, t.ex. dator i fönster och iPad liggande) är höger lagdels rubrik (lagnamnet) nu högerställd mot lagdelens högerkant, på samma sätt som från 1150 px sedan v1.8.8. Därmed ligger lagdelsraden som ett paket, från vänster lagdels vänstra synliga kant till höger lagdels högra synliga kant, centrerad under mittlinjen mellan START och AVBRYT, även utan utvisningar. Knappar och fält i lagdelarna flyttas inte, och Ångra ligger som tidigare till höger om Utvisa där det får plats, annars under. iPad stående oförändrat.

### Klocka v1.8.8 – 10 december 2026
Kontrollvyn: På breda skärmar (från 1150 px, t.ex. dator och iPad liggande) är höger lagdels innehåll nu högerställt, så att lagdelsradens synliga innehåll sticker ut lika mycket till vänster om START som till höger om AVBRYT. Innehållet i höger lagdel (rubrik, Mål, Skott, Utvisning och utvisningslistan) behåller sin inbördes ordning. Utvisningsraden i höger lagdel är minst 420 px bred, så Ångra ligger kvar till höger om Utvisa. Under 1150 px (t.ex. iPad stående) är utseendet oförändrat.

### Klocka v1.8.7 – 10 december 2026
Kontrollvyn: Lagens kontrolldelar under klockan är centrerade på breda skärmar. Varje lagdel är högst 560 px bred, så de två lagdelarna ligger symmetriskt runt mitten med totalt högst cirka 1130 px i stället för att sträcka sig över hela plattan. Den gemensamma bakgrundsplattan är kvar i full bredd. På iPad (liggande och stående) och smalare skärmar är utseendet oförändrat, liksom Ångra-knappens placering. Sidledsscrollen på 820 och 768 px är åtgärdad: matchnummerfältet i rutan Match (swehockey) krymper nu i stället för att tvinga sidan bredare.

### Klocka v1.8.6 – 10 december 2026
Kontrollvyn: Inställningen för lagnamn (namnfältet, ↺-knappen och förkortningsfältet Kort (TV)) för båda lagen är flyttad från lagens kontrolldelar till rutan Match (swehockey), där laglogotyperna laddas upp. Varje lag har nu sin namnrad direkt ovanför sin logotyprad: Lagnamn hemma, Hemmalogga, Lagnamn borta, Bortalogga. Fälten fungerar som förut: de sparas, uppdateras när namnet ändras utifrån (t.ex. från swehockey eller hubben) och skriver inte över det man håller på att skriva. Lagnamnen är borttagna från sidhuvudet; logotyperna är kvar där, och lagrubrikerna på lagens kontrolldelar visar fortfarande lagnamnen. Sidhuvudet är nu en rad även på iPad stående. Den röda linjen längst ner i sidhuvudet är tillbaka som före v1.8.5; de röda linjerna ovanför klockan och lagens kontrolldelar är fortfarande borta och den gemensamma bakgrundsplattan är kvar.

### Klocka v1.8.5 – 10 december 2026
Kontrollvyn: Lagnamnen är flyttade upp i sidhuvudet till logotypen, i ordningen hemmalagets namn, hemmalogotyp, bortalagets namn, bortalogotyp. Den gamla raden ”hemmalag – bortalag” under MATCHKLOCKA är borttagen. Bortalogotypen visas bara om en är uppladdad; hemmalogotypen är Piteå-logotypen om ingen egen är uppladdad. På smalare skärmar (upp till 900 px, t.ex. iPad stående) ligger lagnamn och logotyper på en egen rad överst i sidhuvudet. Rubrikerna Hemma/Borta på lagens kontrolldelar visar nu lagnamnet från laginställningarna (Hemma/Borta om namn saknas), uppdateras direkt när namnet ändras och kortas med … om namnet är långt. Den röda kanten på +/− för mål är borttagen. Rubrikerna för de olika delarna (Lagnamn, Mål, Skott, Utvisning m.fl.) och Matchstart är vita i stället för röda, och Matchstart (hh:mm) heter nu Matchstart (klockslag). Den röda linjen under sidhuvudet och de röda linjerna ovanför klockdelen och lagens kontrolldelar är borttagna; klockdelen och lagens kontrolldelar ligger nu på en gemensam bakgrundsplatta.

### Klocka v1.8.4 – 9 december 2026
Ångra för borttagna utvisningar återställer nu alla utvisningar som laget fått kryssade under den pågående avblåsningen, inte bara den senaste. Exempel: tre utvisningar kryssas av misstag – ett tryck på Ångra lägger tillbaka alla tre, och sedan kryssar klockföraren bort rätt utvisning. Varje utvisning återställs med den tid den skulle haft nu, enligt samma regel som tidigare; utgångna utvisningar kommer inte tillbaka. Ordningen i listan blir densamma som före kryssen, och kedjade straff som 2+2 behåller sin ordning. Efter ett tryck töms bufferten för laget och knappen försvinner. Livslängden är oförändrad: bufferten rensas när klockan startar, vid periodslut, periodbyte och Nollställ, och en utvisning som kryssas medan klockan går sparas inte. Tooltip: ”Ångra borttagna utvisningar i den här avblåsningen”. Pulsen från v1.8.3 är kvar.

### Klocka v1.8.3 – 9 december 2026
Knappen Ångra för borttagen utvisning pulserar lugnt medan den är synlig: en gul kantlinje och ett mjukt gult sken (#FFB000, samma färg som används för meddelanden i Klocka) tonas in och ut, ca 1,4 s per cykel. Pulsen ändrar bara kantlinje och box-shadow, så knappens storlek och layouten rör sig inte. Den pulserar bara när den är synlig, dvs. när det finns något att ångra och klockan står still. Med inställningen för minskad rörelse (prefers-reduced-motion) pulserar den inte, utan visas med en fast gul kantlinje.

### Klocka v1.8.2 – 9 december 2026
Knappen Ångra för borttagen utvisning är flyttad från platsen under lagets utvisningslista till direkt efter (till höger om) Utvisa-knappen på raden Utvisning, för varje lag. På smalare bredder, där alla fyra fälten inte får plats (t.ex. iPad liggande 1024 px), hamnar Ångra direkt under Utvisa-knappen. På iPad stående, där Utvisa redan ligger på en egen rad under Nr och tid, ligger Ångra till höger om Utvisa på den raden. När Ångra inte kan användas är den dold som tidigare, och inget utrymme reserveras, så layouten ser ut som förut tills det finns något att ångra. Beteendet från v1.8.1 är oförändrat: Ångra finns bara under samma avblåsning, tills matchklockan startar igen.

### Klocka v1.8.1 – 9 december 2026
Knappen Ångra för borttagen utvisning finns nu bara under samma avblåsning: när matchklockan startar igen (START-knappen, mellanslag eller extern start) rensas ångra-bufferten för båda lagen och knappen döljs. En utvisning som tas bort medan klockan går sparas inte för Ångra. Rensning vid periodbyte och Nollställ match finns kvar. Med stoppad klocka fungerar Ångra som förut.

### Klocka v1.8 – 8 december 2026
Utvisningstid på raden Utvisning: dropdownen är ersatt av ett textfält i samma storlek och stil som Nr (108 × 44 px) med en egen mörk lista som spelarväljaren (2, 2+2, 5, 10, 2+10, 5+20; 2 överst). Listan öppnas vid fokus/tryck och filtreras när man skriver; på iPad finns en knappsats med : och +. Man kan skriva egen tid med kolon (t.ex. 3:00, 1:23, 0:47) eller hela minuter (t.ex. 4). 2:00/5:00/10:00 blir vanliga förval. Annan giltig tid blir ett eget straff med exakt den tiden, som räknas i numerären men aldrig avslutas av mål. Ogiltig tid: fältet blir rött och inget registreras. Ny knapp Ångra under lagets utvisningslista återställer den senast borttagna utvisningen (krysset) med den tid den skulle haft nu; har den gått ut återställs den inte. Ångra finns till nästa period eller Nollställ match.

### Klocka v1.7.2 – 8 december 2026
Dropdownen för utvisningstid på raden Utvisning ser nu likadan ut som fältet Nr bredvid: samma kant, rundade hörn, bakgrund, textfärg och text. Systemets egen select-stil är borttagen och ersatt med en diskret pil till höger. Storleken är fortfarande 108 × 44 px.

### Klocka v1.7.1 – 8 december 2026
På raden Utvisning är fältet Nr och dropdownen för utvisningstid lika stora (108 px breda och 44 px höga) så att de ser ut som ett par. Bredden rymmer ett tvåsiffrigt nummer och 5+20 med pil.

### Klocka v1.7 – 7 december 2026
På raden Utvisning i kontrollpanelen är de sex knapparna för utvisningstid (2, 2+2, 5, 10, 2+10, 5+20) ersatta av en dropdown med samma tider i samma ordning, där 2 står överst och är förvald, och en knapp Utvisa bredvid. När utvisningen är registrerad återgår dropdownen till 2. Nummerfältet och spelarväljaren fungerar som tidigare.

### Klocka v1.6 – 2 december 2026
Inmatningsfälten i kontrollpanelen (lagnamn, utvisningsnummer, matchstart och övriga text-/nummer-/tidsfält) har samma neutrala ram som i Skott och tekning (1px #444, mörk bakgrund), med en diskret fokusram i stället för röd kant. Timeout-knapparna hemma och borta har röd kant som Mål +/− och Powerbreak; förbrukad och låst före matchstart syns fortfarande tydligt. Återställ-knapparna för timeout och powerbreak är grå och inaktiva när det inte finns något att återställa, och blir aktiva när motsvarande är förbrukad.

### Klocka v1.5 – 2 december 2026
Knapparna i kontrollpanelen har inte längre röd kant, utan samma neutrala ram (1px #444) som i de nyare modulerna. Undantag är Mål + och Mål − samt Powerbreak, som behåller den röda kanten. Räkna upp och Räkna ner är en kompakt segmenterad kontroll i samma stil som periodvalet i Skott och tekning (ett val i taget, gul kant på det aktiva). Sidans bakgrund är en aning ljusare mörkgrå (#000 → #0d0d0d).

### Klocka v1.4 – 2 december 2026
Bekräftelsen när ett lag redan tagit timeout visar lagets namn (till exempel ”Piteå HC har redan tagit timeout. Starta ändå?”), med Hemmalaget/Bortalaget som reserv om namnet saknas. Powerbreak-rutan säger ”Powerbreak är redan använd den här perioden. Starta ändå?”. Timeout- och Powerbreak-knapparna är grå och otryckbara tills matchen startat (första start av P1).

### Klocka v1.3 – 2 december 2026
Timeout-knappen per lag gråas när laget tagit sin timeout (en per lag och match, även i förlängning). Powerbreak-knappen gråas efter användning och blir aktiv igen i nästa period. En grå knapp är inte död: ett tryck öppnar en bekräftelse (Ja/Avbryt) om man vill ta timeout eller köra powerbreak ändå. Under Inställningar finns knappar för att återställa timeout hemma/borta och powerbreak. Statusen sparas i klockans state, synkas och överlever omladdning, och nollställs vid ny match.

### Klocka v1.2 – 2 december 2026
Kommunikationstest visar hubbens systemtid (datum och klockslag i svensk tid) längst ner i rutan, bara visning. Kryssrutan ”Ingen signal vid slut” för Timeout ligger på samma rad som längden, till höger om sekundfältet.

### Klocka v1.1 – 2 december 2026
Timeout-längden går att ställa in (standard 30 s) i en egen utfällbar meny under Powerbreak, med möjlighet att tysta signalen när timeouten är slut. Kortkommandon ligger i samma inställningssektion som de andra utfällbara menyerna.

### Klocka v1.0 – 2 december 2026
Matchklocka med startruta där man söker dagens matcher på lagnamn, eller anger matchnummer. Synklampa, recall, utvisningar och serieförval.

### Speaker v1.7 – 13 december 2026
Utvisning: Charging är tillagd i listan över utvisningstyper. Huvudtackling visas nu som Checking to the head i stället för Head-butting, och sparade utvisningar med Head-butting visas också som Checking to the head. Övriga engelska IIHF-termer, till exempel Kneeing och Too many players on the ice, är oförändrade.

### Speaker v1.6 – 13 december 2026
Utvisning: utvisningstyperna i listan är nu de engelska IIHF-termerna (till exempel Holding, Hooking, Tripping, Slashing, Cross-checking, Interference) i stället för de svenska. Ny term: Holding the stick. Utvisningstypen visas på engelska i Protokoll, CSV och de ifyllda fälten. Äldre protokoll och demomatchen som sparats med svenska namn visas automatiskt med motsvarande engelska term.

### Speaker v1.5 – 13 december 2026
Hubbens Speaker hämtar nu laglistan från Klockan (Match swehockey) i stället för att göra en egen hämtning från Swehockey med matchnummer. När Klockan hämtar en ny match eller en ny laglista bygger Speaker om sig själv (inte medan du skriver i ett fält). Har Klockan ingen match eller ingen laglista än visar Speaker ett tydligt meddelande och behåller det den visade. Hemmalagets spelarbild visas bredvid statistiken i fliken Spelare (bilderna laddas upp i Klocka, ruta Spelarbilder), och fliken Spelare visas även utan seriestatistik om det finns bilder. Rättat: målvakter visade 'undefined' i fliken Spelare – nu visas räddningsprocent, mål per match, matcher och nollor.

### Speaker v1.4 – 13 december 2026
Mål och Utvisning: Enter i ett fält flyttar nu till nästa fält, precis som Tab. Tidigare tog spelarväljaren emot Enter i nummerfälten och lämnade fokus tomt, så man fick klicka eller trycka Tab för att komma vidare. Enter i sista fältet (tiden för bortalaget) sparar till protokollet, som Enter i tidsfälten gjorde tidigare. I hemmalagets tidsfält i Mål går Enter nu vidare till bortalagets målskytt i stället för att spara direkt. Ctrl+Enter sparar som förut.

### Speaker v1.3 – 13 december 2026
Fliken Manus: ett färdigt manus kan nu laddas upp med knappen LADDA UPP MANUS. Filer i formatet .docx, .txt och .md stöds. I .docx blir stycken med formatet Rubrik eller Titel rubrik på ett nytt block, och övriga stycken blir text. I .txt och .md blir rader som börjar med "# " rubrik, och tomma rader skiljer styckena åt. Filen läses direkt i webbläsaren och skickas ingenstans. Blocken hamnar i den kategori som är vald. Om manuset redan har innehåll frågar Speaker om de nya blocken ska läggas till sist, om de ska ersätta manuset eller om uppladdningen ska avbrytas. Under Mall finns en exempelmall att ladda ner, både som manusmall.txt och manusmall.docx.

### Speaker v1.2 – 13 december 2026
Fliken Manus: när manuset är helt tomt visas nu formuläret NYTT BLOCK direkt under kategoriflikarna, så att man ser var man skriver utan att behöva scrolla. Tidigare låg det ett stort tomrum på cirka 470 px ovanför formuläret. När det finns block i manuset ser fliken ut som tidigare, med formuläret längst ner under blocken.

### Speaker v1.1 – 13 december 2026
Fliken Utvisning och fliken Protokoll: händelserna visas nu under rubriker per period (Period 1, Period 2, Period 3, Övertid). Senaste perioden står överst och Period 1 längst ner, och inom varje period står händelserna i tidsordning med tidigast tid överst. Rubrik visas bara för perioder som har händelser. Placeringen styrs av period och tid, inte av när något registrerades, så en utvisning eller ett mål som tas bort och läggs in igen hamnar under rätt period på rätt plats i tiden. I Utvisning står bara tiden före spelaren, eftersom perioden står i rubriken.

### Speaker v1.0 – 2 december 2026
Hubbens Speaker: laguppställning, mål, utvisningar och protokoll, synkad med Klockan.

### Speaker fristående v1.9 – 13 december 2026
Utvisning: Charging är tillagd i listan över utvisningstyper. Huvudtackling visas nu som Checking to the head i stället för Head-butting, och sparade utvisningar med Head-butting visas också som Checking to the head. Övriga engelska IIHF-termer, till exempel Kneeing och Too many players on the ice, är oförändrade. Fungerar fristående som tidigare.

### Speaker fristående v1.8 – 13 december 2026
Utvisning: utvisningstyperna i listan är nu de engelska IIHF-termerna (till exempel Holding, Hooking, Tripping, Slashing, Cross-checking, Interference) i stället för de svenska. Ny term: Holding the stick. Utvisningstypen visas på engelska i Protokoll, CSV och de ifyllda fälten. Äldre protokoll och demomatchen som sparats med svenska namn visas automatiskt med motsvarande engelska term. Fungerar fristående som tidigare.

### Speaker fristående v1.7 – 13 december 2026
Spelarbilderna är borttagna ur Speaker fristående: uppladdningen längst ned i fliken Spelare, lagvalet, bildvisningen och den egna lagringen (speakerfri_fotos_v1) finns inte längre. Fliken Spelare visas åter bara när det finns seriestatistik, som före v1.6. Rättningen att målvakter visar räddningsprocent, mål per match, matcher och nollor i stället för 'undefined' är kvar. Hubbens spelarbilder (Klocka och hubbens Speaker) är oförändrade.

### Speaker fristående v1.6 – 13 december 2026
Fliken Spelare visas alltid och har längst ned en egen uppladdning av spelarbilder (Spelarbilder – ladda upp): flera bildfiler döpta efter tröjnummer (till exempel 17.jpg, 17.png) eller en zip. Bilderna skalas till 300 px, sparas bara i den här webbläsaren (ingen koppling till hubben), matchas mot den inlästa laglistan för laget du väljer och visas bredvid statistiken. Det går att se vilka spelare som saknar bild och att ta bort en bild eller alla. Rättat: målvakter visade 'undefined' i fliken Spelare – nu visas räddningsprocent, mål per match, matcher och nollor.

### Speaker fristående v1.5 – 13 december 2026
Mål och Utvisning: Enter i ett fält flyttar nu till nästa fält, precis som Tab. Tidigare tog spelarväljaren emot Enter i nummerfälten och lämnade fokus tomt, så man fick klicka eller trycka Tab för att komma vidare. Enter i sista fältet (tiden för bortalaget) sparar till protokollet, som Enter i tidsfälten gjorde tidigare. I hemmalagets tidsfält i Mål går Enter nu vidare till bortalagets målskytt i stället för att spara direkt. Ctrl+Enter sparar som förut.

### Speaker fristående v1.4 – 13 december 2026
Fliken Manus: ett färdigt manus kan nu laddas upp med knappen LADDA UPP MANUS. Filer i formatet .docx, .txt och .md stöds. I .docx blir stycken med formatet Rubrik eller Titel rubrik på ett nytt block, och övriga stycken blir text. I .txt och .md blir rader som börjar med "# " rubrik, och tomma rader skiljer styckena åt. Filen läses direkt i webbläsaren och skickas ingenstans. Blocken hamnar i den kategori som är vald. Om manuset redan har innehåll frågar Speaker om de nya blocken ska läggas till sist, om de ska ersätta manuset eller om uppladdningen ska avbrytas. Under Mall finns en exempelmall att ladda ner, både som manusmall.txt och manusmall.docx.

### Speaker fristående v1.3 – 13 december 2026
Fliken Manus: när manuset är helt tomt visas nu formuläret NYTT BLOCK direkt under kategoriflikarna, så att man ser var man skriver utan att behöva scrolla. Tidigare låg det ett stort tomrum på cirka 470 px ovanför formuläret. När det finns block i manuset ser fliken ut som tidigare, med formuläret längst ner under blocken.

### Speaker fristående v1.2 – 13 december 2026
Flikarna Utvisning och Protokoll: händelserna visas nu under rubriker per period (Period 1, Period 2, Period 3, Övertid). Senaste perioden står överst och Period 1 längst ner, och inom varje period står händelserna i tidsordning med tidigast tid överst. Rubrik visas bara för perioder som har händelser. Placeringen styrs av period och tid, inte av när något registrerades, så en utvisning eller ett mål som tas bort och läggs in igen hamnar under rätt period på rätt plats i tiden. I Utvisning står bara tiden före spelaren, eftersom perioden står i rubriken.

### Speaker fristående v1.1 – 2 december 2026
Sök match: fälten Lag och Datum och knapparna Sök och Stäng överlappar inte längre på iPad. Datumfältet håller sig i sin kolumn, etiketterna ligger i linje, och på smal skärm hamnar knapparna på egen rad.

### Speaker fristående v1.0 – 2 december 2026
Fristående Speaker utan koppling till Klockan. Sök match, ladda från Swehockey, periodval och protokoll.

### Kommentator v1.0 – 2 december 2026
Kommentatorsvy med matchhändelser för sändning eller bås.

### På isen v1.1 – 14 december 2026
Periodslut-låset (rutan "Slut period N") upphör nu direkt när periodpausen är slut, både när pausen räknat ned till 0 och när den avbryts med Avbryt i Klockan. Tidigare låg låset kvar tills nästa period startades (första tekningen). Gäller hub-demon.

### På isen v1.0 – 2 december 2026
På isen: vilka spelare som är ute, per lag, synkad med Klockan.

### Skott och tekning v1.1 – 14 december 2026
Periodslut-låset (rutan "Slut period N") upphör nu direkt när periodpausen är slut, både när pausen räknat ned till 0 och när den avbryts med Avbryt i Klockan. Tidigare låg låset kvar tills nästa period startades (första tekningen). Gäller hub-demon.

### Skott och tekning v1.0 – 2 december 2026
Registrering av skott och tekningar med spelare och tekningspunkt.

### Zon och innehav v1.1 – 14 december 2026
Periodslut-låset (rutan "Slut period N") upphör nu direkt när periodpausen är slut, både när pausen räknat ned till 0 och när den avbryts med Avbryt i Klockan. Tidigare låg låset kvar tills nästa period startades (första tekningen). Gäller hub-demon.

### Zon och innehav v1.0 – 2 december 2026
Zonmarkering på rinken och puckinnehav.

### OVR Rapport v1.3 – 14 december 2026
Visa som tabell under rinken (tekningar per punkt) går nu att fälla ut. Tidigare fälldes tabellen ihop igen direkt av sidans omritning efter klicket (och var 2:a sekund). Utfällda tabeller behålls nu över omritningen. Gäller hub-demon.

### OVR Rapport v1.2 – 14 december 2026
Periodslut-låset (rutan "Slut period N") upphör nu direkt när periodpausen är slut, både när pausen räknat ned till 0 och när den avbryts med Avbryt i Klockan. Tidigare låg låset kvar tills nästa period startades (första tekningen). Gäller hub-demon.

### OVR Rapport v1.1 – 2 december 2026
OVR Rapport får bara vara öppen på en enhet åt gången, samma spärr som Klocka, Speaker, Skott och tekning och På isen. En andra enhet får en spärrruta med vilken enhet som redan har sidan. Platsen frigörs vid nedkoppling, efter cirka 10 sekunder utan kontakt, eller med Släpp på adminsidan.

### OVR Rapport v1.0 – 2 december 2026
Matchrapport, spelarstatistik och PDF-export.

### Resolume v1.5 – 5 december 2026
Smal ljudmätare för L+R vid högerkanten på alla sidor i modulen (staplar med topphållning, dB-skala som diskreta streck, dämpade gröna/gula/röda zoner, nedtonad med texten ingen signal när källan saknas). Nivåerna kommer från X-Air-mixerns mätare (OSC /meters, standard bank 5 index 6/7 = Main LR) och skickas från hubben ca 20 gånger per sekund; källa X-Air, Resolume (egna OSC-adresser) eller Av väljs på Admin. Nivåvakt per kanal (av som standard): ligger kanalen över taket längre än hålltiden sänker hubben fadern ett steg i taget ned till ett golv, aldrig upp; Ljud-sidan visar sänkningen som en bricka med nollställning. Ny knapp Återställ standard på Ljud-sidan (med bekräftelse) sätter alla fyra reglagen till sparade standardnivåer, stänger av mute och nollställer nivåvakten; standardnivåerna ställs in på Admin.

### Resolume v1.4 – 4 december 2026
Miniatyrerna är inte längre svarta. Resolume (Arena 7.29) visar en svart standardbild tills klippets miniatyr har räknats fram, så hubben ber nu Resolume uppdatera miniatyren först (POST …/thumbnail/update) när den är standard, och hämtar den sedan. Miniatyrerna cachas per klipp och uppdateringstid. Hämta från Resolume på Admin startar dessutom uppdatering av alla standardminiatyrer i bakgrunden, ett klipp i taget.

### Resolume v1.3 – 4 december 2026
Knapparna kan peka på riktiga klipp i Resolume: på Admin hämtar knappen Hämta från Resolume kompositionen via Resolumes webbserver (REST, port 8080) och varje knapp (Ladda match, Starta match, Pausa match, Gå till paus, Gå till nästa period, Match 1–5 och träningsknapparna) får en listruta med klippen (namn, lager och kolumn). Valet sparas med klippets id och triggas via REST, så det följer klippet även om det flyttas; layer och kolumn kan fortfarande skrivas in som reserv (OSC). Knapparna visar klippets miniatyr, hämtad via hubben. Svarar inte Resolume döljs bilderna och knapparna ser ut som förut. Uppspelningsvärdena är rättade till 1 = spela och 2 = paus (verifierat). Layout, grön och orange klocka och Tillbaka är oförändrade.

### Resolume v1.2 – 4 december 2026
Den röda headern med Piteå Hockey-loggan är borttagen. På Matchklocka och Specialmatch (Match 1–5) är kontrollknapparna Ladda match, Starta match, Pausa match, Gå till paus och Gå till nästa period, med positionsreglage. Klockan är grön (#00FF80) när tiden går och orange (#FF9900) vid paus. Varje knapp har ett eget OSC-mål på adminsidan (platshållare). Varje undersida har en tillbakaknapp (‹ Tillbaka) som går ett steg upp.

### Resolume v1.1 – 4 december 2026
Utseendet blandar hubbens färger och ramar med layouten från den första LED-menyn: knapparna är mer kompakta och centrerade i en panel, med rundade hörn och en svag relief. Aktiv knapp får en grön accentkant (#00FF80) i stället för att fyllas helt grön.

### Resolume v1.0 – 3 december 2026
Första versionen av styrning av Resolume via OSC, som en del av hubben (matchklocka/resolume.html, kort på startsidan). Startsidan har Match (fäller ut Matchklocka och Specialmatch) och Träning, och en ljudikon nere i hörnet på alla sidor som leder till Ljud. Matchklocka har knapparna Matchklocka, Sponsorfilm, Pausloop och Mål; Träning har Träning/Friåkning, Skridskodisco, Nattläge och Content 1–3 (klippnamn läses från Resolume). Aktiv knapp är grön. Specialmatch har Match 1–5, var och en med egen sida: Matchredo (laddar matchfilmen pausad vid start), Starta match, Stoppa match och ett reglage för position med klockvisning. Ljud har fyra reglage med varsin mute mot Behringer X-Air, med namn som kan ändras. Hubben skickar OSC, och anslutningsstatus till Resolume visas. Knappmål, Resolume-adress och portar ställs in under Admin.

### Båsskärm v1.1 – 14 december 2026
Powerbreak visas nu på båsskärmarna (hemma och borta): en tydlig amber remsa "POWERBREAK" med nedräkningen överst, och hela ytan när laget inte har några utvisningar. Remsan försvinner när powerbreaken tar slut eller avbryts i Klockan. Tidigare visade båsskärmen ingenting om powerbreak. Gäller hub-demon och matchklocka.

### Båsskärm v1.0 – 2 december 2026
Visningsskärm för utvisningsbåset, hemma eller borta.

### Jumbotron v1.0 – 2 december 2026
Visningsskärm för tid, ställning och utvisningar.

### TV-skärm v1.0 – 2 december 2026
TV-skärm för sändningsutgång.

### NDI Scorebug v1.0 – 2 december 2026
NDI-scorebug för sändning.

### NDI Mål v1.0 – 2 december 2026
NDI-målskärm för sändning.

### NDI Utvisning v1.0 – 2 december 2026
NDI-utvisningsskärm för sändning.

### Domarskärm v1.1 – 14 december 2026
Domarskärmen har tydligt mellanrum mellan korten, ordningen är nu Utvisningar överst, raden "(Kvittas: …)" direkt under utvisningarna och Mål längst ned, och rubriken AKTUELL AVBLÅSNING är ca 30 % mindre. Gäller hub-demon och matchklocka.

### Domarskärm v1.0 – 2 december 2026
Domarskärm med matchklocka och ställning.

### Omklädningsrum v1.0 – 2 december 2026
Omklädningsrumsskärm.

### Admin v1.2 – 13 december 2026
Nytt kort Spelarbilder på adminsidan, efter kortet Klocka: ladda upp hemmalagets spelarbilder som flera bildfiler döpta efter tröjnummer (till exempel 17.jpg, 17.png) eller en zip. Bilderna skalas till 300 px och sparas under samma nyckel som tidigare (speakerapp_lineup_fotos_v1), så LAN-synken sprider dem till övriga enheter. Kortet visar vilka spelare i hemmalagets laglista som saknar bild, om laglistan finns, och har knappar för att ta bort en bild eller alla. Uppladdningen görs en gång per säsong. Speaker visar bilden i fliken Spelare när det finns en bild för spelarens nummer, annars ingen bild.

### Admin v1.1 – 3 december 2026
Nytt kort Resolume (OSC): adress, OSC-port, webbport, ljudmixer, värden för paus och spela, test av anslutning samt tabell med knappnamn och mål (kolumn, layer, klipp, längd) för modulen Resolume.

### Admin v1.0 – 2 december 2026
Adminsida med anslutna enheter, versionsrapport och versionshistorik.

### Serverskärm v1.0 – 2 december 2026
Serverskärm med utgångar, tester och hubbens utgåvenummer.

### Startsida v1.1 – 3 december 2026
Nytt kort Resolume med genväg till LED-skärmens styrning.

### Startsida v1.0 – 2 december 2026
Hubbens startsida med genvägar till modulerna.

### Publik v1.0 – 2 december 2026
Publikvy av matchen.
