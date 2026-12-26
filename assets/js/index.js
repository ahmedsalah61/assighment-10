let apodApi = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
let launchesApi =
  "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
let planetsApi = "https://solar-system-opendata-proxy.vercel.app/api/planets";

let planetOrder = [
  "Mercury",
  "Venus",
  "Earth",
  "Mars",
  "Jupiter",
  "Saturn",
  "Uranus",
  "Neptune",
];

let planetPics = {
  Mercury: "./assets/images/mercury.png",
  Venus: "./assets/images/venus.png",
  Earth: "./assets/images/earth.png",
  Mars: "./assets/images/mars.png",
  Jupiter: "./assets/images/jupiter.png",
  Saturn: "./assets/images/saturn.png",
  Uranus: "./assets/images/uranus.png",
  Neptune: "./assets/images/neptune.png",
};

let planetColors = {
  Mercury: "#eab308",
  Venus: "#f97316",
  Earth: "#3b82f6",
  Mars: "#ef4444",
  Jupiter: "#fb923c",
  Saturn: "#facc15",
  Uranus: "#06b6d4",
  Neptune: "#2563eb",
};

let statusColors = {
  Go: "bg-green-500/20 text-green-400",
  Success: "bg-green-500/20 text-green-400",
  TBD: "bg-yellow-500/20 text-yellow-400",
  TBC: "bg-yellow-500/20 text-yellow-400",
  Hold: "bg-red-500/20 text-red-400",
  Failure: "bg-red-500/20 text-red-400",
};

let typeColors = {
  Terrestrial: "bg-orange-500/50 text-orange-200",
  "Gas Giant": "bg-purple-500/50 text-purple-200",
  "Ice Giant": "bg-blue-500/50 text-blue-200",
};

let months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

let auKm = 149597870.7;

let hdUrlHalia = "";
let tareekhElYom = "";

function roundVal(num, dig) {
  let k = 10 ** dig;
  return Math.round(num * k) / k;
}

function fmtNum(num, dig) {
  if (typeof num !== "number" || Number.isNaN(num)) {
    return "0";
  }
  return roundVal(num, dig).toFixed(dig);
}

function fmtComma(num) {
  if (typeof num !== "number" || Number.isNaN(num)) {
    return "0";
  }
  return Math.round(num).toLocaleString("en-US");
}

function planetSlug(name) {
  if (name === "Mercury") return "mercury";
  if (name === "Venus") return "venus";
  if (name === "Earth") return "earth";
  if (name === "Mars") return "mars";
  if (name === "Jupiter") return "jupiter";
  if (name === "Saturn") return "saturn";
  if (name === "Uranus") return "uranus";
  return "neptune";
}

function getStatusStyle(st) {
  return statusColors[st] || "bg-blue-500/20 text-blue-400";
}

function getPlanetType(name) {
  if (name === "Jupiter" || name === "Saturn") return "Gas Giant";
  if (name === "Uranus" || name === "Neptune") return "Ice Giant";
  return "Terrestrial";
}

function getTypeStyle(t) {
  return typeColors[t] || typeColors["Ice Giant"];
}

function parseMonth(m) {
  let x = Number(m);
  if (x >= 1 && x <= 12) {
    return x;
  }
  return 1;
}

function zabatDate(val) {
  if (val === null || val === undefined || val === "") {
    return "TBD";
  }
  let raw = "" + val;
  let dayPart = raw.split("T")[0];
  let parts = dayPart.split("-");
  if (parts.length < 3) {
    return raw;
  }

  let mIdx = parseMonth(parts[1]);
  let day = parts[2];
  if (day.length === 2 && day[0] === "0") {
    day = day.substring(1);
  }

  return months[mIdx - 1] + " " + day + ", " + parts[0];
}

function zabatTime(val) {
  if (val === null || val === undefined || val === "") {
    return "TBD";
  }
  let raw = "" + val;
  let parts = raw.split("T");
  if (parts.length < 2) {
    return raw;
  }

  let clock = parts[1];
  if (clock.length < 5) {
    return clock;
  }

  let hr = Number(clock.substring(0, 2));
  let min = clock.substring(3, 5);
  let ampm = "AM";

  if (hr >= 12) {
    ampm = "PM";
  }
  if (hr > 12) {
    hr = hr - 12;
  }
  if (hr === 0) {
    hr = 12;
  }

  let hrTxt = "" + hr;
  if (hrTxt.length < 2) {
    hrTxt = "0" + hrTxt;
  }

  return hrTxt + ":" + min + " " + ampm + " UTC";
}

function fmtOrbit(days) {
  if (days > 1000) {
    return fmtNum(days / 365.25, 1) + " years";
  }
  return fmtNum(days, 0) + " days";
}

function openTab(secId) {
  let secs = document.querySelectorAll(".app-section");
  for (let i = 0; i < secs.length; i++) {
    if (secs[i].id === secId) {
      secs[i].classList.remove("hidden");
    } else {
      secs[i].classList.add("hidden");
    }
  }

  let links = document.querySelectorAll(".nav-link");
  for (let i = 0; i < links.length; i++) {
    links[i].classList.remove("bg-blue-500/10");
    links[i].classList.remove("text-blue-400");
    links[i].classList.add("text-slate-300");

    if (links[i].getAttribute("data-section") === secId) {
      links[i].classList.remove("text-slate-300");
      links[i].classList.add("bg-blue-500/10");
      links[i].classList.add("text-blue-400");
    }
  }
}

function makeApodUrl(dayStr) {
  if (!dayStr) {
    return apodApi;
  }
  let parts = dayStr.split("-");
  let yr = Number(parts[0]) - 2000;
  return apodApi + "/" + yr + parts[1] + parts[2];
}

async function gebApod(dayStr = "") {
  let loader = document.getElementById("apod-loading");
  let img = document.getElementById("apod-image");
  let url = makeApodUrl(dayStr);
  let failed = false;

  loader.innerHTML = `
    <i class="fas fa-spinner fa-spin text-4xl text-blue-400 mb-4"></i>
    <p class="text-slate-400">Loading today's image...</p>
  `;
  img.classList.add("hidden");
  loader.classList.remove("hidden");

  try {
    let res = await fetch(url);
    if (!res.ok) {
      throw new Error("error apod " + res.status);
    }

    let data = await res.json();
    if (!dayStr && Array.isArray(data)) {
      data = data[0];
      setApodDate(data.date);
    }

    warriApod(data);
  } catch (err) {
    failed = true;
    console.log(err.message);
    loader.innerHTML = `
      <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
      <p class="text-slate-400">Failed to load today's image</p>
      <p class="text-slate-500 text-sm mt-2">${err.message}</p>
    `;
  } finally {
    if (!failed) {
      loader.classList.add("hidden");
    }
  }
}

function warriApod(data) {
  let img = document.getElementById("apod-image");
  let creditEl = document.getElementById("apod-copyright");
  let dateLabel = zabatDate(data.date);
  let mediaLabel = data.media_type === "image" ? "Image" : "Video";

  document.getElementById("apod-date").textContent =
    "Astronomy Picture of the Day - " + dateLabel;
  document.getElementById("apod-date-detail").innerHTML =
    '<i class="far fa-calendar mr-2"></i>' + dateLabel;
  document.getElementById("apod-date-info").textContent = dateLabel;
  document.getElementById("apod-title").textContent = data.title;

  let desc = data.explanation || "";
  let cleanDesc = desc.split("<strong>Explanation:</strong>").join("").trim();
  document.getElementById("apod-explanation").innerHTML = cleanDesc;
  document.getElementById("apod-media-type").textContent = mediaLabel;

  let owner = data.credit || data.copyright;
  if (owner) {
    creditEl.innerHTML = '<i class="fas fa-copyright mr-1"></i>' + owner;
    creditEl.classList.remove("hidden");
  } else {
    creditEl.classList.add("hidden");
  }

  if (data.hdurl) {
    img.src = data.hdurl;
    img.alt = data.title;
    hdUrlHalia = data.hdurl;
  } else {
    img.src = "./assets/images/placeholder.webp";
    img.alt = data.title;
    hdUrlHalia = "";
  }

  img.classList.remove("hidden");
}

function pickLaunchImg(item) {
  let url = "";
  if (item.image && item.image.image_url) {
    url = item.image.image_url;
  }
  if (
    url === "" &&
    item.rocket &&
    item.rocket.configuration &&
    item.rocket.configuration.image_url
  ) {
    url = item.rocket.configuration.image_url;
  }
  return url;
}

async function gebLaunches() {
  let featuredBox = document.getElementById("featured-launch");
  let gridBox = document.getElementById("launches-grid");

  try {
    let res = await fetch(launchesApi);
    if (!res.ok) {
      throw new Error("error launches " + res.status);
    }

    let data = await res.json();
    let list = data.results || [];
    warriFeaturedLaunch(list);
    warriLaunchesGrid(list);
  } catch (err) {
    console.log(err.message);
    featuredBox.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-triangle text-red-400 text-5xl mb-4"></i>
        <p class="text-slate-400 text-lg">Failed to load launches data</p>
        <p class="text-slate-500 text-sm mt-2">${err.message}</p>
      </div>
    `;
    gridBox.innerHTML = "";
  }
}

function warriFeaturedLaunch(list) {
  let box = document.getElementById("featured-launch");
  let item = list[0];
  if (!item) {
    box.innerHTML = "";
    return;
  }

  let st = item.status ? item.status.abbrev : "TBD";
  let provider = item.launch_service_provider
    ? item.launch_service_provider.name
    : "";
  let rocket = item.rocket ? item.rocket.configuration.name : "";
  let loc = item.pad ? item.pad.location.name : "";
  let country = item.pad && item.pad.country ? item.pad.country.name : "";
  let desc =
    item.mission && item.mission.description
      ? item.mission.description
      : "No mission description available.";
  let imgUrl = pickLaunchImg(item);

  let imgHtml = "";
  if (imgUrl !== "") {
    imgHtml = `<img src="${imgUrl}" alt="${item.name}" class="w-full h-full object-cover" />`;
  } else {
    imgHtml = `<div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800">
         <i class="fas fa-rocket text-9xl text-slate-700/50"></i>
       </div>`;
  }

  box.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i>
                Featured Launch
              </span>
              <span class="px-4 py-1.5 ${getStatusStyle(st)} rounded-full text-sm font-semibold">${st}</span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${item.name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${provider}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${rocket}</span>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i>
                  Launch Date
                </p>
                <p class="font-semibold">${zabatDate(item.net)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i>
                  Launch Time
                </p>
                <p class="font-semibold">${zabatTime(item.net)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i>
                  Location
                </p>
                <p class="font-semibold text-sm">${loc}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i>
                  Country
                </p>
                <p class="font-semibold">${country}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">${desc}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i>
              View Full Details
            </button>
            <div class="icons self-end md:self-center">
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="far fa-heart"></i>
              </button>
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="fas fa-bell"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
            ${imgHtml}
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function warriLaunchesGrid(list) {
  let cards = "";

  for (let i = 1; i < list.length; i++) {
    let item = list[i];
    let st = item.status ? item.status.abbrev : "TBD";
    let provider = item.launch_service_provider
      ? item.launch_service_provider.name
      : "";
    let rocket = item.rocket ? item.rocket.configuration.name : "";
    let loc = item.pad ? item.pad.location.name : "";
    let imgUrl = pickLaunchImg(item);

    let imgHtml = "";
    if (imgUrl !== "") {
      imgHtml = `<img src="${imgUrl}" alt="${item.name}" class="w-full h-full object-cover" />`;
    } else {
      imgHtml = `<i class="fas fa-space-shuttle text-5xl text-slate-700"></i>`;
    }

    cards += `
      <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
        <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
          ${imgHtml}
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 ${getStatusStyle(st)} backdrop-blur-sm rounded-full text-xs font-semibold">${st}</span>
          </div>
        </div>
        <div class="p-5">
          <div class="mb-3">
            <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${item.name}</h4>
            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-building text-xs"></i>
              ${provider}
            </p>
          </div>
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-calendar text-slate-500 w-4"></i>
              <span class="text-slate-300">${zabatDate(item.net)}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-clock text-slate-500 w-4"></i>
              <span class="text-slate-300">${zabatTime(item.net)}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-rocket text-slate-500 w-4"></i>
              <span class="text-slate-300">${rocket}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
              <span class="text-slate-300 line-clamp-1">${loc}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
            <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
            <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
              <i class="far fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("launches-grid").innerHTML = cards;
  document.getElementById("launches-count").textContent = list.length + " Launches";
  document.getElementById("launches-count-mobile").textContent = list.length;
}

async function gebPlanets() {
  let gridBox = document.getElementById("planets-grid");

  try {
    let res = await fetch(planetsApi);
    if (!res.ok) {
      throw new Error("error planets " + res.status);
    }

    let data = await res.json();
    let bodies = data.bodies || [];
    let onlyPlanets = [];

    for (let i = 0; i < bodies.length; i++) {
      if (bodies[i].isPlanet === true) {
        onlyPlanets.push(bodies[i]);
      }
    }

    let ordered = [];
    for (let i = 0; i < planetOrder.length; i++) {
      for (let j = 0; j < onlyPlanets.length; j++) {
        if (onlyPlanets[j].englishName === planetOrder[i]) {
          ordered.push(onlyPlanets[j]);
        }
      }
    }

    setupPlanetCards(ordered);
    warriTable(ordered);
    if (ordered[2]) {
      warriPlanetDetails(ordered[2]);
    }
  } catch (err) {
    console.log(err.message);
    gridBox.innerHTML = `
      <div class="col-span-full text-center py-8">
        <i class="fas fa-exclamation-triangle text-red-400 text-4xl mb-4"></i>
        <p class="text-slate-400">Failed to load planets data</p>
        <p class="text-slate-500 text-sm mt-2">${err.message}</p>
      </div>
    `;
  }
}

function setupPlanetCards(planets) {
  let cards = document.querySelectorAll(".planet-card");

  for (let i = 0; i < cards.length; i++) {
    let card = cards[i];
    let pid = card.getAttribute("data-planet-id");
    let match = null;

    for (let j = 0; j < planets.length; j++) {
      if (planetSlug(planets[j].englishName) === pid) {
        match = planets[j];
      }
    }

    if (match) {
      let dist = fmtNum(match.semimajorAxis / auKm, 2);
      card.lastElementChild.textContent = dist + " AU";
      card.addEventListener("click", function () {
        warriPlanetDetails(match);
      });
    }
  }
}

function warriPlanetDetails(p) {
  let mass = p.mass;
  let vol = p.vol;
  let moons = p.moons ? p.moons.length : 0;
  let imgSrc = planetPics[p.englishName] || planetPics.Neptune;

  let imgEl = document.getElementById("planet-detail-image");
  imgEl.src = imgSrc;
  imgEl.alt = p.englishName;

  document.getElementById("planet-detail-name").textContent = p.englishName;
  document.getElementById("planet-detail-description").textContent = p.description;
  document.getElementById("planet-distance").textContent =
    fmtNum(p.semimajorAxis / 1000000, 1) + "M km";
  document.getElementById("planet-radius").textContent =
    fmtComma(p.meanRadius) + " km";

  let massEl = document.getElementById("planet-mass");
  if (mass) {
    massEl.innerHTML =
      fmtNum(mass.massValue, 2) +
      " × 10<sup>" +
      mass.massExponent +
      "</sup> kg";
  } else {
    massEl.textContent = "N/A";
  }

  document.getElementById("planet-density").textContent =
    fmtNum(p.density, 2) + " g/cm³";
  document.getElementById("planet-orbital-period").textContent =
    fmtOrbit(p.sideralOrbit);
  document.getElementById("planet-rotation").textContent =
    fmtNum(Math.abs(p.sideralRotation), 1) + " hours";
  document.getElementById("planet-moons").textContent = moons;
  document.getElementById("planet-gravity").textContent =
    fmtNum(p.gravity, 1) + " m/s²";
  document.getElementById("planet-discoverer").textContent =
    p.discoveredBy || "Known since antiquity";
  document.getElementById("planet-discovery-date").textContent =
    p.discoveryDate || "Ancient times";
  document.getElementById("planet-body-type").textContent = p.bodyType;

  let volEl = document.getElementById("planet-volume");
  if (vol) {
    volEl.innerHTML =
      vol.volValue + " × 10<sup>" + vol.volExponent + "</sup> km³";
  } else {
    volEl.textContent = "N/A";
  }

  let massTxt = "N/A";
  if (mass) {
    massTxt =
      fmtNum(mass.massValue, 2) +
      " × 10^" +
      mass.massExponent +
      " kg";
  }

  document.getElementById("planet-facts").innerHTML = `
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Mass: ${massTxt}</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Surface gravity: ${fmtNum(p.gravity, 2)} m/s²</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Density: ${fmtNum(p.density, 4)} g/cm³</span>
    </li>
    <li class="flex items-start">
      <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
      <span class="text-slate-300">Axial tilt: ${fmtNum(p.axialTilt, 2)}°</span>
    </li>
  `;

  document.getElementById("planet-perihelion").textContent =
    fmtNum(p.perihelion / 1000000, 1) + "M km";
  document.getElementById("planet-aphelion").textContent =
    fmtNum(p.aphelion / 1000000, 1) + "M km";
  document.getElementById("planet-eccentricity").textContent =
    fmtNum(p.eccentricity, 4);
  document.getElementById("planet-inclination").textContent =
    fmtNum(p.inclination, 2) + "°";
  document.getElementById("planet-axial-tilt").textContent =
    fmtNum(p.axialTilt, 2) + "°";
  document.getElementById("planet-temp").textContent =
    fmtNum(p.avgTemp - 273.15, 0) + "°C";
  document.getElementById("planet-escape").textContent =
    fmtNum(p.escape / 1000, 1) + " km/s";
}

function warriTable(planets) {
  let earth = planets[2];
  let earthMass = earth.mass.massValue * 10 ** earth.mass.massExponent;
  let rows = "";

  for (let i = 0; i < planets.length; i++) {
    let p = planets[i];
    let pType = getPlanetType(p.englishName);
    let dist = fmtNum(p.semimajorAxis / auKm, 2);
    let diam = fmtComma(p.meanRadius * 2);
    let mass = p.mass.massValue * 10 ** p.mass.massExponent;
    let ratio = fmtNum(mass / earthMass, 3);
    let moons = p.moons ? p.moons.length : 0;
    let color = planetColors[p.englishName] || planetColors.Neptune;

    rows += `
      <tr class="hover:bg-slate-800/30 transition-colors">
        <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
          <div class="flex items-center space-x-2 md:space-x-3">
            <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${color}"></div>
            <span class="font-semibold text-sm md:text-base whitespace-nowrap">${p.englishName}</span>
          </div>
        </td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${dist}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${diam}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${ratio}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${fmtOrbit(p.sideralOrbit)}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moons}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
          <span class="px-2 py-1 rounded text-xs ${getTypeStyle(pType)}">${pType}</span>
        </td>
      </tr>
    `;
  }

  document.getElementById("planet-comparison-tbody").innerHTML = rows;
}

let dateInput = document.getElementById("apod-date-input");
let dateText = dateInput.nextElementSibling;

function setApodDate(val) {
  tareekhElYom = val;
  dateInput.value = val;
  dateInput.max = val;
  dateText.textContent = zabatDate(val);
}

let navLinks = document.querySelectorAll(".nav-link");
for (let i = 0; i < navLinks.length; i++) {
  let link = navLinks[i];
  link.addEventListener("click", function () {
    openTab(link.getAttribute("data-section"));
  });
}

let hdBtn = document.querySelector("#apod-image-container button");
hdBtn.addEventListener("click", function () {
  if (hdUrlHalia !== "") {
    document.getElementById("apod-image").src = hdUrlHalia;
  }
});

dateInput.addEventListener("change", function () {
  dateText.textContent = zabatDate(dateInput.value);
  gebApod(dateInput.value);
});

document.getElementById("load-date-btn").addEventListener("click", function () {
  gebApod(dateInput.value);
});

document.getElementById("today-apod-btn").addEventListener("click", function () {
  if (tareekhElYom !== "") {
    dateInput.value = tareekhElYom;
    dateText.textContent = zabatDate(tareekhElYom);
  }
  gebApod();
});

gebApod();
gebLaunches();
gebPlanets();