import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View, ActivityIndicator } from "react-native";
import * as Location from "expo-location";
import { useFetch } from "./hooks/useFetch";
import Constants from "expo-constants";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type Weather = {
  word: string;
  description: string;
  temperature: number;
  feelsLike: number;
  wind: string
};

export default function App() {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationAllowed, setLocationAllowed] = useState<boolean>(false);
  const [weatherData, setWeatherData] = useState<Weather | null>(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  //Get api key from app.json
  const API_key = ((Constants as any).expoConfig?.extra as any)?.API_KEY;

  const url = location
    ? `https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${API_key}&units=metric`
    : null;

  const getCurrentLocation = async (): Promise<void> => {
    try {
      //Ask user's permission

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        console.log(
          "Permission denied",
          "Location permission is required to show your position's weather"
        );
        return;
      }

      setLocationAllowed(true);
      // Get current location
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const { data, loading, error } = useFetch(location ? url : null);

  useEffect(() => {
    setWeatherData({
      word: data?.weather[0].main,
      description: data?.weather[0].description,
      temperature: data?.main?.temp,
      feelsLike: data?.main?.feels_like,
      wind: data?.wind?.speed,
    });
  }, [data]);

  return (
    <View style={styles.container}>
      <View style={styles.viewbox}>
        <Text style={styles.header}>Your location's weather: </Text>

        {locationAllowed && !location ? (
          <View>
            <Text>Getting your location</Text>
            <ActivityIndicator size="large" />
          </View>
        ) : locationAllowed ? (
          <View>
            <Text>Latitude: {location?.latitude}</Text>
            <Text>Longitude: {location?.longitude}</Text>
          </View>
        ) : (
          <View>
            <Text>No location permission allowed.</Text>
          </View>
        )}

        <View style={styles.box}>
          <Text style={styles.weather}>Weather now</Text>
          {loading || locationAllowed && !location ? (
            <View>
              <Text>Getting weather</Text>
              <ActivityIndicator size="large" />
            </View>
          ) : (
            <View style={styles.centerBox}>
              <Text>{weatherData?.word}, {weatherData?.description}</Text>
              <Text>Temperature: {weatherData?.temperature} °C</Text>
              <Text>Feels like: {weatherData?.feelsLike}°C</Text>
              <Text>Wind {weatherData?.wind} m/s</Text>
            </View>
          )}
        </View>
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    fontSize: 24,
    marginBottom: 8,
  },
  weather: {
    fontSize: 16,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    marginBottom: 8,
  },
  box: {
    backgroundColor: "#C8E6C9",
    borderRadius: 6,
    padding: 24,
    marginTop: 18,
    shadowColor: "green",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 10,
  },
  viewbox: {
    backgroundColor: "f5f5f5",
    borderRadius: 6,
    padding: 45,
    marginTop: 18,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  centerBox: {
    alignItems: "center",
    justifyContent: "center",
  },
});
