// ^ Variables ====================================================================================================
const navLinks = document.querySelectorAll(".nav-link");
const todaySection = document.getElementById("today-in-space");
const launchesSection = document.getElementById("launches");
const planetsSection = document.getElementById("planets");

const apodImage = document.getElementById("apod-image");
const apodTitle = document.getElementById("apod-title");
const apodExplanation = document.getElementById("apod-explanation");
const apodDate = document.getElementById("apod-date");
const apodDateDetail = document.getElementById("apod-date-detail");
const apodDateInfo = document.getElementById("apod-date-info");
const apodMediaType = document.getElementById("apod-media-type");
const apodCopyright = document.getElementById("apod-copyright");

const apodResolution = document.getElementById("apod-resolution");

const dateInput = document.getElementById("apod-date-input");
const loadDateBtn = document.getElementById("load-date-btn");
const todayBtn = document.getElementById("today-apod-btn");

const apodLoading = document.getElementById("apod-loading");

const API = {
  key: "Kgsh9gsOmrzaiXEwta3sqGD9uEMWu1VSoCGeAKab",
  nasa: "https://api.nasa.gov/planetary/apod",
  launches: "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10",
  planets: "https://solar-system-opendata-proxy.vercel.app/api/planets"
};

// ^ Planets Variables ====================================================================================================

const planetsGrid = document.getElementById("planets-grid");
const comparisonBody = document.getElementById("planet-comparison-tbody");

const planetDetailImage = document.getElementById("planet-detail-image");
const planetDetailName = document.getElementById("planet-detail-name");
const planetDetailDescription = document.getElementById("planet-detail-description");

const planetDistance = document.getElementById("planet-distance");
const planetRadius = document.getElementById("planet-radius");
const planetMass = document.getElementById("planet-mass");
const planetDensity = document.getElementById("planet-density");
const planetOrbitalPeriod = document.getElementById("planet-orbital-period");
const planetRotation = document.getElementById("planet-rotation");
const planetMoons = document.getElementById("planet-moons");
const planetGravity = document.getElementById("planet-gravity");

const planetDiscoverer = document.getElementById("planet-discoverer");
const planetDiscoveryDate = document.getElementById("planet-discovery-date");
const planetBodyType = document.getElementById("planet-body-type");
const planetVolume = document.getElementById("planet-volume");

const planetPerihelion = document.getElementById("planet-perihelion");
const planetAphelion = document.getElementById("planet-aphelion");
const planetEccentricity = document.getElementById("planet-eccentricity");
const planetInclination = document.getElementById("planet-inclination");
const planetAxialTilt = document.getElementById("planet-axial-tilt");
const planetTemp = document.getElementById("planet-temp");
const planetEscape = document.getElementById("planet-escape");

let planets = [];


// ^ Routing ====================================================================================================

function navigateTo(tab, push = true) {
  if (push) {
    history.pushState({ tab }, "", `#${tab}`);
  }
  showSection(tab);
}

function updateActiveNav(tab) {
  navLinks.forEach((link) => {
    link.classList.remove("bg-blue-500/10","text-blue-400");

    link.classList.add("text-slate-300","hover:bg-slate-800");

    if (link.dataset.section === tab) {
      link.classList.remove("text-slate-300","hover:bg-slate-800");
      link.classList.add("bg-blue-500/10","text-blue-400");
    }
  });
}

function hideAllSections() {
  todaySection.classList.add("hidden");
  launchesSection.classList.add("hidden");
  planetsSection.classList.add("hidden");
}

function showSection(tab) {
  hideAllSections();

  switch (tab) {
    case "today-in-space":
      todaySection.classList.remove("hidden");
      break;

    case "launches":
      launchesSection.classList.remove("hidden");
      break;

    case "planets":
      planetsSection.classList.remove("hidden");
      break;

    default:
      todaySection.classList.remove("hidden");
  }

  updateActiveNav(tab);
}

function getTabFromPath() {
  const hash = window.location.hash;
  if (hash === "#launches") return "launches";
  if (hash === "#planets") return "planets";
  return "today-in-space";
}

window.addEventListener("popstate", () => {
  showSection(getTabFromPath());
});

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    navigateTo(link.dataset.section);
  });
});

// ^ Today in Space ====================================================================================================

async function getData(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}

function showLoader() {
  apodLoading.classList.remove("hidden");
  apodImage.classList.add("hidden");
}

function hideLoader() {
  apodLoading.classList.add("hidden");
  apodImage.classList.remove("hidden");
}

function displayAPOD(data) {
  apodTitle.textContent = data.title;
  apodExplanation.textContent = data.explanation;
  apodImage.src = data.hdurl || data.url;
  apodDate.textContent = `Astronomy Picture of the Day - ${data.date}`;
  apodDateDetail.innerHTML = `<i class="far fa-calendar mr-2"></i>${data.date}`;
  apodDateInfo.textContent = data.date;
  apodMediaType.textContent = data.media_type.charAt(0).toUpperCase() + data.media_type.slice(1);
  apodCopyright.textContent = data.copyright ? `© ${data.copyright}` : "© NASA";
}

async function getTodayAPOD() {
  showLoader();

  const url = `${API.nasa}?api_key=${API.key}`;
  const data = await getData(url);

  if (!data) {
    hideLoader();
    return;
  }

  displayAPOD(data);

  if (apodImage.complete) {
    hideLoader();
  } else {
    apodImage.onload = hideLoader;
  }
}

async function loadByDate() {
  const selectedDate = dateInput.value;

  if (!selectedDate) {
    alert("Please select a date.");
    return;
  }

  showLoader();

  const url = `${API.nasa}?api_key=${API.key}&date=${selectedDate}`;
  const data = await getData(url);

  if (!data) {
    hideLoader();
    return;
  }

  displayAPOD(data);

  if (apodImage.complete) {
    hideLoader();
  } else {
    apodImage.onload = hideLoader;
  }
}

loadDateBtn.addEventListener("click", loadByDate);

todayBtn.addEventListener("click", () => {
  dateInput.value = "";
  getTodayAPOD();
});

apodImage.style.cursor = "pointer";

apodResolution.addEventListener("click", () => {
    if (apodImage.src) {
        window.open(apodImage.src, "_blank", "noopener,noreferrer");
    }
});

// ^ planets ====================================================================================================

async function getPlanets() {
    const data = await getData(API.planets);
    if (!data) return;
    planets = data.bodies || [];
    const earth = planets.find(
        planet => planet.englishName.toLowerCase() === "earth"
    );
    if (earth) {
        displayPlanetDetails(earth);
    }
    initPlanetCards();
}

function displayPlanetDetails(planet) {
    if (!planet) return;

    planetDetailImage.src = `./assets/images/${planet.englishName.toLowerCase()}.png`;
    planetDetailImage.alt = planet.englishName;

    planetDetailName.textContent = planet.englishName;
    planetDetailDescription.textContent = "No description available.";

    planetDistance.textContent = planet.semimajorAxis
        ? `${planet.semimajorAxis.toLocaleString()} km`
        : "N/A";

    planetRadius.textContent = planet.meanRadius
        ? `${planet.meanRadius.toLocaleString()} km`
        : "N/A";

    planetMass.textContent = planet.mass
        ? `${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`
        : "N/A";

    planetDensity.textContent = planet.density
        ? `${planet.density} g/cm³`
        : "N/A";

    planetOrbitalPeriod.textContent = planet.sideralOrbit
        ? `${planet.sideralOrbit} days`
        : "N/A";

    planetRotation.textContent = planet.sideralRotation
        ? `${planet.sideralRotation} hours`
        : "N/A";

    planetMoons.textContent = planet.moons ? planet.moons.length : 0;

    planetGravity.textContent = planet.gravity
        ? `${planet.gravity} m/s²`
        : "N/A";

    planetDiscoverer.textContent =
        planet.discoveredBy || "Known since antiquity";

    planetDiscoveryDate.textContent =
        planet.discoveryDate || "Ancient";

    planetBodyType.textContent =
        planet.bodyType || "Planet";

    planetVolume.textContent = planet.vol
        ? `${planet.vol.volValue} × 10^${planet.vol.volExponent} km³`
        : "N/A";

    planetPerihelion.textContent = planet.perihelion
        ? `${planet.perihelion.toLocaleString()} km`
        : "N/A";

    planetAphelion.textContent = planet.aphelion
        ? `${planet.aphelion.toLocaleString()} km`
        : "N/A";

    planetEccentricity.textContent =
        planet.eccentricity ?? "N/A";

    planetInclination.textContent =
        planet.inclination != null
            ? `${planet.inclination}°`
            : "N/A";

    planetAxialTilt.textContent =
        planet.axialTilt != null
            ? `${planet.axialTilt}°`
            : "N/A";

    planetTemp.textContent =
        planet.avgTemp != null
            ? `${planet.avgTemp} K`
            : "N/A";

    planetEscape.textContent =
        planet.escape != null
            ? `${planet.escape} m/s`
            : "N/A";
}

function initPlanetCards() {
    const cards = document.querySelectorAll(".planet-card");
    cards.forEach(card => {
        card.addEventListener("click", () => {
            const id = card.dataset.planetId;
            const planet = planets.find(
                p => p.englishName.toLowerCase() === id
            );
            if (planet) {
                displayPlanetDetails(planet);
            }
        });
    });
}

// ^ Launches ====================================================================================================

const featuredLaunch = document.getElementById("featured-launch");
const launchesGrid = document.getElementById("launches-grid");
const STATUS_STYLES = {
  Go: "bg-green-500/90 text-white",
  TBC: "bg-yellow-500/90 text-white",
  TBD: "bg-blue-500/90 text-white",
  Success: "bg-green-500/90 text-white",
  Failure: "bg-red-500/90 text-white",
  Hold: "bg-orange-500/90 text-white",
  "In Flight": "bg-blue-500/90 text-white",
  "Partial Failure": "bg-orange-500/90 text-white",
};

function statusBadgeClasses(status) {
  const key = status?.abbrev || status?.name;
  const colorClasses = STATUS_STYLES[key] || "bg-slate-500/90 text-white";

  return `px-3 py-1 rounded-full text-xs font-semibold ${colorClasses}`;
}

function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

async function getLaunches() {
  const data = await getData(API.launches);

  if (!data || !data.results) return;

  displayFeaturedLaunch(data.results[0]);
  displayLaunches(data.results.slice(1));
}

function displayFeaturedLaunch(launch) {
  clearElement(featuredLaunch);

  const imageUrl = launch.image?.image_url || launch.image?.thumbnail_url;
  const launchDate = new Date(launch.net);

  const card = document.createElement("div");
  card.className =
    "relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all";

  const gradient = document.createElement("div");
  gradient.className =
    "absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity";

  const content = document.createElement("div");
  content.className =
    "relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8";

  const left = document.createElement("div");
  left.className = "flex flex-col justify-between";

  const top = document.createElement("div");

  const badges = document.createElement("div");
  badges.className = "flex items-center gap-3 mb-4";

  const featuredBadge = document.createElement("span");
  featuredBadge.className =
    "px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2";
  featuredBadge.innerHTML = `<i class="fas fa-star"></i> Featured Launch`;

  const status = document.createElement("span");
  status.className = statusBadgeClasses(launch.status);
  status.textContent = launch.status.name;

  badges.append(featuredBadge, status);

  const title = document.createElement("h3");
  title.className = "text-3xl font-bold mb-3 leading-tight";
  title.textContent = launch.name;

  const infoTop = document.createElement("div");
  infoTop.className =
    "flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400";

  infoTop.innerHTML = `
    <div class="flex items-center gap-2">
      <i class="fas fa-building"></i>
      <span>${launch.launch_service_provider.name}</span>
    </div>

    <div class="flex items-center gap-2">
      <i class="fas fa-rocket"></i>
      <span>${launch.rocket.configuration.name}</span>
    </div>
  `;

  const infoGrid = document.createElement("div");
  infoGrid.className = "grid xl:grid-cols-2 gap-4 mb-6";

  infoGrid.innerHTML = `
      <div class="bg-slate-900/50 rounded-xl p-4">
          <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <i class="fas fa-calendar"></i>
              Launch Date
          </p>
          <p class="font-semibold">
              ${launchDate.toLocaleDateString()}
          </p>
      </div>

      <div class="bg-slate-900/50 rounded-xl p-4">
          <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <i class="fas fa-clock"></i>
              Launch Time
          </p>
          <p class="font-semibold">
              ${launchDate.toLocaleTimeString()}
          </p>
      </div>

      <div class="bg-slate-900/50 rounded-xl p-4">
          <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <i class="fas fa-map-marker-alt"></i>
              Location
          </p>
          <p class="font-semibold text-sm">
              ${launch.pad.location.name}
          </p>
      </div>

      <div class="bg-slate-900/50 rounded-xl p-4">
          <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <i class="fas fa-globe"></i>
              Country
          </p>
          <p class="font-semibold">
              ${launch.pad.location.country_code || "N/A"}
          </p>
      </div>
  `;

  const description = document.createElement("p");
  description.className = "text-slate-300 leading-relaxed mb-6";
  description.textContent =
    launch.mission?.description || "No mission description available.";

  top.append(
    badges,
    title,
    infoTop,
    infoGrid,
    description
  );

  const bottom = document.createElement("div");
  bottom.className = "flex flex-col md:flex-row gap-3";

  const detailsBtn = document.createElement("button");
  detailsBtn.className =
    "flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2";

  detailsBtn.innerHTML =
    `<i class="fas fa-info-circle"></i> View Full Details`;

  detailsBtn.onclick = () => window.open(launch.url, "_blank");

  const icons = document.createElement("div");
  icons.className = "icons self-end md:self-center";

  icons.innerHTML = `
      <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
          <i class="far fa-heart"></i>
      </button>

      <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
          <i class="fas fa-bell"></i>
      </button>
  `;

  bottom.append(detailsBtn, icons);

  left.append(top, bottom);

  const right = document.createElement("div");
  right.className = "relative";

  const imageContainer = document.createElement("div");
  imageContainer.className =
    "relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50";

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = launch.name;
    img.className = "w-full h-full object-cover";

    imageContainer.appendChild(img);
  } else {
    imageContainer.innerHTML = `
      <div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800">
        <i class="fas fa-rocket text-9xl text-slate-700/50"></i>
      </div>
    `;
  }

  const overlay = document.createElement("div");
  overlay.className =
    "absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent";

  imageContainer.appendChild(overlay);

  right.appendChild(imageContainer);

  content.append(left, right);
  card.append(gradient, content);
  featuredLaunch.appendChild(card);
}

function displayLaunches(launches) {
  clearElement(launchesGrid);
  launches.forEach((launch) => {
    launchesGrid.appendChild(createLaunchCard(launch));
  });
}

function createLaunchCard(launch) {
  const imageUrl = launch.image?.thumbnail_url || launch.image?.image_url;
  const card = document.createElement("div");
  card.className = "bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer";

  const image = document.createElement("div");
    image.className =
    "relative h-48 bg-slate-900 flex items-center justify-center overflow-hidden";

    if (imageUrl) {
    const img = document.createElement("img");
    img.onerror = () => {
        image.innerHTML = `<i class="fas fa-rocket text-5xl text-slate-700"></i>`;
    };
    img.alt = launch.name;
    img.className =
        "w-full h-full object-cover group-hover:scale-105 transition-transform";

    image.appendChild(img);
    } else {
    const rocketIcon = document.createElement("i");
    rocketIcon.className = "fas fa-rocket text-5xl text-slate-700";

    image.appendChild(rocketIcon);
    }

  const statusContainer = document.createElement("div");
  statusContainer.className = "absolute top-3 right-3";
  const status = document.createElement("span");
  status.className = statusBadgeClasses(launch.status);
  status.textContent = launch.status.name;
  statusContainer.appendChild(status);
  image.appendChild(statusContainer);
  const body = document.createElement("div");
  body.className = "p-5";
  const title = document.createElement("h4");
  title.className = "font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors";
  title.textContent = launch.name;
  const company = document.createElement("p");
  company.className = "text-sm text-slate-400 flex items-center gap-2 mb-3";
  const companyIcon = document.createElement("i");
  companyIcon.className = "fas fa-building text-xs";
  const companyText = document.createElement("span");
  companyText.textContent = launch.launch_service_provider.name;
  company.append(companyIcon, companyText);
  const info = document.createElement("div");
  info.className = "space-y-2 mb-4";
  info.appendChild( createInfoItem("fa-calendar", new Date(launch.net).toLocaleDateString()));
  info.appendChild( createInfoItem("fa-clock", new Date(launch.net).toLocaleTimeString()));
  info.appendChild( createInfoItem("fa-rocket",launch.rocket.configuration.name));
  info.appendChild( createInfoItem("fa-map-marker-alt",launch.pad.location.name));
  const footer = document.createElement("div");
  footer.className =
    "flex items-center gap-2 pt-4 border-t border-slate-700";
  const detailsBtn = document.createElement("button");
  detailsBtn.className =
    "flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold";
  detailsBtn.textContent = "Details";
  const favBtn = document.createElement("button");
  favBtn.className =
    "px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors";
  const heart = document.createElement("i");
  heart.className = "far fa-heart";
  favBtn.appendChild(heart);
  footer.append(detailsBtn, favBtn);
  body.append(title, company, info, footer);
  card.append(image, body);
  return card;
}

function createInfoItem(iconClass, text) {
  const row = document.createElement("div");
  row.className = "flex items-center gap-2 text-sm";
  const icon = document.createElement("i");
  icon.className = `fas ${iconClass} text-slate-500 w-4`;
  const span = document.createElement("span");
  span.className = "text-slate-300";
  span.textContent = text;
  row.append(icon, span);
  return row;
}

// ^ Init ======================================================================================================

getTodayAPOD();
getPlanets();
getLaunches();
showSection(getTabFromPath());