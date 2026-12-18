export interface HourlyWeather {
  time: string;
  temperature: number;
  humidity: number;
  apparent: number;
  wind: number;
  precipitation: number;
  weatherCode: number;
  isDay: boolean;
}

export async function getWeather(
  latitude: number,
  longitude: number,
  gameTime: string
) {
    const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    '&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation_probability,weather_code,is_day' +
    '&timezone=America/Sao_Paulo' +
    '&forecast_days=16';

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Chamada da API falhou');
    }

    const data = await response.json();

    const index = data.hourly.time.findIndex(
        (time: string) => time === gameTime
        
    );
    

    if (index === -1) {
        throw new Error('Previsão indisponível para o horário do jogo.');
    }

    const start = Math.max(0, index - 2);
    const end = Math.min(data.hourly.time.length, index + 3);

    const hours: HourlyWeather[] = data.hourly.time
        .slice(start, end)
        .map((time: string, position: number) => {
            const i = start + position;

            return {
                time,
                temperature: data.hourly.temperature_2m[i],
                humidity: data.hourly.relative_humidity_2m[i],
                apparent: data.hourly.apparent_temperature[i],
                wind: data.hourly.wind_speed_10m[i],
                precipitation: data.hourly.precipitation_probability[i],
                weatherCode: data.hourly.weather_code[i],
                isDay: data.hourly.is_day[i] === 1,
            };
        });

    return {
        temperature: data.hourly.temperature_2m[index],
        humidity: data.hourly.relative_humidity_2m[index],
        apparent: data.hourly.apparent_temperature[index],
        wind: data.hourly.wind_speed_10m[index],
        precipitation: data.hourly.precipitation_probability[index],
        hours,
    };
  } catch (error) {
    console.error('Erro ao consultar Open-Meteo:', error);
    throw error;
  }
}