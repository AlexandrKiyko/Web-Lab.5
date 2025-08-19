const out = document.getElementById('out');
const $  = id => document.getElementById(id);

const $temp   = document.getElementById('nowTemp');
const $time   = document.getElementById('nowTime');
const $source = document.getElementById('nowSource');
const $wind   = document.getElementById('nowWind');
const $dir    = document.getElementById('nowDir');

function fmtJSON(x){ return JSON.stringify(x, null, 2); }

function updateNowBlock(payload)
{
  const w = payload?.data?.weather || payload?.weather || null;
  if(!w){ $temp.textContent='—°C'; $time.textContent='—'; $source.textContent='—'; $wind.textContent='— м/с'; $dir.textContent='—°'; return; }
  $temp.textContent = (w.temperature ?? '—') + '°C';
  $time.textContent = w.time ?? '—';
  $source.textContent = w.source ?? '—';
  $wind.textContent = (w.windspeed ?? '—') + ' м/с';
  $dir.textContent = (w.winddirection ?? '—') + '°';
}

document.getElementById('btnRest').onclick = async () => 
{
  const lat = parseFloat($('lat').value);
  const lon = parseFloat($('lon').value);
  try 
  {
    const r = await fetch('/api/weather', 
	{
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ lat, lon })
    });
    const data = await r.json();
    out.textContent = fmtJSON(data);
    updateNowBlock(data);
  } catch(e) 
  {
    out.textContent = 'Помилка: ' + e;
  }
};

document.getElementById('btnGql').onclick = async () => 
{
  const lat = parseFloat($('lat').value);
  const lon = parseFloat($('lon').value);
  const query = `
    query($lat: Float!, $lon: Float!) 
	{
      weather(lat:$lat, lon:$lon) 
	  {
        temperature windspeed winddirection time source
      }
    }`;
  try 
  {
    const r = await fetch('/graphql', 
	{
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ query, variables: { lat, lon } })
    });
    const data = await r.json();
    out.textContent = fmtJSON(data);
    updateNowBlock(data);
  } catch(e) 
  {
    out.textContent = 'Помилка: ' + e;
  }
};
