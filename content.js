/* PhysicsHaven — içerik: karakterler, 15 ünite, hikâye, kovalamaca soruları, dedektif vakaları (TR / EN / DE) */
(function () {
  'use strict';
  const IV = window.IV;

  IV.CHARS = {
    zeph: { emoji: '🤖', color: '#0E9384', name: ['ZEPH', 'ZEPH', 'ZEPH'] },
    entropi: { emoji: '🦹', color: '#6A4BD6', name: ['Dr. Entropi', 'Dr. Entropy', 'Dr. Entropie'] },
    komiser: { emoji: '🕵️', color: '#24364A', name: ['Komiser Momentum', 'Inspector Momentum', 'Kommissarin Momentum'] },
    kalori: { emoji: '👩‍🍳', color: '#E8760A', name: ['Aşçı Kalori', 'Chef Calorie', 'Köchin Kalorie'] },
    derin: { emoji: '🧑‍✈️', color: '#2F7BD6', name: ['Kaptan Derin', 'Captain Deep', 'Kapitänin Tiefe'] },
    volt: { emoji: '👷', color: '#C79A00', name: ['Mühendis Volt', 'Engineer Volt', 'Ingenieurin Volt'] },
    isik: { emoji: '👩‍🔬', color: '#D2468A', name: ['Prof. Işık', 'Prof. Lumen', 'Prof. Licht'] },
    dalga: { emoji: '👨‍🔬', color: '#0E7490', name: ['Dr. Dalga', 'Dr. Wave', 'Dr. Welle'] },
    hiz: { emoji: '🏎️', color: '#D93F45', name: ['Pilot Hız', 'Racer Swift', 'Pilotin Tempo'] },
    watt: { emoji: '🧑‍🔧', color: '#21985A', name: ['Usta Watt', 'Master Watt', 'Meister Watt'] },
    akim: { emoji: '🧑‍🏭', color: '#7C5CBF', name: ['Usta Akım', 'Master Current', 'Meisterin Strom'] },
    mila: { emoji: '👧', color: '#E05297', name: ['Mucit Mila', 'Inventor Mila', 'Erfinderin Mila'] },
    kuark: { emoji: '🧑‍🚀', color: '#3B4BC8', name: ['Dr. Kuark', 'Dr. Quark', 'Dr. Quark'] },
    rehber: { emoji: '🧑‍🏫', color: '#8A5A2B', name: ['Müze Rehberi Ada', 'Museum Guide Ada', 'Museumsführerin Ada'] },
  };

  /* ---------- hikâye ---------- */
  IV.STORY = {
    opening: [
      { who: 'zeph', text: ['Hoş geldin! Ben ZEPH, PhysicsHaven’ın rehber robotuyum. Burası, her şeyin fizik yasalarıyla çalıştığı bir şehir.', 'Welcome! I am ZEPH, the guide robot of PhysicsHaven – a city where everything runs on the laws of physics.', 'Willkommen! Ich bin ZEPH, der Führungsroboter von PhysicsHaven – einer Stadt, in der alles nach den Gesetzen der Physik funktioniert.'] },
      { who: 'entropi', text: ['Ha-ha! Ben Dr. Entropi! Şehrin 15 Bilgi Kristali artık bende. Kristaller olmadan PhysicsHaven kaosa sürüklenecek!', 'Ha-ha! I am Dr. Entropy! The city’s 15 Knowledge Crystals are mine now. Without them, PhysicsHaven will fall into chaos!', 'Ha-ha! Ich bin Dr. Entropie! Die 15 Wissenskristalle der Stadt gehören jetzt mir. Ohne sie versinkt PhysicsHaven im Chaos!'] },
      { who: 'zeph', text: ['Kristalleri 15 mahalleye saklamış. Her mahallenin ana görevini çöz, kristali geri al. 10 kristal toplayınca Dr. Entropi’nin peşine düşebiliriz!', 'He hid the crystals in 15 districts. Solve each district’s main mission to win a crystal back. With 10 crystals we can chase Dr. Entropy himself!', 'Er hat die Kristalle in 15 Vierteln versteckt. Löse die Hauptmission jedes Viertels, um einen Kristall zurückzuholen. Mit 10 Kristallen können wir Dr. Entropie selbst jagen!'] },
      { who: 'zeph', text: ['Ok tuşları / WASD ile yürü, binalara ve insanlara yaklaşınca E ya da Boşluk ile etkileşime geç. Sarı oklu ★ işareti sıradaki ana görevi gösterir.', 'Walk with the arrow keys / WASD. Near buildings and people, press E or Space to interact. The yellow ★ marker shows the next main mission.', 'Laufe mit den Pfeiltasten / WASD. In der Nähe von Gebäuden und Personen drückst du E oder die Leertaste. Die gelbe ★-Markierung zeigt die nächste Hauptmission.'], btn: ['Haydi!', 'Let’s go!', 'Los geht’s!'] },
    ],
    finalIntro: [
      { who: 'zeph', text: ['Yeterince kristal topladık! Dr. Entropi şehirden kaçmaya çalışıyor. Bütün bildiklerini kullanma zamanı!', 'We have enough crystals! Dr. Entropy is trying to flee the city. Time to use everything you have learned!', 'Wir haben genug Kristalle! Dr. Entropie versucht, aus der Stadt zu fliehen. Zeit, alles einzusetzen, was du gelernt hast!'] },
      { who: 'entropi', text: ['Beni asla yakalayamazsın! Evrende düzensizlik hep artar!', 'You will never catch me! Disorder in the universe always increases!', 'Du wirst mich nie fangen! Die Unordnung im Universum nimmt immer zu!'] },
    ],
    ending: [
      { who: 'entropi', text: ['Peki… yakaladın beni. Fizik bilgisi kaostan güçlüymüş.', 'Fine… you caught me. Knowledge of physics is stronger than chaos.', 'Na gut… du hast mich erwischt. Physikwissen ist stärker als Chaos.'] },
      { who: 'zeph', text: ['Tebrikler! PhysicsHaven yeniden düzenli. Puan kartını öğretmenine gösterebilirsin!', 'Congratulations! PhysicsHaven is in order again. You can show your score card to your teacher!', 'Glückwunsch! PhysicsHaven ist wieder in Ordnung. Du kannst deine Punktekarte deiner Lehrkraft zeigen!'] },
    ],
  };

  /* yardımcı: soru kısaltma */
  const Q = (q, a, b, c, e) => ({ q, a: [a, b, c], e });

  /* ---------- KOVALAMACA SORU PAKETLERİ (doğru cevap her zaman a[0]) ---------- */
  IV.CHASE = {
    career: [
      Q(['Işığı inceleyen dal?', 'Branch studying light?', 'Teilgebiet über Licht?'], ['Optik', 'Optics', 'Optik'], ['Termodinamik', 'Thermodynamics', 'Thermodynamik'], ['Nükleer fizik', 'Nuclear physics', 'Kernphysik'], ['Optik; ışığın yayılmasını, yansımasını ve kırılmasını inceler.', 'Optics studies how light travels, reflects and refracts.', 'Die Optik untersucht Ausbreitung, Reflexion und Brechung des Lichts.']),
      Q(['Isı ve sıcaklığı inceleyen dal?', 'Branch studying heat and temperature?', 'Teilgebiet über Wärme und Temperatur?'], ['Termodinamik', 'Thermodynamics', 'Thermodynamik'], ['Mekanik', 'Mechanics', 'Mechanik'], ['Optik', 'Optics', 'Optik'], ['Termodinamik; ısı, sıcaklık ve enerji dönüşümlerini inceler.', 'Thermodynamics studies heat, temperature and energy conversion.', 'Die Thermodynamik untersucht Wärme, Temperatur und Energieumwandlung.']),
      Q(['Kuvvet ve hareketi inceleyen dal?', 'Branch studying force and motion?', 'Teilgebiet über Kraft und Bewegung?'], ['Mekanik', 'Mechanics', 'Mechanik'], ['Optik', 'Optics', 'Optik'], ['Atom fiziği', 'Atomic physics', 'Atomphysik'], ['Mekanik; cisimlerin hareketini ve kuvvetleri inceler.', 'Mechanics studies motion and forces.', 'Die Mechanik untersucht Bewegungen und Kräfte.']),
      Q(['Yıldız ve galaksileri inceleyen?', 'Who studies stars and galaxies?', 'Wer erforscht Sterne und Galaxien?'], ['Astrofizik', 'Astrophysics', 'Astrophysik'], ['Jeofizik', 'Geophysics', 'Geophysik'], ['Biyofizik', 'Biophysics', 'Biophysik'], ['Astrofizik; gök cisimlerinin fiziğini inceler.', 'Astrophysics studies the physics of celestial objects.', 'Die Astrophysik untersucht die Physik der Himmelskörper.']),
      Q(['Doğu Anadolu Gözlemevi hangi ilde?', 'Eastern Anatolia Observatory is in…?', 'Das Ostanatolien-Observatorium liegt in…?'], ['Erzurum', 'Erzurum', 'Erzurum'], ['İzmir', 'Izmir', 'Izmir'], ['Trabzon', 'Trabzon', 'Trabzon'], ['DAG, Erzurum’da Türkiye’nin en büyük teleskobuna ev sahipliği yapan gözlemevidir.', 'DAG in Erzurum houses Türkiye’s largest telescope.', 'Das DAG in Erzurum beherbergt das größte Teleskop der Türkei.']),
      Q(['Akkuyu Nükleer Santrali hangi ilde?', 'Akkuyu Nuclear Plant is in…?', 'Das Kernkraftwerk Akkuyu liegt in…?'], ['Mersin', 'Mersin', 'Mersin'], ['Sinop', 'Sinop', 'Sinop'], ['Konya', 'Konya', 'Konya'], ['Akkuyu NGS, Mersin’in Gülnar ilçesinde kurulmaktadır.', 'Akkuyu NPP is being built in Gülnar, Mersin.', 'Akkuyu wird in Gülnar (Mersin) gebaut.']),
      Q(['Kitâbü’l-Menâzır’ı (optik) yazan?', 'Who wrote the Book of Optics?', 'Wer schrieb das Buch der Optik?'], ['İbn-i Heysem', 'Ibn al-Haytham', 'Ibn al-Haitham'], ['Newton', 'Newton', 'Newton'], ['Einstein', 'Einstein', 'Einstein'], ['İbn-i Heysem (11. yy) görmeyi ve ışığı deneylerle inceledi.', 'Ibn al-Haytham (11th c.) studied light and vision with experiments.', 'Ibn al-Haitham (11. Jh.) erforschte Licht und Sehen mit Experimenten.']),
      Q(['Evrensel çekim yasası kimin?', 'Law of universal gravitation?', 'Gravitationsgesetz stammt von?'], ['Newton', 'Newton', 'Newton'], ['Galileo', 'Galileo', 'Galilei'], ['Faraday', 'Faraday', 'Faraday'], ['Isaac Newton, evrensel çekim yasasını 1687’de yayımladı.', 'Isaac Newton published universal gravitation in 1687.', 'Isaac Newton veröffentlichte das Gravitationsgesetz 1687.']),
      Q(['Yerli haberleşme uydusu?', 'Türkiye’s domestic comms satellite?', 'Türkischer heimischer Kommunikationssatellit?'], ['Türksat 6A', 'Türksat 6A', 'Türksat 6A'], ['Hubble', 'Hubble', 'Hubble'], ['Voyager 1', 'Voyager 1', 'Voyager 1'], ['Türksat 6A, Türkiye’de geliştirilen ilk haberleşme uydusudur (2024).', 'Türksat 6A is the first communications satellite developed in Türkiye (2024).', 'Türksat 6A ist der erste in der Türkei entwickelte Kommunikationssatellit (2024).']),
    ],
    force9: [
      Q(['Hangisi vektörel?', 'Which is a vector?', 'Was ist ein Vektor?'], ['Hız', 'Velocity', 'Geschwindigkeit'], ['Sürat', 'Speed', 'Schnelligkeit'], ['Kütle', 'Mass', 'Masse'], ['Hızın yönü vardır; sürat ve kütle skalerdir.', 'Velocity has a direction; speed and mass are scalars.', 'Geschwindigkeit hat eine Richtung; Tempo und Masse sind Skalare.']),
      Q(['Hangisi temel nicelik?', 'Which is a base quantity?', 'Was ist eine Basisgröße?'], ['Zaman', 'Time', 'Zeit'], ['Kuvvet', 'Force', 'Kraft'], ['Enerji', 'Energy', 'Energie'], ['SI’da 7 temel nicelik vardır; zaman bunlardan biridir.', 'Time is one of the 7 SI base quantities.', 'Die Zeit ist eine der 7 SI-Basisgrößen.']),
      Q(['3 N ve 4 N dik kuvvetin bileşkesi?', '3 N and 4 N at 90°: resultant?', '3 N und 4 N senkrecht: Resultierende?'], ['5 N', '5 N', '5 N'], ['7 N', '7 N', '7 N'], ['1 N', '1 N', '1 N'], ['Pisagor: √(3² + 4²) = 5 N.', 'Pythagoras: √(3² + 4²) = 5 N.', 'Pythagoras: √(3² + 4²) = 5 N.']),
      Q(['Zıt yönlü 9 N ve 4 N: bileşke?', 'Opposite 9 N and 4 N: resultant?', 'Entgegengesetzt 9 N und 4 N?'], ['5 N', '5 N', '5 N'], ['13 N', '13 N', '13 N'], ['36 N', '36 N', '36 N'], ['Zıt yönlüler çıkarılır: 9 − 4 = 5 N.', 'Opposite vectors subtract: 9 − 4 = 5 N.', 'Entgegengesetzte Vektoren werden subtrahiert: 9 − 4 = 5 N.']),
      Q(['Çekirdeği bir arada tutan kuvvet?', 'Force holding the nucleus together?', 'Kraft, die den Kern zusammenhält?'], ['Güçlü nükleer', 'Strong nuclear', 'Starke Kernkraft'], ['Kütle çekim', 'Gravity', 'Gravitation'], ['Sürtünme', 'Friction', 'Reibung'], ['Güçlü nükleer kuvvet proton ve nötronları bir arada tutar.', 'The strong nuclear force binds protons and neutrons.', 'Die starke Kernkraft hält Protonen und Neutronen zusammen.']),
      Q(['Pistte 1 tur (400 m): yer değiştirme?', 'One lap (400 m): displacement?', 'Eine Runde (400 m): Verschiebung?'], ['0 m', '0 m', '0 m'], ['400 m', '400 m', '400 m'], ['800 m', '800 m', '800 m'], ['Başladığın yere döndüğün için yer değiştirme sıfırdır.', 'You end where you started, so displacement is zero.', 'Du endest am Start, also ist die Verschiebung null.']),
      Q(['120 km’yi 2 saatte: ort. sürat?', '120 km in 2 h: average speed?', '120 km in 2 h: Durchschnittstempo?'], ['60 km/h', '60 km/h', '60 km/h'], ['240 km/h', '240 km/h', '240 km/h'], ['120 km/h', '120 km/h', '120 km/h'], ['Ortalama sürat = yol / zaman = 120 / 2 = 60 km/h.', 'Average speed = distance / time = 120 / 2 = 60 km/h.', 'Tempo = Weg / Zeit = 120 / 2 = 60 km/h.']),
      Q(['Vantilatör pervanesi hangi hareket?', 'A fan blade performs…?', 'Ein Ventilatorflügel macht…?'], ['Dönme', 'Rotation', 'Rotation'], ['Öteleme', 'Translation', 'Translation'], ['Titreşim', 'Vibration', 'Schwingung'], ['Pervane bir eksen etrafında döner.', 'The blade turns around an axis.', 'Der Flügel dreht sich um eine Achse.']),
      Q(['Gitar teli hangi hareket?', 'A guitar string performs…?', 'Eine Gitarrensaite macht…?'], ['Titreşim', 'Vibration', 'Schwingung'], ['Dönme', 'Rotation', 'Rotation'], ['Öteleme', 'Translation', 'Translation'], ['Tel, denge konumu etrafında gidip gelir.', 'The string moves back and forth about equilibrium.', 'Die Saite schwingt um ihre Ruhelage.']),
    ],
    heat9: [
      Q(['Isı nereden nereye akar?', 'Heat flows from…?', 'Wärme fließt von…?'], ['Sıcaktan soğuğa', 'Hot to cold', 'Warm nach kalt'], ['Soğuktan sıcağa', 'Cold to hot', 'Kalt nach warm'], ['Akmaz', 'It doesn’t', 'Gar nicht'], ['Isı, sıcaklık farkı nedeniyle sıcak cisimden soğuk cisme aktarılır.', 'Heat is transferred from the hotter body to the colder one.', 'Wärme geht vom wärmeren zum kälteren Körper über.']),
      Q(['Güneş’ten Dünya’ya ısı nasıl gelir?', 'Sun to Earth heat transfer?', 'Wärme von Sonne zur Erde?'], ['Işıma', 'Radiation', 'Strahlung'], ['İletim', 'Conduction', 'Leitung'], ['Konveksiyon', 'Convection', 'Konvektion'], ['Uzay boşluğunda yalnızca ışımayla ısı aktarılabilir.', 'Only radiation can cross the vacuum of space.', 'Nur Strahlung gelangt durch das Vakuum.']),
      Q(['Kaynayan suyun sıcaklığı?', 'Boiling water temperature?', 'Temperatur von siedendem Wasser?'], ['Sabit kalır', 'Stays constant', 'Bleibt konstant'], ['Artar', 'Rises', 'Steigt'], ['Düşer', 'Falls', 'Sinkt'], ['Hâl değişimi sırasında alınan ısı sıcaklığı değil, hâli değiştirir.', 'During a phase change, heat changes the state, not the temperature.', 'Bei einer Phasenänderung ändert Wärme den Zustand, nicht die Temperatur.']),
      Q(['Öz ısısı büyük madde…?', 'High specific heat means…?', 'Große spezifische Wärme heißt…?'], ['Geç ısınır', 'Heats slowly', 'Erwärmt sich langsam'], ['Çabuk ısınır', 'Heats fast', 'Erwärmt sich schnell'], ['Hiç ısınmaz', 'Never heats', 'Nie warm'], ['Q = m·c·ΔT: c büyükse aynı ısı için ΔT küçük olur.', 'Q = m·c·ΔT: larger c means smaller ΔT for the same heat.', 'Q = m·c·ΔT: großes c bedeutet kleines ΔT.']),
      Q(['Isıl dengede iki cisim…?', 'In thermal equilibrium…?', 'Im thermischen Gleichgewicht…?'], ['Sıcaklıkları eşit', 'Equal temperature', 'Gleiche Temperatur'], ['Isıları eşit', 'Equal heat', 'Gleiche Wärme'], ['Kütleleri eşit', 'Equal mass', 'Gleiche Masse'], ['Isıl dengede sıcaklıklar eşitlenir ve net ısı akışı durur.', 'In thermal equilibrium temperatures are equal and net heat flow stops.', 'Im Gleichgewicht sind die Temperaturen gleich, der Wärmefluss stoppt.']),
      Q(['Hangisi ısıyı en iyi iletir?', 'Best heat conductor?', 'Bester Wärmeleiter?'], ['Bakır', 'Copper', 'Kupfer'], ['Tahta', 'Wood', 'Holz'], ['Hava', 'Air', 'Luft'], ['Metaller (bakır) ısıyı iyi iletir; tahta ve hava yalıtkandır.', 'Metals like copper conduct well; wood and air insulate.', 'Metalle wie Kupfer leiten gut; Holz und Luft isolieren.']),
      Q(['Kalın çubukta iletim hızı?', 'Conduction rate, thicker rod?', 'Wärmeleitung, dickerer Stab?'], ['Artar', 'Higher', 'Höher'], ['Azalır', 'Lower', 'Niedriger'], ['Değişmez', 'Same', 'Gleich'], ['Kesit alanı büyüdükçe birim zamanda iletilen ısı artar.', 'A larger cross-section conducts more heat per second.', 'Größerer Querschnitt leitet mehr Wärme pro Sekunde.']),
      Q(['Sıcaklık neyin göstergesi?', 'Temperature indicates…?', 'Temperatur zeigt…?'], ['Ort. kinetik enerji', 'Avg. kinetic energy', 'Mittl. kinet. Energie'], ['Toplam kütle', 'Total mass', 'Gesamtmasse'], ['Hacim', 'Volume', 'Volumen'], ['Sıcaklık, taneciklerin ortalama kinetik enerjisinin göstergesidir.', 'Temperature reflects the particles’ average kinetic energy.', 'Die Temperatur spiegelt die mittlere kinetische Energie der Teilchen.']),
    ],
    motion10: [
      Q(['x–t grafiği yatay doğru: cisim?', 'Flat x–t graph: object is…?', 'Waagrechter x–t-Graph: Körper ist…?'], ['Durgun', 'At rest', 'In Ruhe'], ['Sabit hızlı', 'Constant velocity', 'Gleichförmig'], ['Hızlanıyor', 'Speeding up', 'Beschleunigt'], ['Konum değişmiyorsa cisim durgundur.', 'If position does not change, the object is at rest.', 'Ändert sich der Ort nicht, ruht der Körper.']),
      Q(['v–t grafiğinin eğimi?', 'Slope of a v–t graph?', 'Steigung im v–t-Graph?'], ['İvme', 'Acceleration', 'Beschleunigung'], ['Konum', 'Position', 'Ort'], ['Yol', 'Distance', 'Weg'], ['Hız–zaman grafiğinin eğimi ivmedir.', 'The slope of a velocity–time graph is acceleration.', 'Die Steigung des v–t-Graphen ist die Beschleunigung.']),
      Q(['v–t grafiğinin altındaki alan?', 'Area under a v–t graph?', 'Fläche unter dem v–t-Graph?'], ['Yer değiştirme', 'Displacement', 'Verschiebung'], ['İvme', 'Acceleration', 'Beschleunigung'], ['Kuvvet', 'Force', 'Kraft'], ['Hız–zaman alanı yer değiştirmeyi verir.', 'The area gives the displacement.', 'Die Fläche ergibt die Verschiebung.']),
      Q(['20 m/s ile 5 s: yol?', '20 m/s for 5 s: distance?', '20 m/s für 5 s: Weg?'], ['100 m', '100 m', '100 m'], ['4 m', '4 m', '4 m'], ['25 m', '25 m', '25 m'], ['x = v·t = 20 · 5 = 100 m.', 'x = v·t = 20 · 5 = 100 m.', 'x = v·t = 20 · 5 = 100 m.']),
      Q(['Durgundan a = 2 m/s², 5 s sonra v?', 'From rest, a = 2 m/s², v after 5 s?', 'Aus Ruhe, a = 2 m/s², v nach 5 s?'], ['10 m/s', '10 m/s', '10 m/s'], ['2,5 m/s', '2.5 m/s', '2,5 m/s'], ['25 m/s', '25 m/s', '25 m/s'], ['v = a·t = 2 · 5 = 10 m/s.', 'v = a·t = 2 · 5 = 10 m/s.', 'v = a·t = 2 · 5 = 10 m/s.']),
      Q(['72 km/h kaç m/s?', '72 km/h in m/s?', '72 km/h in m/s?'], ['20 m/s', '20 m/s', '20 m/s'], ['72 m/s', '72 m/s', '72 m/s'], ['7,2 m/s', '7.2 m/s', '7,2 m/s'], ['72 / 3,6 = 20 m/s.', '72 / 3.6 = 20 m/s.', '72 / 3,6 = 20 m/s.']),
      Q(['Hız 10’dan 4 m/s’ye 3 s’de: ivme?', '10 → 4 m/s in 3 s: acceleration?', '10 → 4 m/s in 3 s: Beschleunigung?'], ['−2 m/s²', '−2 m/s²', '−2 m/s²'], ['2 m/s²', '2 m/s²', '2 m/s²'], ['−6 m/s²', '−6 m/s²', '−6 m/s²'], ['a = Δv/Δt = (4 − 10)/3 = −2 m/s² (yavaşlama).', 'a = Δv/Δt = (4 − 10)/3 = −2 m/s² (slowing).', 'a = Δv/Δt = (4 − 10)/3 = −2 m/s² (Abbremsen).']),
      Q(['Sabit hızlıda a–t grafiği?', 'a–t graph at constant velocity?', 'a–t-Graph bei konstanter Geschw.?'], ['a = 0 doğrusu', 'Line at a = 0', 'Linie bei a = 0'], ['Artan doğru', 'Rising line', 'Steigende Linie'], ['Parabol', 'Parabola', 'Parabel'], ['Hız değişmiyorsa ivme sıfırdır.', 'If velocity does not change, acceleration is zero.', 'Ändert sich v nicht, ist a = 0.']),
    ],
    circuit10: [
      Q(['Ohm yasası?', 'Ohm’s law?', 'Ohmsches Gesetz?'], ['V = I·R', 'V = I·R', 'U = R·I'], ['V = I/R', 'V = I/R', 'U = I/R'], ['V = R/I', 'V = R/I', 'U = R/I'], ['Gerilim = akım × direnç.', 'Voltage = current × resistance.', 'Spannung = Widerstand × Strom.']),
      Q(['12 V, 4 Ω: akım?', '12 V, 4 Ω: current?', '12 V, 4 Ω: Strom?'], ['3 A', '3 A', '3 A'], ['48 A', '48 A', '48 A'], ['0,33 A', '0.33 A', '0,33 A'], ['I = V/R = 12/4 = 3 A.', 'I = V/R = 12/4 = 3 A.', 'I = U/R = 12/4 = 3 A.']),
      Q(['Seri 2 Ω + 3 Ω = ?', 'Series 2 Ω + 3 Ω = ?', 'Reihe 2 Ω + 3 Ω = ?'], ['5 Ω', '5 Ω', '5 Ω'], ['1,2 Ω', '1.2 Ω', '1,2 Ω'], ['6 Ω', '6 Ω', '6 Ω'], ['Seri bağlıda dirençler toplanır.', 'In series, resistances add.', 'In Reihe addieren sich Widerstände.']),
      Q(['Paralel 6 Ω ‖ 6 Ω = ?', 'Parallel 6 Ω ‖ 6 Ω = ?', 'Parallel 6 Ω ‖ 6 Ω = ?'], ['3 Ω', '3 Ω', '3 Ω'], ['12 Ω', '12 Ω', '12 Ω'], ['36 Ω', '36 Ω', '36 Ω'], ['Eşit iki paralel direnç: R/2 = 3 Ω.', 'Two equal resistors in parallel: R/2 = 3 Ω.', 'Zwei gleiche parallel: R/2 = 3 Ω.']),
      Q(['Seri 2 pil (1,5 V): toplam?', 'Two 1.5 V cells in series?', 'Zwei 1,5-V-Zellen in Reihe?'], ['3 V', '3 V', '3 V'], ['1,5 V', '1.5 V', '1,5 V'], ['0,75 V', '0.75 V', '0,75 V'], ['Seri pillerde gerilimler toplanır.', 'Series cells add their voltages.', 'In Reihe addieren sich die Spannungen.']),
      Q(['Paralel 2 özdeş pil: gerilim?', 'Two identical cells in parallel?', 'Zwei gleiche Zellen parallel?'], ['Tek pil kadar', 'Same as one', 'Wie eine Zelle'], ['İki katı', 'Double', 'Doppelt'], ['Yarısı', 'Half', 'Halb'], ['Paralel bağlı özdeş pillerin gerilimi tek pilinkine eşittir; daha uzun süre dayanırlar.', 'Identical parallel cells give one cell’s voltage but last longer.', 'Parallele gleiche Zellen liefern die Spannung einer Zelle, halten aber länger.']),
      Q(['Topraklamanın amacı?', 'Purpose of grounding?', 'Zweck der Erdung?'], ['Kaçak akımı toprağa vermek', 'Lead leakage to earth', 'Fehlerstrom ableiten'], ['Faturayı azaltmak', 'Lower the bill', 'Rechnung senken'], ['Gerilimi artırmak', 'Raise voltage', 'Spannung erhöhen'], ['Topraklama, kaçak akımı insan yerine toprağa yönlendirir.', 'Grounding sends leakage current into the earth instead of through a person.', 'Die Erdung leitet Fehlerströme in die Erde statt durch den Menschen.']),
      Q(['Kısa devrede akım…?', 'In a short circuit, current…?', 'Beim Kurzschluss ist der Strom…?'], ['Çok büyür', 'Becomes huge', 'Sehr groß'], ['Sıfır olur', 'Becomes zero', 'Null'], ['Değişmez', 'Is unchanged', 'Unverändert'], ['Direnç neredeyse sıfır olunca akım tehlikeli biçimde artar; sigorta atar.', 'With almost zero resistance the current rises dangerously; the fuse blows.', 'Fast kein Widerstand: Der Strom steigt gefährlich, die Sicherung löst aus.']),
      Q(['Islak elle prize dokunmak?', 'Touching a socket with wet hands?', 'Steckdose mit nassen Händen?'], ['Tehlikeli', 'Dangerous', 'Gefährlich'], ['Güvenli', 'Safe', 'Sicher'], ['Akımı azaltır', 'Lowers current', 'Senkt Strom'], ['Islak deri direnci düşürür, vücuttan geçen akım artar.', 'Wet skin lowers resistance, so more current flows through the body.', 'Nasse Haut senkt den Widerstand, mehr Strom fließt.']),
    ],
    newton11: [
      Q(['Serbest düşme, 3 s sonra hız?', 'Free fall, speed after 3 s?', 'Freier Fall, v nach 3 s?'], ['30 m/s', '30 m/s', '30 m/s'], ['45 m/s', '45 m/s', '45 m/s'], ['15 m/s', '15 m/s', '15 m/s'], ['v = g·t = 10 · 3 = 30 m/s.', 'v = g·t = 10 · 3 = 30 m/s.', 'v = g·t = 10 · 3 = 30 m/s.']),
      Q(['2 s serbest düşme: yol?', 'Free fall for 2 s: distance?', 'Freier Fall 2 s: Weg?'], ['20 m', '20 m', '20 m'], ['40 m', '40 m', '40 m'], ['10 m', '10 m', '10 m'], ['h = ½·g·t² = 5 · 4 = 20 m.', 'h = ½·g·t² = 5 · 4 = 20 m.', 'h = ½·g·t² = 5 · 4 = 20 m.']),
      Q(['4 kg, 20 N net kuvvet: ivme?', '4 kg, 20 N net force: a?', '4 kg, 20 N Nettokraft: a?'], ['5 m/s²', '5 m/s²', '5 m/s²'], ['80 m/s²', '80 m/s²', '80 m/s²'], ['0,2 m/s²', '0.2 m/s²', '0,2 m/s²'], ['a = F/m = 20/4 = 5 m/s².', 'a = F/m = 20/4 = 5 m/s².', 'a = F/m = 20/4 = 5 m/s².']),
      Q(['Fren yapınca öne savrulma?', 'Lurching forward when braking?', 'Beim Bremsen nach vorne?'], ['Eylemsizlik', 'Inertia', 'Trägheit'], ['Etki–tepki', 'Action–reaction', 'Actio–Reactio'], ['Kaldırma', 'Buoyancy', 'Auftrieb'], ['Gövde hareket durumunu korumak ister (1. yasa).', 'Your body keeps its state of motion (1st law).', 'Der Körper behält seinen Bewegungszustand bei (1. Gesetz).']),
      Q(['μs ile μk kıyası?', 'μs vs μk?', 'μH gegen μG?'], ['μs > μk', 'μs > μk', 'μH > μG'], ['μs < μk', 'μs < μk', 'μH < μG'], ['Eşit', 'Equal', 'Gleich'], ['Harekete geçirmek, hareketi sürdürmekten zordur.', 'Starting motion is harder than keeping it going.', 'Anfahren ist schwerer als Weitergleiten.']),
      Q(['Limit hızda net kuvvet?', 'Net force at terminal velocity?', 'Nettokraft bei Grenzgeschw.?'], ['Sıfır', 'Zero', 'Null'], ['m·g', 'm·g', 'm·g'], ['Artar', 'Increasing', 'Steigend'], ['Hava direnci ağırlığa eşitlenir; hız sabit kalır.', 'Air drag equals weight; speed stays constant.', 'Luftwiderstand = Gewicht; die Geschwindigkeit bleibt konstant.']),
      Q(['r = 2 m, v = 4 m/s: merkezcil a?', 'r = 2 m, v = 4 m/s: centripetal a?', 'r = 2 m, v = 4 m/s: Zentripetal-a?'], ['8 m/s²', '8 m/s²', '8 m/s²'], ['2 m/s²', '2 m/s²', '2 m/s²'], ['32 m/s²', '32 m/s²', '32 m/s²'], ['a = v²/r = 16/2 = 8 m/s².', 'a = v²/r = 16/2 = 8 m/s².', 'a = v²/r = 16/2 = 8 m/s².']),
      Q(['İp koparsa taş nereye gider?', 'String breaks: the stone goes…?', 'Faden reißt: Der Stein fliegt…?'], ['Teğet', 'Tangentially', 'Tangential'], ['Merkeze', 'To the centre', 'Zur Mitte'], ['Dışa radyal', 'Radially out', 'Radial nach außen'], ['Eylemsizlikle o anki hız yönünde (teğet) gider.', 'By inertia it moves along its velocity (tangent).', 'Durch Trägheit fliegt er entlang der Geschwindigkeit (tangential).']),
      Q(['Yatay atışta yatay hız?', 'Horizontal speed in a horizontal throw?', 'Horizontale Geschw. beim waagr. Wurf?'], ['Sabit', 'Constant', 'Konstant'], ['Artar', 'Increases', 'Steigt'], ['Azalır', 'Decreases', 'Sinkt'], ['Yatayda kuvvet yoktur (hava direnci ihmal).', 'There is no horizontal force (air drag neglected).', 'Horizontal wirkt keine Kraft (ohne Luftwiderstand).']),
    ],
    optics11: [
      Q(['Düz aynada görüntü?', 'Image in a plane mirror?', 'Bild im ebenen Spiegel?'], ['Sanal, düz, eşit', 'Virtual, upright, same size', 'Virtuell, aufrecht, gleich'], ['Gerçek, ters', 'Real, inverted', 'Reell, umgekehrt'], ['Sanal, küçük', 'Virtual, smaller', 'Virtuell, kleiner'], ['Düz ayna eşit boyda, düz ve sanal görüntü oluşturur.', 'A plane mirror makes a virtual, upright, same-size image.', 'Ein ebener Spiegel erzeugt ein virtuelles, aufrechtes, gleich großes Bild.']),
      Q(['Havadan suya ışık…?', 'Light from air into water…?', 'Licht von Luft in Wasser…?'], ['Normale yaklaşır', 'Bends toward normal', 'Zum Lot hin'], ['Normalden uzaklaşır', 'Bends away', 'Vom Lot weg'], ['Kırılmaz', 'Does not bend', 'Keine Brechung'], ['Daha yoğun ortama (n büyük) geçen ışık normale yaklaşır.', 'Entering a medium with larger n, light bends toward the normal.', 'Beim Übergang ins optisch dichtere Medium wird Licht zum Lot gebrochen.']),
      Q(['Tam yansıma için ışık…?', 'Total internal reflection needs…?', 'Totalreflexion braucht…?'], ['Yoğundan seyreğe', 'Dense → less dense', 'Dicht → dünn'], ['Seyrekten yoğuna', 'Less dense → dense', 'Dünn → dicht'], ['Aynadan', 'A mirror', 'Einen Spiegel'], ['Işık yoğun ortamdan seyreğe, sınır açısından büyük açıyla gelmeli.', 'Light must go from denser to less dense at more than the critical angle.', 'Licht muss vom dichteren ins dünnere Medium über dem Grenzwinkel fallen.']),
      Q(['Havuz dışarıdan nasıl görünür?', 'A pool seen from outside looks…?', 'Ein Becken wirkt von außen…?'], ['Daha sığ', 'Shallower', 'Flacher'], ['Daha derin', 'Deeper', 'Tiefer'], ['Aynı', 'The same', 'Gleich'], ['Görünür derinlik gerçek derinlikten küçüktür.', 'Apparent depth is less than the real depth.', 'Die scheinbare Tiefe ist kleiner als die wahre.']),
      Q(['Fiber optik hangi olaya dayanır?', 'Fibre optics relies on…?', 'Glasfaser beruht auf…?'], ['Tam yansıma', 'Total int. reflection', 'Totalreflexion'], ['Kırınım', 'Diffraction', 'Beugung'], ['Soğurma', 'Absorption', 'Absorption'], ['Işık fiberin içinde tam yansımayla ilerler.', 'Light travels in the fibre by total internal reflection.', 'Licht läuft durch Totalreflexion in der Faser.']),
      Q(['Prizmada en çok kırılan renk?', 'Most refracted colour in a prism?', 'Am stärksten gebrochene Farbe?'], ['Mor', 'Violet', 'Violett'], ['Kırmızı', 'Red', 'Rot'], ['Sarı', 'Yellow', 'Gelb'], ['Kısa dalga boylu mor ışığın kırılma indisi en büyüktür.', 'Short-wavelength violet has the largest refractive index.', 'Violett (kurze Wellenlänge) hat den größten Brechungsindex.']),
      Q(['Kalın kenarlı mercek…?', 'A lens thicker at the edges…?', 'Am Rand dicke Linse…?'], ['Iraksak', 'Diverging', 'Zerstreuend'], ['Yakınsak', 'Converging', 'Sammelnd'], ['Ayna', 'A mirror', 'Ein Spiegel'], ['Kenarları kalın mercekler ışığı dağıtır (ıraksak).', 'Lenses thicker at the edges spread light (diverging).', 'Am Rand dicke Linsen zerstreuen Licht.']),
      Q(['Kaynaktan uzaklık 2 katı: aydınlanma?', 'Twice the distance: illuminance?', 'Doppelter Abstand: Beleuchtungsstärke?'], ['1/4’üne iner', 'Becomes 1/4', 'Wird 1/4'], ['Yarıya iner', 'Halves', 'Halbiert'], ['Değişmez', 'Unchanged', 'Gleich'], ['E = I/d²: uzaklık 2 katı → aydınlanma 1/4.', 'E = I/d²: double distance → one quarter.', 'E = I/d²: doppelter Abstand → ein Viertel.']),
    ],
    spring12: [
      Q(['20 N ile 0,1 m uzayan yay: k?', 'Spring stretches 0.1 m under 20 N: k?', 'Feder: 20 N, 0,1 m: k?'], ['200 N/m', '200 N/m', '200 N/m'], ['2 N/m', '2 N/m', '2 N/m'], ['20 N/m', '20 N/m', '20 N/m'], ['k = F/x = 20/0,1 = 200 N/m.', 'k = F/x = 20/0.1 = 200 N/m.', 'k = F/x = 20/0,1 = 200 N/m.']),
      Q(['Sıkışma 2 katı: enerji?', 'Twice the compression: energy?', 'Doppelte Stauchung: Energie?'], ['4 katı', '4 times', '4-fach'], ['2 katı', '2 times', '2-fach'], ['Aynı', 'Same', 'Gleich'], ['E = ½·k·x²: enerji x² ile orantılı.', 'E = ½·k·x²: energy goes with x².', 'E = ½·k·x²: Energie ∝ x².']),
      Q(['F–x grafiğinin eğimi?', 'Slope of the F–x graph?', 'Steigung im F–x-Graph?'], ['Yay sabiti', 'Spring constant', 'Federkonstante'], ['Enerji', 'Energy', 'Energie'], ['Güç', 'Power', 'Leistung'], ['F = k·x doğrusunun eğimi k’dır.', 'The slope of F = k·x is k.', 'Die Steigung von F = k·x ist k.']),
      Q(['k = 400 N/m, x = 0,1 m: E?', 'k = 400 N/m, x = 0.1 m: E?', 'k = 400 N/m, x = 0,1 m: E?'], ['2 J', '2 J', '2 J'], ['4 J', '4 J', '4 J'], ['40 J', '40 J', '40 J'], ['E = ½ · 400 · 0,01 = 2 J.', 'E = ½ · 400 · 0.01 = 2 J.', 'E = ½ · 400 · 0,01 = 2 J.']),
      Q(['Sürtünmenin yaptığı iş…?', 'Work done by friction is…?', 'Arbeit der Reibung ist…?'], ['Negatif', 'Negative', 'Negativ'], ['Pozitif', 'Positive', 'Positiv'], ['Hep sıfır', 'Always zero', 'Immer null'], ['Sürtünme harekete zıttır; mekanik enerjiyi ısıya çevirir.', 'Friction opposes motion and turns mechanical energy into heat.', 'Reibung wirkt der Bewegung entgegen und erzeugt Wärme.']),
      Q(['1000 J alıp 750 J iş: verim?', '1000 J in, 750 J out: efficiency?', '1000 J rein, 750 J raus: Wirkungsgrad?'], ['%75', '75%', '75 %'], ['%25', '25%', '25 %'], ['%133', '133%', '133 %'], ['Verim = 750/1000 = %75.', 'Efficiency = 750/1000 = 75%.', 'Wirkungsgrad = 750/1000 = 75 %.']),
      Q(['Verim neden %100 olmaz?', 'Why is efficiency below 100%?', 'Warum unter 100 %?'], ['Isıya kayıp', 'Losses to heat', 'Wärmeverluste'], ['Enerji yok olur', 'Energy vanishes', 'Energie verschwindet'], ['Kütle artar', 'Mass grows', 'Masse wächst'], ['Enerji korunur ama bir kısmı yararsız ısıya dönüşür.', 'Energy is conserved, but part of it becomes useless heat.', 'Energie bleibt erhalten, ein Teil wird zu Wärme.']),
      Q(['Okçu yayı: enerji dönüşümü?', 'Archer’s bow: energy change?', 'Bogen: Energieumwandlung?'], ['Esneklik → kinetik', 'Elastic → kinetic', 'Spann- → Bewegungsenergie'], ['Kinetik → ısı', 'Kinetic → heat', 'Bewegung → Wärme'], ['Isı → esneklik', 'Heat → elastic', 'Wärme → Spannenergie'], ['Gerilmiş yaydaki enerji okun kinetik enerjisine dönüşür.', 'Energy stored in the bent bow becomes the arrow’s kinetic energy.', 'Die Spannenergie wird zur Bewegungsenergie des Pfeils.']),
    ],
    waves12: [
      Q(['En uzun dalga boylu?', 'Longest wavelength?', 'Größte Wellenlänge?'], ['Radyo', 'Radio', 'Radio'], ['X ışını', 'X-ray', 'Röntgen'], ['Morötesi', 'Ultraviolet', 'Ultraviolett'], ['Radyo dalgaları spektrumun en uzun dalga boylu ucundadır.', 'Radio waves sit at the long-wavelength end of the spectrum.', 'Radiowellen liegen am langwelligen Ende.']),
      Q(['En enerjik EM dalga?', 'Most energetic EM wave?', 'Energiereichste EM-Welle?'], ['Gama', 'Gamma', 'Gamma'], ['Kızılötesi', 'Infrared', 'Infrarot'], ['Mikrodalga', 'Microwave', 'Mikrowelle'], ['E = h·f: frekansı en büyük olan gama ışınlarıdır.', 'E = h·f: gamma rays have the highest frequency.', 'E = h·f: Gammastrahlen haben die höchste Frequenz.']),
      Q(['Görünür ışıkta en uzun λ?', 'Visible: longest wavelength?', 'Sichtbar: größte Wellenlänge?'], ['Kırmızı', 'Red', 'Rot'], ['Mavi', 'Blue', 'Blau'], ['Mor', 'Violet', 'Violett'], ['Kırmızı ≈ 700 nm, mor ≈ 400 nm.', 'Red ≈ 700 nm, violet ≈ 400 nm.', 'Rot ≈ 700 nm, Violett ≈ 400 nm.']),
      Q(['Ultrason hangi dalga?', 'Ultrasound is a…?', 'Ultraschall ist eine…?'], ['Mekanik', 'Mechanical wave', 'Mechanische Welle'], ['Elektromanyetik', 'EM wave', 'EM-Welle'], ['Gama', 'Gamma ray', 'Gammastrahlung'], ['Ultrason bir ses (mekanik) dalgasıdır; ortam gerektirir.', 'Ultrasound is sound – a mechanical wave that needs a medium.', 'Ultraschall ist Schall – eine mechanische Welle.']),
      Q(['Yarık daralırsa kırınım…?', 'Narrower slit: diffraction…?', 'Engerer Spalt: Beugung…?'], ['Artar', 'Increases', 'Nimmt zu'], ['Azalır', 'Decreases', 'Nimmt ab'], ['Kaybolur', 'Disappears', 'Verschwindet'], ['Yarık genişliği dalga boyuna yaklaştıkça kırınım belirginleşir.', 'Diffraction grows as the slit approaches the wavelength.', 'Die Beugung wird stärker, je näher der Spalt an λ kommt.']),
      Q(['Çift yarıkta d artarsa saçak aralığı?', 'Double slit, larger d: fringe spacing?', 'Doppelspalt, größeres d: Abstand?'], ['Azalır', 'Smaller', 'Kleiner'], ['Artar', 'Larger', 'Größer'], ['Değişmez', 'Same', 'Gleich'], ['Δx = λ·L/d: d büyürse Δx küçülür.', 'Δx = λ·L/d: larger d gives smaller Δx.', 'Δx = λ·L/d: größeres d → kleineres Δx.']),
      Q(['Radar hangi dalgayı kullanır?', 'Radar uses…?', 'Radar nutzt…?'], ['Mikrodalga', 'Microwaves', 'Mikrowellen'], ['Ses', 'Sound', 'Schall'], ['Gama', 'Gamma', 'Gamma'], ['Radar, mikrodalga/radyo bölgesindeki EM dalgalarla çalışır.', 'Radar works with microwave/radio EM waves.', 'Radar arbeitet mit Mikro- bzw. Radiowellen.']),
      Q(['Girişimde aydınlık saçak?', 'Bright fringe in interference?', 'Helle Streifen bei Interferenz?'], ['Yapıcı girişim', 'Constructive', 'Konstruktiv'], ['Yıkıcı girişim', 'Destructive', 'Destruktiv'], ['Kırılma', 'Refraction', 'Brechung'], ['Dalgalar aynı fazda üst üste binerse aydınlık saçak oluşur.', 'Waves meeting in phase make a bright fringe.', 'Phasengleiche Wellen ergeben helle Streifen.']),
    ],
  };

  /* ---------- DEDEKTİF VAKALARI ---------- */
  const S = (name, emoji, role, says, culprit) => ({ name, emoji, role, says, culprit: !!culprit });
  const CL = (icon, title, text) => ({ icon, title, text });
  IV.CASES = {
    museum: {
      scene: 'museum', who: 'rehber',
      intro: [['Kariyer fuarından hemen önce müzenin teleskop merceği kayboldu! Ziyaretçilerden biri kendini yanlış tanıtıyor.', 'Just before the career fair, the museum’s telescope lens vanished! One visitor is lying about who they are.', 'Kurz vor der Berufsmesse verschwand die Teleskoplinse des Museums! Ein Besucher lügt über seine Identität.']],
      clues: [
        CL('📋', ['Ziyaretçi defteri', 'Visitor log', 'Besucherbuch'], ['Kerem – Astrofizikçi, Doğu Anadolu Gözlemevi. Defne – Optik mühendisi. Elif – Jeofizikçi.', 'Kerem – astrophysicist, Eastern Anatolia Observatory. Defne – optical engineer. Elif – geophysicist.', 'Kerem – Astrophysiker, Ostanatolien-Observatorium. Defne – Optikingenieurin. Elif – Geophysikerin.']),
        CL('🔭', ['Teleskop salonu', 'Telescope hall', 'Teleskopsaal'], ['Mercek tozları salondan çıkan tek bir ayak izine karışmış. Salona girme yetkisi yalnızca “gözlemevinden gelen astrofizikçide” vardı.', 'Lens dust is mixed into a single trail of footprints. Only the “astrophysicist from the observatory” was allowed in.', 'Linsenstaub liegt in einer einzigen Fußspur. Nur der „Astrophysiker vom Observatorium“ durfte hinein.']),
        CL('📚', ['Duvar panosu', 'Wall poster', 'Wandtafel'], ['Astrofizik: gök cisimleri. Nükleer fizik: atom çekirdeği. Optik: ışık. Jeofizik: Yer’in yapısı ve depremler.', 'Astrophysics: celestial bodies. Nuclear physics: atomic nuclei. Optics: light. Geophysics: Earth’s structure and earthquakes.', 'Astrophysik: Himmelskörper. Kernphysik: Atomkerne. Optik: Licht. Geophysik: Erdaufbau und Erdbeben.']),
        CL('📷', ['Güvenlik kaydı', 'Security camera', 'Sicherheitskamera'], ['Defne ve Elif olay saatinde fuar standında konuşma yapıyordu.', 'Defne and Elif were giving talks at the fair stand at the time.', 'Defne und Elif hielten zur Tatzeit Vorträge am Messestand.']),
      ],
      suspects: [
        S('Defne', '👩‍💼', ['Optik mühendisi', 'Optical engineer', 'Optikingenieurin'], ['Işığın merceklerde nasıl kırıldığını inceliyorum, fiber optik kablolar tasarlıyorum.', 'I study how light refracts in lenses and design fibre-optic cables.', 'Ich untersuche, wie Licht in Linsen gebrochen wird, und entwerfe Glasfaserkabel.']),
        S('Kerem', '🧔', ['“Astrofizikçi”', '“Astrophysicist”', '„Astrophysiker“'], ['Astrofizikçiyim; işim hızlandırıcıda atom çekirdeklerini çarpıştırıp çekirdeğin içini incelemek.', 'I am an astrophysicist; my job is smashing atomic nuclei in an accelerator to look inside them.', 'Ich bin Astrophysiker; mein Job ist es, Atomkerne im Beschleuniger zu zertrümmern.'], true),
        S('Elif', '👩‍🔬', ['Jeofizikçi', 'Geophysicist', 'Geophysikerin'], ['Deprem dalgalarını sismometreyle ölçüp yer kabuğunun yapısını inceliyorum.', 'I measure earthquake waves with seismometers to study Earth’s crust.', 'Ich messe Erdbebenwellen mit Seismometern und untersuche die Erdkruste.']),
      ],
      reasons: [
        ['Astrofizik gök cisimlerini inceler; çekirdek çarpıştırmak nükleer/parçacık fiziğinin işidir.', 'Astrophysics studies celestial objects; smashing nuclei is nuclear/particle physics.', 'Astrophysik erforscht Himmelskörper; Kerne zertrümmern ist Kern-/Teilchenphysik.'],
        ['Optik mühendisleri fiber optik kablo tasarlamaz.', 'Optical engineers never design fibre-optic cables.', 'Optikingenieure entwerfen keine Glasfasern.'],
        ['Jeofizikçiler depremlerle ilgilenmez.', 'Geophysicists have nothing to do with earthquakes.', 'Geophysiker haben nichts mit Erdbeben zu tun.'],
      ],
      outro: ['Kerem sahte bir astrofizikçiydi; mercek çantasından çıktı. Fiziğin alt dallarını bilmek sahtekârı ele verdi!', 'Kerem was a fake astrophysicist – the lens was in his bag. Knowing the branches of physics exposed him!', 'Kerem war ein falscher Astrophysiker – die Linse war in seiner Tasche. Das Wissen über die Teilgebiete hat ihn entlarvt!'],
    },
    harbor: {
      scene: 'harbor', who: 'derin',
      intro: [['Bir tekne limanda battı ve sahibi sigortadan para istiyor. Üç tanık var; biri fiziğe aykırı bir hikâye anlatıyor.', 'A boat sank in the harbour and the owner wants insurance money. Of three witnesses, one tells a story that breaks physics.', 'Ein Boot sank im Hafen, der Besitzer will Versicherungsgeld. Einer von drei Zeugen erzählt etwas Physikwidriges.']],
      clues: [
        CL('🌊', ['Rota kaydı', 'Route log', 'Routenbuch'], ['Tekne nehirden (tatlı su, 1000 kg/m³) denize (1025 kg/m³) geçmiş, sonra batmış.', 'The boat went from the river (fresh water, 1000 kg/m³) into the sea (1025 kg/m³), then sank.', 'Das Boot fuhr vom Fluss (Süßwasser, 1000 kg/m³) ins Meer (1025 kg/m³) und sank dann.']),
        CL('📦', ['Yük listesi', 'Cargo list', 'Ladeliste'], ['Denize çıkmadan hemen önce 2 ton fazladan yük alınmış.', 'Two extra tonnes of cargo were loaded just before entering the sea.', 'Kurz vor dem Meer wurden 2 Tonnen zusätzlich geladen.']),
        CL('📐', ['Liman tabelası', 'Harbour sign', 'Hafenschild'], ['F_k = V_batan · d_sıvı · g. Yoğun sıvıda aynı ağırlık için daha az hacim batar.', 'F_b = V_sub · ρ_fluid · g. In a denser fluid, less volume must be submerged for the same weight.', 'F_A = V_ein · ρ · g. In dichterer Flüssigkeit taucht für dasselbe Gewicht weniger ein.']),
      ],
      suspects: [
        S('Ozan', '🧑', ['Tekne sahibi', 'Boat owner', 'Bootsbesitzer'], ['Yükü hiç değiştirmedim. Tekne nehirden denize geçince deniz suyu daha az kaldırdığı için birden daha çok battı.', 'I never changed the load. When we went from river to sea, sea water lifted us less, so we suddenly sank deeper.', 'Ich habe die Ladung nie geändert. Im Meer trug uns das Salzwasser weniger, deshalb sanken wir plötzlich tiefer.'], true),
        S('Aylin', '👩‍🔧', ['Liman işçisi', 'Dock worker', 'Hafenarbeiterin'], ['Tekneye yük ekledikçe su çizgisi yükseldi, bunu gözümle gördüm.', 'As cargo was added, the waterline rose – I saw it myself.', 'Mit jeder Ladung stieg die Wasserlinie – das habe ich gesehen.']),
        S('Murat', '🤿', ['Dalgıç', 'Diver', 'Taucher'], ['Enkaza dalarken derinlere indikçe kulaklarımda daha fazla basınç hissettim.', 'Diving to the wreck, I felt more pressure in my ears the deeper I went.', 'Beim Tauchen zum Wrack spürte ich mit der Tiefe mehr Druck in den Ohren.']),
      ],
      reasons: [
        ['Deniz suyunun özkütlesi daha büyüktür; tekne denizde daha az batar. Batma fazla yük yüzündendir.', 'Sea water is denser, so the boat sits higher in the sea. It sank because of the extra load.', 'Meerwasser ist dichter, das Boot liegt dort höher. Es sank wegen der Zusatzladung.'],
        ['Yük eklemek su çizgisini değiştirmez.', 'Adding cargo does not change the waterline.', 'Zusätzliche Ladung ändert die Wasserlinie nicht.'],
        ['Sıvı basıncı derinlikle azalır.', 'Liquid pressure decreases with depth.', 'Der Flüssigkeitsdruck nimmt mit der Tiefe ab.'],
      ],
      outro: ['Ozan yükü saklamıştı. Deniz suyu daha yoğun olduğundan tekne denizde daha yüksekte yüzmeliydi!', 'Ozan hid the extra cargo. In denser sea water the boat should have floated higher!', 'Ozan hatte die Ladung verschwiegen. Im dichteren Meerwasser hätte das Boot höher schwimmen müssen!'],
    },
    radar: {
      scene: 'road', who: 'hiz',
      intro: [['Radar cezası alan üç sürücü itiraz ediyor. Her biri hız–zaman ya da konum–zaman kaydını anlatıyor. Biri yalan söylüyor.', 'Three drivers dispute speeding tickets, each describing their graph. One is lying.', 'Drei Fahrer widersprechen ihren Strafzetteln und beschreiben ihre Graphen. Einer lügt.']],
      clues: [
        CL('📈', ['Kural', 'Rule', 'Regel'], ['x–t grafiğinin eğimi hızdır. Yatay x–t doğrusu: hız sıfır.', 'The slope of x–t is velocity. A flat x–t line means zero velocity.', 'Die Steigung im x–t-Graph ist die Geschwindigkeit. Waagrecht heißt v = 0.']),
        CL('📸', ['Radar fotoğrafı', 'Radar photo', 'Radarfoto'], ['Kırmızı aracın fotoğrafında araç hareket hâlinde, arkasında toz bulutu var.', 'The red car is clearly moving in the photo, a dust cloud behind it.', 'Das rote Auto fährt deutlich – mit Staubwolke dahinter.']),
        CL('🚦', ['Hız sınırı', 'Speed limit', 'Tempolimit'], ['Bu yolda sınır 50 km/h ≈ 13,9 m/s.', 'Limit on this road: 50 km/h ≈ 13.9 m/s.', 'Limit auf dieser Straße: 50 km/h ≈ 13,9 m/s.']),
      ],
      suspects: [
        S('Selin', '🚗', ['Kırmızı aracın sürücüsü', 'Driver of the red car', 'Fahrerin des roten Autos'], ['Kaydımda konum–zaman grafiği yatay bir doğru; yani sabit 80 km/h ile gidiyordum, ceza haksız değil ama abartılı.', 'My position–time graph is a flat line, so I was driving at a steady 80 km/h – the fine is exaggerated.', 'Mein Ort-Zeit-Graph ist waagrecht, also fuhr ich konstant 80 km/h – die Strafe ist übertrieben.'], true),
        S('Tolga', '🚙', ['Mavi aracın sürücüsü', 'Driver of the blue car', 'Fahrer des blauen Autos'], ['Hız–zaman grafiğimin altındaki alan 10 s’de 120 m; ortalama hızım 12 m/s, sınırın altında.', 'The area under my velocity–time graph is 120 m in 10 s, so my average speed was 12 m/s – below the limit.', 'Die Fläche unter meinem v–t-Graph ist 120 m in 10 s: 12 m/s im Schnitt, unter dem Limit.']),
        S('Nur', '🚕', ['Sarı aracın sürücüsü', 'Driver of the yellow car', 'Fahrerin des gelben Autos'], ['Hız–zaman grafiğimin eğimi negatifti; radara yaklaşırken yavaşlıyordum.', 'My velocity–time graph had a negative slope – I was slowing down near the radar.', 'Mein v–t-Graph hatte negative Steigung – ich bremste vor dem Radar.']),
      ],
      reasons: [
        ['Yatay x–t doğrusu durgunluk demektir; hem hareketli fotoğrafla hem de “80 km/h” iddiasıyla çelişir.', 'A flat x–t line means rest; it contradicts both the moving photo and the “80 km/h” claim.', 'Waagrechter x–t-Graph heißt Ruhe; das widerspricht Foto und „80 km/h“.'],
        ['v–t alanı yer değiştirmeyi vermez.', 'The v–t area does not give displacement.', 'Die v–t-Fläche ergibt keine Verschiebung.'],
        ['Negatif eğim hızlanma demektir.', 'A negative slope means speeding up.', 'Negative Steigung heißt Beschleunigen.'],
      ],
      outro: ['Selin grafik dilini yanlış kullandı: yatay x–t doğrusu “hiç hareket etmedim” demektir!', 'Selin misused graph language: a flat x–t line means “I did not move at all”!', 'Selin hat die Graphensprache falsch benutzt: Waagrechter x–t-Graph heißt „ich stand still“!'],
    },
    plant: {
      scene: 'plant', who: 'watt',
      intro: [['Santraldeki motorlardan biri bozuldu. Üç teknisyenin raporundan biri enerjinin korunumunu çiğniyor; sabotajcı o!', 'One of the plant’s motors broke. One of three technician reports violates energy conservation – that is the saboteur!', 'Ein Motor im Kraftwerk ist kaputt. Einer von drei Berichten verletzt die Energieerhaltung – das ist der Saboteur!']],
      clues: [
        CL('⚖️', ['Enerji yasası', 'Energy law', 'Energiesatz'], ['Hiçbir makine aldığından fazla enerji veremez; verim %100’ü aşamaz.', 'No machine can give out more energy than it takes in; efficiency cannot exceed 100%.', 'Keine Maschine gibt mehr Energie ab, als sie aufnimmt; Wirkungsgrad ≤ 100 %.']),
        CL('💧', ['Pompa kaydı', 'Pump log', 'Pumpenprotokoll'], ['500 kg su 10 m yükseğe 50 s’de çıkarıldı. g = 10 m/s².', '500 kg of water lifted 10 m in 50 s. g = 10 m/s².', '500 kg Wasser in 50 s um 10 m gehoben. g = 10 m/s².']),
        CL('🔌', ['Sayaç', 'Meter', 'Zähler'], ['Bozuk motor 1000 J elektrik enerjisi çekmiş.', 'The broken motor drew 1000 J of electrical energy.', 'Der defekte Motor nahm 1000 J elektrische Energie auf.']),
      ],
      suspects: [
        S('Can', '👨‍🔧', ['Teknisyen', 'Technician', 'Techniker'], ['Motorumuz 1000 J elektrik aldı ve 1200 J yararlı iş yaptı. Süper verimli!', 'Our motor took 1000 J of electricity and did 1200 J of useful work. Super efficient!', 'Unser Motor nahm 1000 J auf und leistete 1200 J Nutzarbeit. Super effizient!'], true),
        S('Ece', '👩‍🔧', ['Teknisyen', 'Technician', 'Technikerin'], ['Pompa 500 kg suyu 10 m’ye 50 s’de çıkardı; gücü 1000 W.', 'The pump lifted 500 kg of water 10 m in 50 s; its power is 1000 W.', 'Die Pumpe hob 500 kg Wasser in 50 s um 10 m; Leistung 1000 W.']),
        S('Baran', '🧑‍🔧', ['Teknisyen', 'Technician', 'Techniker'], ['Sürtünmesiz rampadan inen deneme arabası hızlanırken mekanik enerjisi sabit kaldı.', 'The test cart rolling down the frictionless ramp sped up while its mechanical energy stayed constant.', 'Der Testwagen auf der reibungsfreien Rampe wurde schneller, seine mechanische Energie blieb konstant.']),
      ],
      reasons: [
        ['1000 J alıp 1200 J iş yapmak verimi %120 yapar; enerji yoktan var edilemez.', 'Taking 1000 J and giving 1200 J means 120% efficiency; energy cannot be created.', '1000 J rein, 1200 J raus wären 120 %; Energie entsteht nicht aus dem Nichts.'],
        ['Ece’nin hesabı yanlış: P = m·g·h/t = 100 W.', 'Ece is wrong: P = m·g·h/t = 100 W.', 'Ece irrt: P = m·g·h/t = 100 W.'],
        ['Hızlanan cismin mekanik enerjisi her zaman artar.', 'A speeding-up object’s mechanical energy always increases.', 'Die mechanische Energie eines beschleunigenden Körpers steigt immer.'],
      ],
      outro: ['Can’ın raporu imkânsızdı. Ece haklıydı: 500·10·10/50 = 1000 W. Baran da haklı: potansiyel enerji kinetik enerjiye dönüştü.', 'Can’s report was impossible. Ece was right: 500·10·10/50 = 1000 W. Baran too: potential energy became kinetic.', 'Cans Bericht war unmöglich. Ece hatte recht: 500·10·10/50 = 1000 W. Baran auch: Lage- wurde zu Bewegungsenergie.'],
    },
    quake: {
      scene: 'city', who: 'dalga',
      intro: [['Hafif bir depremde yalnızca bir bina hasar gördü. Üç uzman açıklama yapıyor; birinin bilgisi bilimsel değil.', 'In a mild earthquake only one building was damaged. Three experts explain; one of them is not scientific.', 'Bei einem leichten Beben wurde nur ein Gebäude beschädigt. Drei Experten erklären; einer liegt wissenschaftlich falsch.']],
      clues: [
        CL('📊', ['Sismograf', 'Seismograph', 'Seismograph'], ['Deprem dalgaları yer kabuğunda yayıldı. Yer sarsıntısının baskın frekansı ≈ 2 Hz.', 'Seismic waves travelled through the crust. Dominant shaking frequency ≈ 2 Hz.', 'Die Wellen liefen durch die Erdkruste. Dominante Frequenz ≈ 2 Hz.']),
        CL('🏢', ['Bina raporu', 'Building report', 'Gebäudebericht'], ['Hasarlı binanın doğal frekansı ≈ 2 Hz; diğer binalarınki farklı.', 'The damaged building’s natural frequency ≈ 2 Hz; the others differ.', 'Eigenfrequenz des beschädigten Gebäudes ≈ 2 Hz; die anderen weichen ab.']),
        CL('🗺️', ['Harita', 'Map', 'Karte'], ['Odak 10 km derinde; dış merkez şehrin kuzeyinde. Büyüklük 5,1.', 'Focus 10 km deep; epicentre north of the city. Magnitude 5.1.', 'Herd in 10 km Tiefe; Epizentrum nördlich der Stadt. Magnitude 5,1.']),
      ],
      suspects: [
        S('Dr. Selim', '👨‍🏫', ['Jeofizikçi', 'Geophysicist', 'Geophysiker'], ['Sarsıntının frekansı binanın doğal frekansına eşit olunca titreşim genliği büyüdü: rezonans.', 'When the shaking frequency matched the building’s natural frequency, the amplitude grew: resonance.', 'Als die Bebenfrequenz der Eigenfrequenz entsprach, wuchs die Amplitude: Resonanz.']),
        S('Lale', '👷‍♀️', ['İnşaat mühendisi', 'Civil engineer', 'Bauingenieurin'], ['Dış merkez, depremin odak noktasının yeryüzündeki izdüşümüdür.', 'The epicentre is the point on the surface directly above the focus.', 'Das Epizentrum liegt an der Oberfläche direkt über dem Herd.']),
        S('Fikret', '🎙️', ['TV yorumcusu', 'TV pundit', 'TV-Kommentator'], ['Deprem dalgaları elektromanyetik dalgalardır; boşlukta da yayılırlar. Bu yüzden uzaydan da hissedilir.', 'Seismic waves are electromagnetic waves; they travel through vacuum too, so you can feel them from space.', 'Erdbebenwellen sind elektromagnetisch; sie laufen auch durchs Vakuum, man spürt sie sogar im All.'], true),
      ],
      reasons: [
        ['Deprem dalgaları mekanik dalgalardır; yayılmak için ortam gerekir, boşlukta yayılmazlar.', 'Seismic waves are mechanical; they need a medium and cannot travel through vacuum.', 'Erdbebenwellen sind mechanisch; sie brauchen ein Medium, kein Vakuum.'],
        ['Rezonans titreşim genliğini azaltır.', 'Resonance reduces the amplitude.', 'Resonanz verringert die Amplitude.'],
        ['Dış merkez odak noktasının kendisidir.', 'The epicentre is the focus itself.', 'Das Epizentrum ist der Herd selbst.'],
      ],
      outro: ['Fikret yanılıyordu. Bina rezonans nedeniyle hasar gördü: doğal frekansı sarsıntının frekansına eşitti.', 'Fikret was wrong. The building was damaged by resonance: its natural frequency matched the shaking.', 'Fikret irrte. Das Gebäude wurde durch Resonanz beschädigt: Seine Eigenfrequenz passte zum Beben.'],
    },
    transformer: {
      scene: 'plant', who: 'akim',
      intro: [['Şehrin trafo merkezinden bir trafo çalındı! Üç şüpheli trafo hakkında konuşuyor; gerçek hırsız trafoyu tanımıyor.', 'A transformer was stolen from the substation! Three suspects talk about transformers; the real thief does not understand them.', 'Aus dem Umspannwerk wurde ein Transformator gestohlen! Der echte Dieb versteht Transformatoren nicht.']],
      clues: [
        CL('🔁', ['Trafo şeması', 'Transformer diagram', 'Trafo-Schema'], ['Trafo, demir çekirdeğe sarılmış iki bobinden oluşur. V₂/V₁ = N₂/N₁ (ideal).', 'A transformer is two coils on an iron core. V₂/V₁ = N₂/N₁ (ideal).', 'Ein Trafo besteht aus zwei Spulen auf einem Eisenkern. U₂/U₁ = N₂/N₁ (ideal).']),
        CL('🧲', ['Not defteri', 'Notebook', 'Notizbuch'], ['İndüksiyon için manyetik akının DEĞİŞMESİ gerekir.', 'Induction requires the magnetic flux to CHANGE.', 'Induktion braucht eine ÄNDERUNG des magnetischen Flusses.']),
        CL('🔋', ['Çantada bulunan', 'Found in a bag', 'In einer Tasche'], ['Bir sürü 9 V pil ve “trafoyla pili yükselt” yazan bir kâğıt.', 'Lots of 9 V batteries and a note: “boost the battery with the transformer”.', 'Viele 9-V-Batterien und ein Zettel: „Batterie mit dem Trafo hochspannen“.']),
      ],
      suspects: [
        S('Hasan', '💂', ['Gece bekçisi', 'Night guard', 'Nachtwächter'], ['Sekonder sarım sayısı primerin 2 katıysa çıkış gerilimi de 2 katına çıkar.', 'If the secondary has twice the turns of the primary, the output voltage doubles.', 'Hat die Sekundärspule doppelt so viele Windungen, verdoppelt sich die Spannung.']),
        S('Zeynep', '👩‍🎓', ['Stajyer', 'Intern', 'Praktikantin'], ['Bobindeki manyetik akı değiştikçe indüksiyon akımı oluşur; bu yüzden şehirde alternatif akım kullanılır.', 'Induced current appears when the flux through a coil changes; that is why cities use alternating current.', 'Induktionsstrom entsteht bei Flussänderung – darum nutzt die Stadt Wechselstrom.']),
        S('Rıza', '🧰', ['Tamirci', 'Repairman', 'Mechaniker'], ['Trafoyu pillerime bağlarım; doğru akımla da gerilimi yükseltir, hiç fark etmez.', 'I’ll hook the transformer to my batteries – it steps up direct current just the same.', 'Ich schließe den Trafo an meine Batterien an – er spannt Gleichstrom genauso hoch.'], true),
      ],
      reasons: [
        ['Pilin doğru akımı sabit akı üretir; akı değişmezse indüksiyon olmaz, trafo DC gerilimini yükseltmez.', 'A battery’s DC makes a constant flux; without changing flux there is no induction, so a transformer cannot step up DC.', 'Gleichstrom erzeugt konstanten Fluss; ohne Flussänderung keine Induktion – ein Trafo spannt DC nicht hoch.'],
        ['Sarım oranı gerilimi etkilemez.', 'The turns ratio does not affect voltage.', 'Das Windungsverhältnis beeinflusst die Spannung nicht.'],
        ['İndüksiyon için akı sabit kalmalıdır.', 'Induction needs a constant flux.', 'Induktion braucht konstanten Fluss.'],
      ],
      outro: ['Rıza trafoyu pillerle kullanmayı planlıyordu, ama trafo yalnızca değişen akımla çalışır!', 'Rıza planned to use it with batteries – but a transformer only works with changing current!', 'Rıza wollte ihn mit Batterien nutzen – aber ein Trafo funktioniert nur mit Wechselstrom!'],
    },
    crash: {
      scene: 'road', who: 'komiser',
      intro: [['Kavşakta bir kaza oldu: A aracı, kırmızıda duran B aracına çarptı ve ikisi kenetlenip birlikte kaydı. A’nın sürücüsü hız sınırına uyduğunu söylüyor.', 'A crash at the junction: car A hit car B, which was waiting at a red light, and they slid off together. A’s driver says he obeyed the limit.', 'Unfall an der Kreuzung: Auto A fuhr auf das an der Ampel wartende Auto B auf, beide rutschten verkeilt weiter. A’s Fahrer sagt, er hielt sich ans Limit.']],
      clues: [
        CL('🚗', ['Araç bilgileri', 'Vehicle data', 'Fahrzeugdaten'], ['A: 1000 kg. B: 1500 kg. B duruyordu.', 'A: 1000 kg. B: 1500 kg. B was at rest.', 'A: 1000 kg. B: 1500 kg. B stand still.']),
        CL('📏', ['Kayma izi analizi', 'Skid analysis', 'Bremsspur-Analyse'], ['Çarpışmadan hemen sonra kenetlenen araçların ortak hızı 6 m/s.', 'Right after the crash the locked cars moved together at 6 m/s.', 'Direkt nach dem Aufprall bewegten sich beide gemeinsam mit 6 m/s.']),
        CL('📜', ['Kural', 'Rule', 'Regel'], ['Çarpışmada toplam momentum korunur: m_A·v_A + m_B·v_B = (m_A + m_B)·v.', 'Momentum is conserved: m_A·v_A + m_B·v_B = (m_A + m_B)·v.', 'Impulserhaltung: m_A·v_A + m_B·v_B = (m_A + m_B)·v.']),
        CL('🔧', ['Çekici notu', 'Tow note', 'Abschlepp-Notiz'], ['Bijonları sökmek için uzun kollu anahtar kullanıldı.', 'A long-handled wrench was used to undo the wheel nuts.', 'Für die Radmuttern wurde ein langer Schlüssel benutzt.']),
      ],
      suspects: [
        S('Kaan', '😬', ['A aracının sürücüsü', 'Driver of car A', 'Fahrer von Auto A'], ['50 km/h sınırına uydum, yaklaşık 13 m/s ile gidiyordum.', 'I obeyed the 50 km/h limit, going about 13 m/s.', 'Ich hielt mich an 50 km/h, etwa 13 m/s.'], true),
        S('Gül', '🙂', ['B aracının sürücüsü', 'Driver of car B', 'Fahrerin von Auto B'], ['Kırmızı ışıkta tamamen durmuş bekliyordum.', 'I was completely stopped at the red light.', 'Ich stand bei Rot komplett still.']),
        S('Emre', '🧑‍🔧', ['Çekici şoförü', 'Tow driver', 'Abschlepper'], ['Uzun kollu anahtar seçtim; aynı kuvvetle daha büyük tork uygulanır.', 'I chose a long wrench: the same force gives more torque.', 'Ich nahm einen langen Schlüssel: gleiche Kraft, mehr Drehmoment.']),
      ],
      reasons: [
        ['Momentumdan: 1000·v_A = 2500·6 → v_A = 15 m/s = 54 km/h. 13 m/s olsaydı ortak hız 5,2 m/s olurdu.', 'From momentum: 1000·v_A = 2500·6 → v_A = 15 m/s = 54 km/h. At 13 m/s the joint speed would be 5.2 m/s.', 'Impuls: 1000·v_A = 2500·6 → v_A = 15 m/s = 54 km/h. Bei 13 m/s wären es 5,2 m/s.'],
        ['Duran bir aracın momentumu vardır, bu yüzden Gül yalan söylüyor.', 'A stopped car has momentum, so Gül is lying.', 'Ein stehendes Auto hat Impuls, also lügt Gül.'],
        ['Uzun anahtar torku azaltır.', 'A longer wrench reduces torque.', 'Ein langer Schlüssel verringert das Drehmoment.'],
      ],
      outro: ['Momentum yalan söylemez: Kaan 54 km/h ile gidiyordu, yani sınırı aşmıştı.', 'Momentum doesn’t lie: Kaan was going 54 km/h – over the limit.', 'Der Impuls lügt nicht: Kaan fuhr 54 km/h – zu schnell.'],
    },
    quantum: {
      scene: 'lab', who: 'kuark',
      intro: [['Kuantum Kalesi’nin güneş paneli fabrikasına sahte bir “uzman” sızdı. Üç kişiden birinin modern fizik bilgisi uydurma.', 'A fake “expert” sneaked into the Quantum Castle’s solar-panel factory. One of three people invents modern physics.', 'Ein falscher „Experte“ hat sich in die Solarfabrik geschlichen. Einer von dreien erfindet moderne Physik.']],
      clues: [
        CL('💡', ['Deney notu', 'Lab note', 'Laborzettel'], ['Kırmızı ışık, ne kadar parlak olursa olsun çinko levhadan elektron koparamadı. Morötesi ışık hemen kopardı.', 'Red light, however bright, ejected no electrons from zinc. Ultraviolet did at once.', 'Rotes Licht, egal wie hell, löste keine Elektronen aus Zink. UV sofort.']),
        CL('⚛️', ['Ders kitabı', 'Textbook', 'Lehrbuch'], ['Foton enerjisi E = h·f. Elektron kopması için E ≥ eşik enerjisi (bağlanma enerjisi) olmalı.', 'Photon energy E = h·f. Emission needs E ≥ threshold (work function).', 'Photonenenergie E = h·f. Auslösung braucht E ≥ Austrittsarbeit.']),
        CL('🧊', ['Soğutucu', 'Cryostat', 'Kryostat'], ['Süperiletken kablo −196 °C’de dirençsiz akım taşıyor.', 'A superconducting cable carries current without resistance at −196 °C.', 'Ein Supraleiter leitet bei −196 °C ohne Widerstand.']),
      ],
      suspects: [
        S('Dr. Nehir', '👩‍🔬', ['Nükleer fizikçi', 'Nuclear physicist', 'Kernphysikerin'], ['Fisyonda ağır bir çekirdek bölünür; füzyonda hafif çekirdekler birleşir. İkisinde de enerji açığa çıkar.', 'In fission a heavy nucleus splits; in fusion light nuclei join. Both release energy.', 'Bei Spaltung zerfällt ein schwerer Kern, bei Fusion verschmelzen leichte. Beide setzen Energie frei.']),
        S('Arda', '👨‍💻', ['Malzeme mühendisi', 'Materials engineer', 'Materialingenieur'], ['Süperiletkenler kritik sıcaklığın altında sıfır dirençle akım iletir.', 'Below their critical temperature, superconductors carry current with zero resistance.', 'Unterhalb der Sprungtemperatur leiten Supraleiter widerstandsfrei.']),
        S('Kenan', '🕴️', ['“Fotoelektrik uzmanı”', '“Photoelectric expert”', '„Photoeffekt-Experte“'], ['Kırmızı ışığın şiddetini yeterince artırırsam eşik frekansın altında da elektron koparırım.', 'If I make red light bright enough, I can eject electrons even below the threshold frequency.', 'Wenn rotes Licht hell genug ist, löse ich auch unter der Grenzfrequenz Elektronen aus.'], true),
      ],
      reasons: [
        ['Kopma, tek bir fotonun enerjisine (h·f) bağlıdır; şiddet yalnızca foton sayısını artırır. Eşik altında elektron kopmaz.', 'Emission depends on a single photon’s energy (h·f); intensity only adds more photons. Below threshold, no electrons.', 'Es zählt die Energie eines Photons (h·f); die Intensität erhöht nur die Anzahl. Unter der Grenze keine Elektronen.'],
        ['Füzyonda enerji açığa çıkmaz.', 'Fusion releases no energy.', 'Fusion setzt keine Energie frei.'],
        ['Süperiletkenlerin direnci çok büyüktür.', 'Superconductors have a very high resistance.', 'Supraleiter haben sehr großen Widerstand.'],
      ],
      outro: ['Kenan sahteydi. Einstein’ın 1905’te açıkladığı gibi: ışık foton paketleri hâlinde gelir ve her foton E = h·f taşır.', 'Kenan was a fake. As Einstein explained in 1905, light comes in photons, each carrying E = h·f.', 'Kenan war ein Schwindler. Wie Einstein 1905 erklärte: Licht kommt in Photonen mit E = h·f.'],
    },
  };

  /* ---------- 15 ÜNİTE / MAHALLE ---------- */
  const M = (o) => o;
  IV.UNITS = [
    { id: 'u9_1', grade: 9, name: ['Fizik ve Kariyer', 'Physics & Careers', 'Physik & Berufe'], place: ['Bilim Müzesi', 'Science Museum', 'Wissenschaftsmuseum'], icon: '🏛️', color: '#8A5A2B', who: 'rehber', track: 'minuet', outcomes: ['FİZ.9.1.1', 'FİZ.9.1.2', 'FİZ.9.1.3', 'FİZ.9.1.4'],
      missions: [M({ id: 'u9_1m', type: 'detective', main: true, icon: '🔭', title: ['Kayıp Teleskop Merceği', 'The Missing Telescope Lens', 'Die verschwundene Teleskoplinse'], data: { case: 'museum' } }),
        M({ id: 'u9_1s', type: 'chase', icon: '🏃', title: ['Müze Kaçağı', 'Museum Runaway', 'Flucht aus dem Museum'], data: { pack: 'career', env: 'park' } })] },
    { id: 'u9_2', grade: 9, name: ['Kuvvet ve Hareket', 'Force & Motion', 'Kraft & Bewegung'], place: ['Hız Parkı', 'Speed Park', 'Tempo-Park'], icon: '🛹', color: '#D93F45', who: 'hiz', track: 'mountain', outcomes: ['FİZ.9.2.1', 'FİZ.9.2.2', 'FİZ.9.2.3', 'FİZ.9.2.4', 'FİZ.9.2.5', 'FİZ.9.2.6', 'FİZ.9.2.7'],
      missions: [M({ id: 'u9_2m', type: 'chase', main: true, icon: '🛹', title: ['Kaykaylı Hırsız', 'The Skateboard Thief', 'Der Skateboard-Dieb'], data: { pack: 'force9', env: 'city' } }),
        M({ id: 'u9_2s', type: 'lab', icon: '📦', title: ['Rüzgârlı Kargo', 'Windy Cargo', 'Windige Fracht'], data: { exp: 'vector' } })] },
    { id: 'u9_3', grade: 9, name: ['Akışkanlar', 'Fluids', 'Fluide'], place: ['Liman', 'Harbour', 'Hafen'], icon: '⚓', color: '#2F7BD6', who: 'derin', track: 'nacht', outcomes: ['FİZ.9.3.1', 'FİZ.9.3.2', 'FİZ.9.3.3', 'FİZ.9.3.4', 'FİZ.9.3.5', 'FİZ.9.3.6', 'FİZ.9.3.7'],
      missions: [M({ id: 'u9_3m', type: 'lab', main: true, icon: '🦪', title: ['Mercan Mağarası', 'Coral Cave', 'Korallenhöhle'], data: { exp: 'ballast' } }),
        M({ id: 'u9_3s', type: 'lab', icon: '🛟', title: ['Batan–Yüzen Kargo', 'Sink-or-Float Cargo', 'Sinken oder Schwimmen'], data: { exp: 'floatsink' } })] },
    { id: 'u9_4', grade: 9, name: ['Isı ve Sıcaklık', 'Heat & Temperature', 'Wärme & Temperatur'], place: ['Çay Bahçesi', 'Tea Garden', 'Teegarten'], icon: '🫖', color: '#E8760A', who: 'kalori', track: 'nacht', outcomes: ['FİZ.9.4.1', 'FİZ.9.4.2', 'FİZ.9.4.3', 'FİZ.9.4.4', 'FİZ.9.4.5', 'FİZ.9.4.6'],
      missions: [M({ id: 'u9_4m', type: 'lab', main: true, icon: '🍵', title: ['Çay Ocağı Telaşı', 'Tea House Rush', 'Teestuben-Trubel'], data: { exp: 'tea' } }),
        M({ id: 'u9_4s', type: 'chase', icon: '🧉', title: ['Termos Hırsızı', 'The Thermos Thief', 'Der Thermoskannen-Dieb'], data: { pack: 'heat9', env: 'park' } })] },
    { id: 'u10_1', grade: 10, name: ['Hareket ve Grafikler', 'Motion & Graphs', 'Bewegung & Graphen'], place: ['Otoyol', 'Motorway', 'Autobahn'], icon: '🛣️', color: '#6A4BD6', who: 'hiz', track: 'elise', outcomes: ['FİZ.10.1.1', 'FİZ.10.1.2', 'FİZ.10.1.3'],
      missions: [M({ id: 'u10_1m', type: 'chase', main: true, icon: '🚓', title: ['Radar Kaçağı', 'The Radar Runner', 'Der Radarflüchtling'], data: { pack: 'motion10', env: 'highway' } }),
        M({ id: 'u10_1s', type: 'lab', icon: '🎯', title: ['Vektör Arena', 'Vector Arena', 'Vektor-Arena'], data: { exp: 'arena' } })] },
    { id: 'u10_2', grade: 10, name: ['İş, Enerji ve Güç', 'Work, Energy & Power', 'Arbeit, Energie & Leistung'], place: ['Enerji Santrali', 'Power Plant', 'Kraftwerk'], icon: '🏭', color: '#21985A', who: 'watt', track: 'ode', outcomes: ['FİZ.10.2.1', 'FİZ.10.2.2', 'FİZ.10.2.3', 'FİZ.10.2.4', 'FİZ.10.2.5'],
      missions: [M({ id: 'u10_2m', type: 'lab', main: true, icon: '🔋', title: ['Enerji Zinciri', 'Energy Chain', 'Energiekette'], data: { exp: 'energy' } }),
        M({ id: 'u10_2s', type: 'lab', icon: '🚒', title: ['İtfaiye Pompası', 'Fire Pump', 'Feuerwehrpumpe'], data: { exp: 'pump' } })] },
    { id: 'u10_3', grade: 10, name: ['Elektrik', 'Electricity', 'Elektrizität'], place: ['Elektrik Atölyesi', 'Electric Workshop', 'Elektrowerkstatt'], icon: '💡', color: '#C79A00', who: 'volt', track: 'prelude', outcomes: ['FİZ.10.3.1', 'FİZ.10.3.2', 'FİZ.10.3.3', 'FİZ.10.3.4', 'FİZ.10.3.5', 'FİZ.10.3.6', 'FİZ.10.3.7'],
      missions: [M({ id: 'u10_3m', type: 'lab', main: true, icon: '💡', title: ['Karanlık Sokaklar', 'Dark Streets', 'Dunkle Straßen'], data: { exp: 'circuit' } }),
        M({ id: 'u10_3s', type: 'chase', icon: '⚡', title: ['Kısa Devre Kaçağı', 'The Short-Circuit Runner', 'Der Kurzschluss-Flüchtling'], data: { pack: 'circuit10', env: 'night' } })] },
    { id: 'u10_4', grade: 10, name: ['Dalgalar', 'Waves', 'Wellen'], place: ['Deprem İstasyonu', 'Seismic Station', 'Erdbebenwarte'], icon: '🌐', color: '#0E7490', who: 'dalga', track: 'minuet', outcomes: ['FİZ.10.4.1', 'FİZ.10.4.2', 'FİZ.10.4.3', 'FİZ.10.4.4', 'FİZ.10.4.5', 'FİZ.10.4.6', 'FİZ.10.4.7'],
      missions: [M({ id: 'u10_4m', type: 'lab', main: true, icon: '📍', title: ['Merkez Üssü Avı', 'Epicentre Hunt', 'Epizentrum-Jagd'], data: { exp: 'quake' } }),
        M({ id: 'u10_4s', type: 'lab', icon: '🏄', title: ['Dalga Sörfü', 'Wave Surf', 'Wellensurfen'], data: { exp: 'wave' } })] },
    { id: 'u11_1', grade: 11, name: ['Newton ve Atışlar', 'Newton & Projectiles', 'Newton & Würfe'], place: ['Fırlatma Üssü', 'Launch Base', 'Startbasis'], icon: '🚀', color: '#D93F45', who: 'hiz', track: 'mountain', outcomes: ['FİZ.11.1.1', 'FİZ.11.1.2', 'FİZ.11.1.3', 'FİZ.11.1.4', 'FİZ.11.1.5', 'FİZ.11.1.6', 'FİZ.11.1.7', 'FİZ.11.1.8', 'FİZ.11.1.9', 'FİZ.11.1.10'],
      missions: [M({ id: 'u11_1m', type: 'chase', main: true, icon: '🧊', title: ['Buzlu Köprü Takibi', 'Chase on the Icy Bridge', 'Jagd auf der Eisbrücke'], data: { pack: 'newton11', env: 'snow' } }),
        M({ id: 'u11_1s', type: 'lab', icon: '🪨', title: ['Mancınık Kuşatması', 'Catapult Siege', 'Schleuder-Belagerung'], data: { exp: 'projectile' } })] },
    { id: 'u11_2', grade: 11, name: ['Elektrik ve Manyetizma', 'Electricity & Magnetism', 'Elektrizität & Magnetismus'], place: ['Manyetik Hurdalık', 'Magnet Scrapyard', 'Magnet-Schrottplatz'], icon: '🧲', color: '#7C5CBF', who: 'akim', track: 'prelude', outcomes: ['FİZ.11.2.1', 'FİZ.11.2.2', 'FİZ.11.2.5', 'FİZ.11.2.6', 'FİZ.11.2.7', 'FİZ.11.2.10', 'FİZ.11.2.11', 'FİZ.11.2.12', 'FİZ.11.2.13'],
      missions: [M({ id: 'u11_2m', type: 'lab', main: true, icon: '🧲', title: ['Hurdalık Vinci', 'Scrapyard Crane', 'Schrottplatz-Kran'], data: { exp: 'magnet' } }),
        M({ id: 'u11_2s', type: 'lab', icon: '🔌', title: ['Trafo Bulmacası', 'Transformer Puzzle', 'Trafo-Rätsel'], data: { exp: 'trafo' } })] },
    { id: 'u11_3', grade: 11, name: ['Optik', 'Optics', 'Optik'], place: ['Işık Sarayı', 'Palace of Light', 'Lichtpalast'], icon: '🔦', color: '#D2468A', who: 'isik', track: 'elise', outcomes: ['FİZ.11.3.1', 'FİZ.11.3.2', 'FİZ.11.3.3', 'FİZ.11.3.5', 'FİZ.11.3.6', 'FİZ.11.3.7', 'FİZ.11.3.8', 'FİZ.11.3.9', 'FİZ.11.3.10'],
      missions: [M({ id: 'u11_3m', type: 'lab', main: true, icon: '📸', title: ['Fotoğraf Safarisi', 'Photo Safari', 'Fotosafari'], data: { exp: 'lens' } }),
        M({ id: 'u11_3s', type: 'chase', icon: '🪞', title: ['Ayna Labirenti', 'The Mirror Maze', 'Das Spiegellabyrinth'], data: { pack: 'optics11', env: 'night' } })] },
    { id: 'u12_1', grade: 12, name: ['Tork ve Momentum', 'Torque & Momentum', 'Drehmoment & Impuls'], place: ['Kaza Kavşağı', 'Crash Junction', 'Unfallkreuzung'], icon: '🚦', color: '#24364A', who: 'komiser', track: 'minuet', outcomes: ['FİZ.12.1.1', 'FİZ.12.1.2', 'FİZ.12.1.3', 'FİZ.12.1.4'],
      missions: [M({ id: 'u12_1m', type: 'detective', main: true, icon: '💥', title: ['Kavşakta Çarpışma', 'Collision at the Junction', 'Zusammenstoß an der Kreuzung'], data: { case: 'crash' } }),
        M({ id: 'u12_1s', type: 'lab', icon: '⚖️', title: ['Tahterevalli Kulesi', 'Seesaw Tower', 'Wippen-Turm'], data: { exp: 'seesaw' } })] },
    { id: 'u12_2', grade: 12, name: ['Yay ve Verim', 'Springs & Efficiency', 'Federn & Wirkungsgrad'], place: ['Mucit Atölyesi', 'Inventor’s Workshop', 'Erfinderwerkstatt'], icon: '🌀', color: '#E05297', who: 'mila', track: 'nacht', outcomes: ['FİZ.12.2.1', 'FİZ.12.2.2', 'FİZ.12.2.3', 'FİZ.12.2.4', 'FİZ.12.2.5', 'FİZ.12.2.6'],
      missions: [M({ id: 'u12_2m', type: 'lab', main: true, icon: '🦘', title: ['Yaylı Zıplayıcı', 'Spring Jumper', 'Federspringer'], data: { exp: 'spring' } }),
        M({ id: 'u12_2s', type: 'chase', icon: '🔋', title: ['Verim Yarışı', 'The Efficiency Race', 'Das Wirkungsgrad-Rennen'], data: { pack: 'spring12', env: 'city' } })] },
    { id: 'u12_3', grade: 12, name: ['Girişim ve Spektrum', 'Interference & Spectrum', 'Interferenz & Spektrum'], place: ['Gökkuşağı Laboratuvarı', 'Rainbow Lab', 'Regenbogenlabor'], icon: '🌈', color: '#0E9384', who: 'isik', track: 'elise', outcomes: ['FİZ.12.3.1', 'FİZ.12.3.2', 'FİZ.12.3.3', 'FİZ.12.3.4', 'FİZ.12.3.5', 'FİZ.12.3.6', 'FİZ.12.3.7'],
      missions: [M({ id: 'u12_3m', type: 'chase', main: true, icon: '📡', title: ['Spektrum Kaçağı', 'The Spectrum Runner', 'Der Spektrum-Flüchtling'], data: { pack: 'waves12', env: 'space' } }),
        M({ id: 'u12_3s', type: 'lab', icon: '🔐', title: ['Lazer Kasası', 'Laser Vault', 'Laser-Tresor'], data: { exp: 'slit' } })] },
    { id: 'u12_4', grade: 12, name: ['Madde ve Doğası', 'Matter & Its Nature', 'Materie & ihre Natur'], place: ['Kuantum Kalesi', 'Quantum Castle', 'Quantenburg'], icon: '⚛️', color: '#3B4BC8', who: 'kuark', track: 'prelude', outcomes: ['FİZ.12.4.1', 'FİZ.12.4.2', 'FİZ.12.4.3', 'FİZ.12.4.4', 'FİZ.12.4.5', 'FİZ.12.4.6', 'FİZ.12.4.7', 'FİZ.12.4.8'],
      missions: [M({ id: 'u12_4m', type: 'lab', main: true, icon: '🔫', title: ['Foton Avcısı', 'Photon Hunter', 'Photonenjäger'], data: { exp: 'photo' } }),
        M({ id: 'u12_4s', type: 'detective', icon: '🕴️', title: ['Kuantum Sahtekârı', 'The Quantum Impostor', 'Der Quanten-Hochstapler'], data: { case: 'quantum' } })] },
  ];
  IV.FINAL = { id: 'final', type: 'chase', main: true, icon: '🦹', title: ['Dr. Entropi’nin Kaçışı', 'Dr. Entropy’s Escape', 'Dr. Entropies Flucht'], data: { pack: 'ALL', env: 'space', final: true } };
  IV.FINAL_NEED = 10;

  // her ünitenin ana görevinin hikâye konuşmaları (giriş/çıkış)
  IV.UNITS.forEach((u) => { u.missions.forEach((m) => { m.unit = u.id; }); });
  IV.unitOf = (mid) => IV.UNITS.find((u) => u.missions.some((m) => m.id === mid));
  IV.missionById = (mid) => (mid === 'final' ? IV.FINAL : IV.UNITS.flatMap((u) => u.missions).find((m) => m.id === mid));

  IV.INTRO_LINES = (u, m) => {
    const ch = u.who;
    if (m.main) return [
      { who: ch, text: [`Hoş geldin – ${u.place[0]}! Dr. Entropi buraya bir Bilgi Kristali saklamış.`, `Welcome – ${u.place[1]}! Dr. Entropy hid a Knowledge Crystal here.`, `Willkommen – ${u.place[2]}! Dr. Entropie hat hier einen Wissenskristall versteckt.`] },
      { who: 'entropi', text: ['Kristali almak için fizik bilmen gerek. Bakalım ne kadar biliyorsun!', 'To get the crystal you’ll need physics. Let’s see what you know!', 'Für den Kristall brauchst du Physik. Mal sehen, was du kannst!'] },
    ];
    return [{ who: ch, text: ['Bir işim var, yardım eder misin? Ödülü iyidir!', 'I have a job – can you help? The reward is good!', 'Ich habe eine Aufgabe – hilfst du mir? Die Belohnung lohnt sich!'] }];
  };
})();
