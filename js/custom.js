let place = document.querySelector("#location");
let input = document.querySelector("#searchInput");
let button = document.querySelector("#searchBtn");
let iconEls = document.querySelectorAll("li img");
let timeEls = document.querySelectorAll("li p");
let tempEls = document.querySelectorAll("li .temp");
const ctx = document.querySelector("#weatherChart");

let mainCurrentTemp = document.querySelector("#mainCurrentTemp");
let mainWeatherDesc = document.querySelector("#mainWeatherDesc");
let mainWeatherIcon = document.querySelector("#mainWeatherIcon");

let APIkey = "2d28b81b9ce40ea035c4829e157713b0";
let chart;

getLocation();

function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(success, (err) => {
      weather("Seoul");
    });
  } else {
    weather("Seoul");
  }
}

async function success(position) {
  let lat = position.coords.latitude;
  let lon = position.coords.longitude;
  let response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${APIkey}&units=metric&lang=kr`,
  );
  let data = await response.json();
  render(data);
}

const weather = async (cityname) => {
  let response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${cityname}&appid=${APIkey}&units=metric&lang=kr`,
  );
  if (!response.ok) {
    alert("영문 도시 이름을 정확히 입력해 주세요. (예: London, Tokyo)");
    return;
  }
  let data = await response.json();
  render(data);
};

button.addEventListener("click", () => {
  let city = input.value.trim();
  if (city) weather(city);
  input.value = "";
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    let city = input.value.trim();
    if (city) weather(city);
    input.value = "";
  }
});

function render(data) {
  place.textContent = data.city.name;

  let currentData = data.list[0];
  let mainWeather = currentData.weather[0].main.toLowerCase();

  updateWeatherTheme(mainWeather);

  mainCurrentTemp.textContent = `${Math.round(currentData.main.temp)}°`;
  mainWeatherDesc.textContent = `${currentData.weather[0].description} (최고 기온 ${Math.round(currentData.main.temp_max)}°C)`;
  mainWeatherIcon.src = `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png`;

  let temps = [];
  let labels = [];

  for (let i = 0; i < tempEls.length; i++) {
    let temp = Math.round(data.list[i].main.temp);
    tempEls[i].textContent = `${temp}°C`;

    let icon = data.list[i].weather[0].icon;
    iconEls[i].src = `https://openweathermap.org/img/wn/${icon}@2x.png`;

    let label = data.list[i].dt_txt.slice(11, 16);
    timeEls[i].textContent = label;

    temps.push(temp);
    labels.push(label);
  }

  drawChart(temps, labels, mainWeather);
}

function updateWeatherTheme(state) {
  document.body.className = "";
  if (state.includes("clear")) document.body.classList.add("weather-clear");
  else if (state.includes("cloud"))
    document.body.classList.add("weather-clouds");
  else if (state.includes("rain") || state.includes("drizzle"))
    document.body.classList.add("weather-rain");
  else if (state.includes("snow")) document.body.classList.add("weather-snow");
  else document.body.classList.add("weather-clear");
}

function getThemeColors(state) {
  if (state.includes("clear"))
    return { line: "#ea580c", fill: "rgba(234, 88, 12, 0.2)" };
  if (state.includes("rain") || state.includes("drizzle"))
    return { line: "#2563eb", fill: "rgba(37, 99, 235, 0.15)" };
  if (state.includes("snow"))
    return { line: "#0d9488", fill: "rgba(13, 148, 136, 0.15)" };
  return { line: "#639736", fill: "rgba(99, 151, 54, 0.15)" };
}

function drawChart(temps, labels, state) {
  if (chart) {
    chart.destroy();
  }

  let themeColors = getThemeColors(state);
  const canvasCtx = ctx.getContext("2d");
  const gradient = canvasCtx.createLinearGradient(0, 0, 0, 200);
  gradient.addColorStop(0, themeColors.fill);
  gradient.addColorStop(1, "rgba(255, 255, 255, 0.0)");

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "기온",
          data: temps,
          borderWidth: 3.5,
          borderColor: themeColors.line,
          backgroundColor: gradient,
          fill: true,
          tension: 0.42,
          pointRadius: 4,
          pointBackgroundColor: "#ffffff",
          pointBorderColor: themeColors.line,
          pointBorderWidth: 2,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: themeColors.line,
          pointHoverBorderColor: "#ffffff",
          pointHoverBorderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          titleColor: "#94a3b8",
          bodyColor: "#ffffff",
          borderColor: "rgba(255, 255, 255, 0.1)",
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            label: function (context) {
              return ` 기온: ${context.parsed.y}°C`;
            },
          },
        },
      },
      scales: {
        y: { display: false, grid: { display: false } },
        x: {
          grid: { display: false },
          ticks: { color: "#64748b", font: { size: 12, weight: "600" } },
        },
      },
    },
  });
}
