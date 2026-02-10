"use client"

import { useState, useEffect } from "react"
import { Cloud, Sun, CloudRain, CloudSnow, CloudLightning, CloudDrizzle, Thermometer } from "lucide-react"

interface WeatherInfo {
  temp: number
  high: number
  low: number
  condition: string
  location: string
}

function getWeatherIcon(condition: string) {
  const c = condition.toLowerCase()
  if (c.includes("thunder") || c.includes("storm")) return CloudLightning
  if (c.includes("rain") || c.includes("shower")) return CloudRain
  if (c.includes("drizzle")) return CloudDrizzle
  if (c.includes("snow") || c.includes("sleet")) return CloudSnow
  if (c.includes("cloud") || c.includes("overcast")) return Cloud
  return Sun
}

export function WeatherCard() {
  const [weather, setWeather] = useState<WeatherInfo | null>(null)

  useEffect(() => {
    async function fetchWeather() {
      try {
        if (!navigator.geolocation) return

        navigator.geolocation.getCurrentPosition(async (position) => {
          const { latitude, longitude } = position.coords

          // Use Open-Meteo (free, no API key required)
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone=auto`
          )
          const data = await res.json()

          // Reverse geocode for location name
          const geoRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&timezone=auto`
          )
          const geoData = await geoRes.json()

          const weatherCodes: Record<number, string> = {
            0: "Clear Sky",
            1: "Mostly Clear",
            2: "Partly Cloudy",
            3: "Overcast",
            45: "Foggy",
            48: "Icy Fog",
            51: "Light Drizzle",
            53: "Drizzle",
            55: "Heavy Drizzle",
            61: "Light Rain",
            63: "Rain",
            65: "Heavy Rain",
            71: "Light Snow",
            73: "Snow",
            75: "Heavy Snow",
            80: "Rain Showers",
            81: "Rain Showers",
            82: "Heavy Rain Showers",
            85: "Snow Showers",
            86: "Heavy Snow Showers",
            95: "Thunderstorm",
            96: "Thunderstorm with Hail",
            99: "Thunderstorm with Heavy Hail",
          }

          setWeather({
            temp: Math.round(data.current.temperature_2m),
            high: Math.round(data.daily.temperature_2m_max[0]),
            low: Math.round(data.daily.temperature_2m_min[0]),
            condition: weatherCodes[data.current.weather_code] || "Clear",
            location: geoData.timezone?.split("/").pop()?.replace(/_/g, " ") || "Current Location",
          })
        })
      } catch (error) {
        console.error("Weather fetch error:", error)
      }
    }

    fetchWeather()
    const interval = setInterval(fetchWeather, 600000) // every 10 min
    return () => clearInterval(interval)
  }, [])

  if (!weather) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-nest-card px-5 py-4 backdrop-blur-xl">
        <Thermometer className="h-8 w-8 text-nest-text-secondary" />
        <span className="text-sm text-nest-text-secondary">Loading weather...</span>
      </div>
    )
  }

  const WeatherIcon = getWeatherIcon(weather.condition)

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-nest-card px-6 py-5 backdrop-blur-xl">
      <WeatherIcon className="h-12 w-12 text-nest-accent" />
      <div className="flex flex-col">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-light text-nest-text-primary">
            {weather.temp}°
          </span>
          <span className="text-base text-nest-text-secondary">
            {weather.condition}
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm text-nest-text-muted">
          <span>H: {weather.high}°</span>
          <span>L: {weather.low}°</span>
          <span className="text-nest-text-secondary">{weather.location}</span>
        </div>
      </div>
    </div>
  )
}
