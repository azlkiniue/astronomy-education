const EclipsingBinaryStrings = Next.strings({
  en: {
    title: "Eclipsing Binary Simulator",
    star1: { name: "Star 1", help: "Its values show here while it is closed." }, star2: { name: "Star 2", help: "Its values show here while it is closed." }, dot1: { name: "1" }, dot2: { name: "2" }, moment: { name: "" },
    preset: { name: "Preset", help: "Ready-made pairs. Each one shows one idea.", options: { none: "Your own settings", equal: "Equal stars", total: "Total eclipse", uneven: "Uneven depths", oval: "Oval orbit", kpaql: "KP Aql", ewori: "EW Ori" } },
    m1: { name: "Mass" }, m2: { name: "Mass" }, r1: { name: "Radius", help: "A bigger star covers more, and for longer." }, r2: { name: "Radius" }, t1: { name: "Temperature" }, t2: { name: "Temperature" },
    system: { name: "System", help: "The orbit itself." }, a: { name: "Separation" }, e: { name: "Eccentricity" }, lon: { name: "Longitude" }, inc: { name: "Inclination", help: "The tilt of the orbit. At 90° you see it edge-on." },
    eclipse: "eclipse", phase: { name: "Phase", is: "Phase {x}", help: "One trip round the orbit, from 0 to 1." }, speed: { name: "Animation speed" }, paths: { name: "Orbital paths" }, picture: { name: "Animation and view" },
    second: { name: "Light curve", help: "How bright the pair looks together." }, third: { name: "HR diagram" }, flux: "Normalized visual flux", period: "System period", days: "{x} days", l1: "Luminosity, star 1", l2: "Luminosity, star 2", about: "<p>Two stars orbit their common centre of mass and take turns covering each other.</p>"
  },
  id: {
    title: "Simulator Biner Gerhana",
    star1: { name: "Bintang 1", help: "Nilainya tampak di sini selama tertutup." }, star2: { name: "Bintang 2", help: "Nilainya tampak di sini selama tertutup." }, dot1: { name: "1" }, dot2: { name: "2" }, moment: { name: "" },
    preset: { name: "Pilihan siap pakai", help: "Pasangan siap pakai. Setiap pasangan menunjukkan satu gagasan.", options: { none: "Atur sendiri", equal: "Bintang kembar", total: "Gerhana total", uneven: "Kedalaman berbeda", oval: "Orbit lonjong", kpaql: "KP Aql", ewori: "EW Ori" } },
    m1: { name: "Massa" }, m2: { name: "Massa" }, r1: { name: "Jari-jari", help: "Bintang yang lebih besar menutupi lebih banyak dan lebih lama." }, r2: { name: "Jari-jari" }, t1: { name: "Suhu" }, t2: { name: "Suhu" },
    system: { name: "Sistem", help: "Orbitnya sendiri." }, a: { name: "Jarak pisah" }, e: { name: "Eksentrisitas" }, lon: { name: "Bujur" }, inc: { name: "Inklinasi", help: "Kemiringan orbit. Pada 90° Anda melihatnya dari samping." },
    eclipse: "gerhana", phase: { name: "Fase", is: "Fase {x}", help: "Satu putaran orbit, dari 0 sampai 1." }, speed: { name: "Kecepatan animasi" }, paths: { name: "Lintasan orbit" }, picture: { name: "Animasi dan tampilan" },
    second: { name: "Kurva cahaya", help: "Seberapa terang pasangan ini bila dilihat bersama." }, third: { name: "Diagram HR" }, flux: "Fluks visual ternormalisasi", period: "Periode sistem", days: "{x} hari", l1: "Luminositas, bintang 1", l2: "Luminositas, bintang 2", about: "<p>Dua bintang mengitari pusat massa bersama dan bergantian saling menutupi.</p>"
  }
});
