const API_BASE = "http://127.0.0.1:5000";

const iconMap = {
    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",
    45: "🌫️",
    48: "🌫️",
    51: "🌦️",
    53: "🌦️",
    55: "🌧️",
    61: "🌧️",
    63: "🌧️",
    65: "🌧️",
    71: "🌨️",
    73: "🌨️",
    75: "❄️",
    80: "🌦️",
    81: "🌧️",
    82: "⛈️",
    95: "⛈️"
};

const textMap = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Fog",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    61: "Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Snow",
    73: "Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Rain Showers",
    82: "Heavy Rain Showers",
    95: "Thunderstorm"
};

function getIcon(code) {
    return iconMap[code] || "☁️";
}

function getText(code) {
    return textMap[code] || "Unknown";
}

const cityInput = document.getElementById("cityInput");

const locationDiv = document.getElementById("location");
const dateDiv = document.getElementById("date");

const currentIcon = document.getElementById("currentIcon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

const hourlyForecast = document.getElementById("hourlyForecast");
const dailyForecast = document.getElementById("dailyForecast");

const historyList = document.getElementById("historyList");

const loading = document.getElementById("loading");
const weatherContent = document.getElementById("weatherContent");
const errorMsg = document.getElementById("errorMsg");

function showLoading() {
    loading.style.display = "block";
    weatherContent.style.display = "none";
    errorMsg.style.display = "none";
}

function hideLoading() {
    loading.style.display = "none";
}

function showError(message) {
    errorMsg.textContent = message;
    errorMsg.style.display = "block";
}

async function getCoordinates(city) {

    const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10`
    );

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found.");
    }

    const location =
        data.results.find(place => place.country === "India") ||
        data.results[0];

    return location;
}

async function getWeather(latitude, longitude) {

    const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,weathercode&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`
    );

    return await response.json();
}

async function saveSearch(city) {

    await fetch(API_BASE + "/search", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            city: city
        })

    });

}function updateCurrentWeather(location, weather) {

    const current = weather.current_weather;

    locationDiv.textContent = `${location.name}, ${location.country}`;

    dateDiv.textContent = new Date().toDateString();

    currentIcon.textContent = getIcon(current.weathercode);

    temperature.textContent = Math.round(current.temperature) + "°C";

    description.textContent = getText(current.weathercode);

    feelsLike.textContent = Math.round(current.temperature) + "°C";

    humidity.textContent = "N/A";

    windSpeed.textContent = current.windspeed + " km/h";

    pressure.textContent = "N/A";

}

function updateHourlyForecast(weather) {

    hourlyForecast.innerHTML = "";

    for (let i = 0; i < 24; i++) {

        const hour = new Date(weather.hourly.time[i]).getHours();

        const temp = Math.round(weather.hourly.temperature_2m[i]);

        const code = weather.hourly.weathercode[i];

        hourlyForecast.innerHTML += `
            <div class="hourly-item">
                <div>${hour}:00</div>
                <div style="font-size:30px;">
                    ${getIcon(code)}
                </div>
                <div>${temp}°C</div>
            </div>
        `;

    }

}

function updateDailyForecast(weather) {

    dailyForecast.innerHTML = "";

    for (let i = 0; i < 7; i++) {

        const day =
            i === 0
                ? "Today"
                : new Date(weather.daily.time[i]).toLocaleDateString(
                    "en-US",
                    {
                        weekday: "short"
                    }
                );

        const icon = getIcon(weather.daily.weathercode[i]);

        const max = Math.round(weather.daily.temperature_2m_max[i]);

        const min = Math.round(weather.daily.temperature_2m_min[i]);

        dailyForecast.innerHTML += `
            <div class="daily-item">
                <h3>${day}</h3>
                <div style="font-size:35px;">
                    ${icon}
                </div>
                <p>${max}° / ${min}°</p>
            </div>
        `;

    }

}

function displayWeather(location, weather) {

    updateCurrentWeather(location, weather);

    updateHourlyForecast(weather);

    updateDailyForecast(weather);

    weatherContent.style.display = "block";

}
async function loadHistory() {

    try {

        const response = await fetch(API_BASE + "/history");

        if (!response.ok) {
            throw new Error("Unable to load history.");
        }

        const history = await response.json();

        displayHistory(history);

    } catch (error) {

        console.error(error);

    }

}

function displayHistory(history) {

    if (!historyList) return;

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerHTML = `
            <p style="text-align:center;">
                No search history available.
            </p>
        `;

        return;

    }

    history.forEach(item => {

        historyList.innerHTML += `

        <div class="history-item">

            <div>

                <div class="history-city">

                    ${item.city_name}

                </div>

                <div class="history-time">

                    ${formatDate(item.searched_at)}

                </div>

            </div>

            <div class="history-actions">

                <button
                    class="edit-btn"
                    onclick="editHistory(${item.id})">

                    Edit

                </button>

                <button
                    class="delete-btn"
                    onclick="deleteHistory(${item.id})">

                    Delete

                </button>

            </div>

        </div>

        `;

    });

}

async function deleteHistory(id) {

    if (!confirm("Delete this search?")) {

        return;

    }

    try {

        const response = await fetch(

            API_BASE + "/history/" + id,

            {

                method: "DELETE"

            }

        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Delete failed.");

        }

        await loadHistory();

    }

    catch (error) {

        alert(error.message);

    }

}

async function editHistory(id) {

    const newCity = prompt("Enter new city name:");

    if (!newCity) {

        return;

    }

    try {

        const response = await fetch(

            API_BASE + "/history/" + id,

            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    city: newCity

                })

            }

        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Update failed.");

        }

        await loadHistory();

    }

    catch (error) {

        alert(error.message);

    }

}

async function searchWeather() {

    const city = cityInput.value.trim();

    if (!city) {

        return;

    }

    showLoading();

    try {

        const location = await getCoordinates(city);

        const weather = await getWeather(

            location.latitude,

            location.longitude

        );

        await saveSearch(city);

        displayWeather(location, weather);

        await loadHistory();

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        hideLoading();

    }

}
const searchButton = document.querySelector(".search-box button");

if (searchButton) {

    searchButton.addEventListener("click", searchWeather);

}

cityInput.addEventListener("keypress", function (event) {

    if (event.key === "Enter") {

        searchWeather();

    }

});

async function loadDefaultCity() {

    cityInput.value = "Hyderabad";

    await searchWeather();

}

window.onload = async function () {

    try {

        await loadDefaultCity();

        await loadHistory();

    }

    catch (error) {

        console.error(error);

    }

};

function formatDate(dateString) {

    const date = new Date(dateString);

    return date.toLocaleString("en-IN", {

        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"

    });

}

function clearWeather() {

    locationDiv.textContent = "-";

    dateDiv.textContent = "-";

    currentIcon.textContent = "☀️";

    temperature.textContent = "-";

    description.textContent = "-";

    feelsLike.textContent = "-";

    humidity.textContent = "-";

    windSpeed.textContent = "-";

    pressure.textContent = "-";

    hourlyForecast.innerHTML = "";

    dailyForecast.innerHTML = "";

}

async function refreshDashboard() {

    await loadHistory();

}