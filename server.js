const express = require('express');
const cors = require('cors');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

async function fetchWeather(lat, lon) 
{
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Open-Meteo error: ${resp.status}`);
  const data = await resp.json();
  const cw = data.current_weather || {};
  return {
    temperature: cw.temperature ?? null,
    windspeed: cw.windspeed ?? null,
    winddirection: cw.winddirection ?? null,
    time: cw.time ?? null,
    source: 'open-meteo'
  };
}

app.post('/api/weather', async (req, res) => 
{
  try 
  {
    const { lat, lon } = req.body || {};
    if (typeof lat !== 'number' || typeof lon !== 'number') 
	{
      return res.status(400).json({ error: 'Очікую числові lat та lon' });
    }
    const weather = await fetchWeather(lat, lon);
    res.json({ ok: true, weather });
  } catch (e) 
  {
    res.status(500).json({ ok: false, error: String(e.message || e) });
  }
});

const schema = buildSchema(`
  type Weather 
  {
    temperature: Float
    windspeed: Float
    winddirection: Float
    time: String
    source: String
  }
  type Query 
  {
    weather(lat: Float!, lon: Float!): Weather
  }
`);

const root = 
{
  weather: async ({ lat, lon }) => 
  {
    if (typeof lat !== 'number' || typeof lon !== 'number') 
	{
      throw new Error('lat та lon мають бути числами');
    }
    return await fetchWeather(lat, lon);
  }
};

app.use('/graphql', graphqlHTTP({
  schema,
  rootValue: root,
  graphiql: true,
}));

const PORT = 4003;
app.listen(PORT, () =>
  console.log(`Server running: http://localhost:${PORT} (GraphiQL: /graphql)`)
);
