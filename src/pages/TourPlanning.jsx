import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./TourPlanning.css";

import { motion } from "framer-motion";
import {
  Brain,
  ArrowLeft,
  MapPin,
  Calendar,
  Sparkles,
  Clock,
  Sun,
  CloudRain,
  Ticket,
  Wallet,
  Route,
  Map,
  ExternalLink,
} from "lucide-react";

function TourPlanning() {
  const navigate = useNavigate();

  const API_KEY = import.meta.env.VITE_GEOAPIFY_KEY;
  const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [fromAddress, setFromAddress] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [travelMode, setTravelMode] = useState("train");
  const [budgetType, setBudgetType] = useState("budget");
  const [showMap, setShowMap] = useState(false);
  const mapRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [activeTab, setActiveTab] = useState("summary");

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("⚠️ You must login first to generate plans!");
      navigate("/login");
    }
  }, [navigate]);

  // Load Leaflet Map
  useEffect(() => {
    if (showMap && mapRef.current && fromAddress && toAddress) {
      // Load Leaflet dynamically
      import('leaflet').then((L) => {
        import('leaflet/dist/leaflet.css');
        
        // Initialize map
        const map = L.map(mapRef.current).setView([20, 78], 4);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map);

        // Get coordinates for both addresses
        const getCoordForAddress = async (address) => {
          try {
            if (!API_KEY) return null;
            const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&limit=1&apiKey=${API_KEY}`;
            const res = await axios.get(url);
            if (res.data.features && res.data.features.length) {
              const coords = res.data.features[0].geometry.coordinates;
              return [coords[1], coords[0]]; // Leaflet uses [lat, lng]
            }
            return null;
          } catch (error) {
            console.error("Error getting coordinates:", error);
            return null;
          }
        };

        // Add markers and fit map
        const addMarkersAndFit = async () => {
          const fromCoord = await getCoordForAddress(fromAddress);
          const toCoord = await getCoordForAddress(toAddress);

          if (fromCoord) {
            L.marker(fromCoord, {
              icon: L.icon({
                iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBmaWxsPSIjMjJjNTVlIiBkPSJNMTIgMkM2LjQ4IDIgMiA2LjQ4IDIgMTJjMCA4IDEwIDEwIDEwIDEwczcgLTIgNy0xMHomTTEyIDEwYTIgMiAwIDEgMSA0IDAgMiAyIDAgMCAxIC00IDB6Ii8+PC9zdmc+',
                iconSize: [32, 32],
                iconAnchor: [16, 32],
              })
            }).addTo(map).bindPopup(`<b>From:</b> ${fromAddress}`);
          }

          if (toCoord) {
            L.marker(toCoord, {
              icon: L.icon({
                iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBmaWxsPSIjZWY0NDQ0IiBkPSJNMTIgMkM2LjQ4IDIgMiA2LjQ4IDIgMTJjMCA4IDEwIDEwIDEwIDEwczcgLTIgNy0xMHpmTTEyIDEwYTIgMiAwIDEgMSA0IDAgMiAyIDAgMCAxIC00IDB6Ii8+PC9zdmc+',
                iconSize: [32, 32],
                iconAnchor: [16, 32],
              })
            }).addTo(map).bindPopup(`<b>To:</b> ${toAddress}`);
          }

          // Fit both markers in view
          if (fromCoord && toCoord) {
            const group = new L.featureGroup([
              L.marker(fromCoord),
              L.marker(toCoord)
            ]);
            map.fitBounds(group.getBounds().pad(0.1));
          }
        };

        addMarkersAndFit();
      }).catch(error => {
        console.error("Failed to load Leaflet:", error);
        alert("Failed to load map. Please refresh the page.");
      });
    }
  }, [showMap, fromAddress, toAddress, API_KEY]);

  // Calculate total days
  const calculateDays = () => {
    if (!travelDate || !returnDate) return 0;

    const start = new Date(travelDate).getTime();
    const end = new Date(returnDate).getTime();

    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  // AI Plan details (Pricing, Budgets, Itinerary, Timings)
  const getAIPlanDetails = async (days, destination) => {
    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        throw new Error("No authentication token. Please login first.");
      }

      const res = await axios.post("http://localhost:5000/api/plans/estimate", {
        fromCity,
        toCity: destination,
        travelMode,
        days,
        budgetType,
        travelDate,
        returnDate
      }, {
        headers: { "Authorization": `Bearer ${token}` }
      });

      return res.data;
    } catch (err) {
      const detail = err.response?.data?.message || err.response?.data?.error || err.message;
      console.error("AI Estimation Error:", detail);
      throw new Error(`AI Prediction Error: ${detail}`);
    }
  };

  // Geoapify: Convert city into coordinates
  const getCoordinates = async (city) => {
    try {
      if (!API_KEY) {
        throw new Error("API key not found. Check your .env file.");
      }

      const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
        city
      )}&limit=1&apiKey=${API_KEY}`;

      const res = await axios.get(url);

      if (!res.data.features || !res.data.features.length) {
        throw new Error(`City "${city}" not found. Please check the spelling.`);
      }

      const coords = res.data.features[0].geometry.coordinates;
      return { lon: coords[0], lat: coords[1] };
    } catch (error) {
      console.error("Coordinates API Error:", error.response?.data || error.message);
      throw error;
    }
  };

  // Geoapify: Fetch nearby places
  const getNearbyPlaces = async (lat, lon) => {
    try {
      if (!API_KEY) {
        throw new Error("API key not found. Check your .env file.");
      }

      const url = `https://api.geoapify.com/v2/places?categories=tourism.sights,tourism.attraction,religion,accommodation.hotel,catering.restaurant&filter=circle:${lon},${lat},7000&limit=12&apiKey=${API_KEY}`;

      const res = await axios.get(url);

      if (!res.data.features || !Array.isArray(res.data.features)) {
        return [];
      }

      return res.data.features.map((place) => ({
        name: place.properties.name || "Unnamed Place",
        category: place.properties.categories?.[0] || "place",
        address: place.properties.formatted || "Address not available",
      }));
    } catch (error) {
      console.error("Nearby Places API Error:", error.response?.data || error.message);
      throw error;
    }
  };

  // OpenWeather: Fetch weather forecast
  const getWeatherForecast = async (city) => {
    try {
      if (!WEATHER_API_KEY) {
        throw new Error("Weather API key not found. Check your .env file.");
      }

      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&units=metric&appId=${WEATHER_API_KEY}`;

      const res = await axios.get(url);

      return {
        temperature: Math.round(res.data.main.temp),
        condition: res.data.weather[0].main,
        description: res.data.weather[0].description,
        humidity: res.data.main.humidity,
        windSpeed: Math.round(res.data.wind.speed),
        feelsLike: Math.round(res.data.main.feels_like),
      };
    } catch (error) {
      console.error("Weather API Error:", error.response?.data || error.message);
      throw new Error(`Unable to fetch weather for "${city}". Please try again.`);
    }
  };



  // Main Plan Generator
  const handleGeneratePlan = async () => {
    // Validate all fields
    if (!fromCity || !toCity || !travelDate || !returnDate) {
      alert("Please fill all fields!");
      return;
    }

    // Validate API keys
    if (!API_KEY) {
      alert("❌ Geoapify API key not configured. Please add VITE_GEOAPIFY_KEY to .env");
      return;
    }
    if (!WEATHER_API_KEY) {
      alert("❌ Weather API key not configured. Please add VITE_WEATHER_API_KEY to .env");
      return;
    }

    // Validate token
    const token = localStorage.getItem("token");
    if (!token) {
      alert("⚠️ Not logged in. Please login first!");
      navigate("/login");
      return;
    }

    const days = calculateDays();
    if (days <= 0) {
      alert("Return date must be after Travel date!");
      return;
    }

    setLoading(true);

    try {
      const coords = await getCoordinates(toCity);
      const places = await getNearbyPlaces(coords.lat, coords.lon);
      const weather = await getWeatherForecast(toCity);

      // Get combined Plan details via AI
      const planDetails = await getAIPlanDetails(days, toCity);
      const { ticketCost, totalBudget, returnTimings, itinerary } = planDetails;

      const newPlan = {
        id: Date.now().toString(),
        type: 'tour',
        createdAt: new Date().toISOString(),
        fromCity,
        toCity,
        travelDate,
        returnDate,
        days,
        travelMode,
        budgetType,
        ticketCost,
        totalBudget,
        returnTimings,
        nearbyPlaces: places,
        itinerary,
        weather,
      };

      setResult(newPlan);

      // Save to Backend
      const token = localStorage.getItem("token");
      if (token) {
        await fetch("http://localhost:5000/api/plans", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            type: 'tour',
            title: `${toCity} Trip`,
            data: newPlan
          })
        });
      }

      setActiveTab("summary");
    } catch (err) {
      console.error("Plan Generation Error:", err);
      
      // Better error messaging
      let errorMsg = err.message || "Unknown error occurred";
      
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMsg = err.response.data.error;
      }
      
      alert(`❌ Error: ${errorMsg}`);
    }

    setLoading(false);
  };

  return (
    <div className="tour-root">
      <div className="tour-bg-overlay"></div>
      {/* HEADER */}
      <header className="tour-header-modern">
        <div className="tour-brand-modern" onClick={() => navigate("/dashboard")}>
          <div className="tour-logo-modern">
            <Brain size={20} />
          </div>
          <h2>SmartPlan AI</h2>
        </div>

        <button className="tour-back-link" onClick={() => navigate("/dashboard")}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </header>

      {/* MAIN */}
      <main className="tour-main">
        {!result ? (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="tour-form-card"
          >
            <div className="tour-page-title">
              <div className="tour-icon-box">
                <MapPin size={26} />
              </div>
              <div>
                <h1>Tour Planning</h1>
                <p>Plan your trip with budget, itinerary, weather & places.</p>
              </div>
            </div>

            <div className="tour-form-grid">
              <div className="tour-input-group">
                <label>From City</label>
                <input
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="Ex: Chennai"
                />
              </div>

              <div className="tour-input-group">
                <label>Destination City</label>
                <input
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  placeholder="Ex: Tirupati"
                />
              </div>

              <div className="tour-input-group">
                <label>Travel Date</label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                />
              </div>

              <div className="tour-input-group">
                <label>Return Date</label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>

              <div className="tour-input-group">
                <label>Travel Mode</label>
                <select value={travelMode} onChange={(e) => setTravelMode(e.target.value)}>
                  <option value="train">Train</option>
                  <option value="bus">Bus</option>
                  <option value="flight">Flight</option>
                </select>
              </div>

              <div className="tour-input-group">
                <label>Budget Type</label>
                <select value={budgetType} onChange={(e) => setBudgetType(e.target.value)}>
                  <option value="budget">Budget</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>

              <div className="tour-input-group">
                <label>From Address</label>
                <input
                  value={fromAddress}
                  onChange={(e) => setFromAddress(e.target.value)}
                  placeholder="Ex: 123 Marina Beach, Chennai"
                />
              </div>

              <div className="tour-input-group">
                <label>To Address</label>
                <input
                  value={toAddress}
                  onChange={(e) => setToAddress(e.target.value)}
                  placeholder="Ex: Tirupati Temple, Tirupati"
                />
              </div>
            </div>

            {calculateDays() > 0 && (
              <p className="tour-days-info">
                <Calendar size={16} /> {calculateDays()} Days Trip
              </p>
            )}

            <div className="tour-button-group">
              <button 
                className="tour-map-btn" 
                onClick={() => {
                  if (!fromAddress || !toAddress) {
                    alert("Please enter both From Address and To Address!");
                    return;
                  }
                  setShowMap(!showMap);
                }}
              >
                <Map size={18} />
                {showMap ? 'Hide Map' : 'Show Route Map'}
              </button>

              <button className="tour-generate-btn" onClick={handleGeneratePlan}>
                {loading ? (
                  <>
                    <Sparkles className="spin" size={18} />
                    Generating Plan...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate AI Tour Plan
                  </>
                )}
              </button>
            </div>

            {showMap && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="tour-map-container"
              >
                <div className="map-address-info">
                  <div className="address-item from">
                    <span className="label">From:</span>
                    <span className="address">{fromAddress}</span>
                  </div>
                  <Route size={20} className="route-icon" />
                  <div className="address-item to">
                    <span className="label">To:</span>
                    <span className="address">{toAddress}</span>
                  </div>
                </div>
                <div ref={mapRef} className="map-canvas" />
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="tour-result-wrapper"
          >
            {/* PLAN HEADER */}
            <div className="tour-plan-header">
              <div className="tour-plan-left">
                <div className="tour-icon-box">
                  <MapPin size={26} />
                </div>
                <div>
                  <h2>{result.toCity}</h2>
                  <p>
                    {result.days} Days • {result.travelMode.toUpperCase()} •{" "}
                    {result.budgetType.toUpperCase()}
                  </p>
                </div>
              </div>

              <button className="tour-new-plan-btn" onClick={() => setResult(null)}>
                Plan New Trip
              </button>
            </div>

            {/* TABS */}
            <div className="tour-tabs">
              {[
                { id: "summary", label: "Summary", icon: Route },
                { id: "weather", label: "Weather", icon: Sun },
                { id: "places", label: "Nearby Places", icon: MapPin },
                { id: "budget", label: "Budget", icon: Wallet },
                { id: "booking", label: "Book Travel", icon: Ticket },
                { id: "itinerary", label: "Itinerary", icon: Calendar },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tour-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT */}
            <div className="tour-tab-content">
              {activeTab === "summary" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="output-card"
                >
                  <h2>📌 Trip Summary</h2>
                  <p><b>From:</b> {result.fromCity}</p>
                  <p><b>To:</b> {result.toCity}</p>
                  <p><b>Days:</b> {result.days}</p>
                  <p><b>Mode:</b> {result.travelMode.toUpperCase()}</p>
                  <p><b>Budget Type:</b> {result.budgetType.toUpperCase()}</p>
                </motion.div>
              )}

              {activeTab === "budget" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="output-card"
                >
                  <h2>💰 Total Budget Estimate</h2>
                  <h3 className="budget-total">₹{result.totalBudget}</h3>
                  <p>(Includes travel + stay + food + local travel + shopping)</p>

                  <div className="ticket-box">
                    <Ticket size={18} />
                    <p>
                      <b>{result.travelMode.toUpperCase()} Ticket:</b> ₹{result.ticketCost}
                    </p>
                  </div>
  
                  <p><b>Temple / Entry Ticket:</b> ₹300</p>
                </motion.div>
              )}

              {activeTab === "weather" && result.weather && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="output-card"
                >
                  <h2>🌤 Weather in {result.toCity}</h2>
                  <p>
                    <b>Temperature:</b> {result.weather.temperature}°C (Feels like{" "}
                    {result.weather.feelsLike}°C)
                  </p>
                  <p>
                    <b>Condition:</b> {result.weather.condition} -{" "}
                    {result.weather.description}
                  </p>
                  <p><b>Humidity:</b> {result.weather.humidity}%</p>
                  <p><b>Wind Speed:</b> {result.weather.windSpeed} m/s</p>
                </motion.div>
              )}

              {activeTab === "places" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="output-card"
                >
                  <h2>📍 Nearby Places in {result.toCity}</h2>
                  <ul className="places-list">
                    {result.nearbyPlaces.map((place, index) => (
                      <li key={index}>
                        <b>{place.name}</b>
                        <br />
                        <span>{place.address}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {activeTab === "itinerary" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="output-card"
                >
                  <h2>🗓 Day-wise Itinerary</h2>
                  {result.itinerary.map((item) => (
                    <div className="day-box" key={item.day}>
                      <h4>Day {item.day}</h4>
                      <p>{item.plan}</p>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeTab === "booking" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="output-card"
                >
                  <h2>🎫 Official Booking Websites</h2>
                  <p style={{ marginBottom: "20px", color: "#666" }}>
                    Book your {result.travelMode} tickets from official websites for best prices and real-time availability.
                  </p>

                  {/* Flight Bookings */}
                  <div className="booking-section">
                    <h3>✈️ Flight Bookings</h3>
                    <div className="booking-links">
                      <a href="https://www.makemytrip.com/flights/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        MakeMyTrip Flights
                      </a>
                      <a href="https://www.skyscanner.co.in/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        Skyscanner
                      </a>
                      <a href="https://www.goibibo.com/flights/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        Goibibo
                      </a>
                      <a href="https://www.indigo.in/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        IndiGo Airlines
                      </a>
                      <a href="https://www.airindia.in/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        Air India
                      </a>
                      <a href="https://www.spicejet.com/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        SpiceJet
                      </a>
                    </div>
                  </div>

                  {/* Train Bookings */}
                  <div className="booking-section">
                    <h3>🚂 Train Bookings</h3>
                    <div className="booking-links">
                      <a href="https://www.irctc.co.in/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        IRCTC (Indian Railways)
                      </a>
                      <a href="https://www.makemytrip.com/trains/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        MakeMyTrip Trains
                      </a>
                      <a href="https://www.trainman.in/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        Trainman
                      </a>
                      <a href="https://www.goibibo.com/trains/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        Goibibo Trains
                      </a>
                    </div>
                  </div>

                  {/* Bus Bookings */}
                  <div className="booking-section">
                    <h3>🚌 Bus Bookings</h3>
                    <div className="booking-links">
                      <a href="https://www.redbus.in/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        RedBus
                      </a>
                      <a href="https://www.goibibo.com/bus/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        Goibibo Buses
                      </a>
                      <a href="https://www.makemytrip.com/buses/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        MakeMyTrip Buses
                      </a>
                      <a href="https://www.12go.asia/en/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        12Go Asia
                      </a>
                    </div>
                  </div>

                  {/* Travel Packages */}
                  <div className="booking-section">
                    <h3>🎒 Complete Travel Packages</h3>
                    <div className="booking-links">
                      <a href="https://www.makemytrip.com/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        MakeMyTrip (All in One)
                      </a>
                      <a href="https://www.cleartrip.com/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        ClearTrip
                      </a>
                      <a href="https://www.goibibo.com/" target="_blank" rel="noopener noreferrer" className="booking-link">
                        <ExternalLink size={16} />
                        Goibibo
                      </a>
                    </div>
                  </div>

                  <div className="booking-note">
                    <strong>💡 Tip:</strong> Compare prices across multiple platforms to get the best deals. Book early for better availability and discounts!
                  </div>
                </motion.div>
              )}
            </div>

            {/* RETURN TIMINGS ALWAYS BELOW */}
            <div className="output-card">
              <h2>🕒 Return Timings Suggestion</h2>
              <ul className="places-list">
                {result.returnTimings.map((time, index) => (
                  <li key={index}>✅ {time}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

export default TourPlanning;
