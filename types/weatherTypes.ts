export type Weather = {
  word: string;
  description: string;
  temperature: string;
  feelsLike: string;
  [key: string]: any;
};

export type WeatherResponse = {
  weathers: Weather[] | null;
};
