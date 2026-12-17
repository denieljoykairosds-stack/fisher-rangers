// THE 5 CHARTS (made with Chart.js)
// They count the reports that match the admin's filters.

const BAR_COLOR = "#0a6ea3";
let openCharts = [];

// Counts how many reports have each name. Returns [[name, count], ...], biggest first.
// "tabaco city" and "Tabaco City" are counted together.
function countBy(list, getName) {
  const groups = new Map();
  for (const item of list) {
    const name = getName(item);
    const key = name.trim().toLowerCase();
    const group = groups.get(key) || [name.trim(), 0];
    group[1]++;
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b[1] - a[1]);
}

// Counts reports per month and keeps the empty months in between
function countMonths(list) {
  const dates = list.map(r => new Date(r.observed_at)).sort((a, b) => a - b);
  const last = dates[dates.length - 1];
  const result = [];
  const month = new Date(dates[0].getFullYear(), dates[0].getMonth(), 1);
  while (month <= last) {
    const count = dates.filter(d => d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()).length;
    result.push([month.toLocaleDateString("en-PH", { month: "short", year: "numeric" }), count]);
    month.setMonth(month.getMonth() + 1);
  }
  return result.slice(-12);      // the latest 12 months
}

// Writes the number at the end of each bar
const numberLabels = {
  id: "numberLabels",
  afterDatasetsDraw(chart) {
    const ctx = chart.ctx;
    const sideways = chart.options.indexAxis === "y";
    ctx.save();
    ctx.fillStyle = "#12303f";
    ctx.font = "600 13px 'Segoe UI', Roboto, Arial, sans-serif";
    ctx.textAlign = sideways ? "left" : "center";
    ctx.textBaseline = sideways ? "middle" : "bottom";
    chart.getDatasetMeta(0).data.forEach((bar, i) => {
      const n = chart.data.datasets[0].data[i];
      if (n) ctx.fillText(n, bar.x + (sideways ? 6 : 0), bar.y - (sideways ? 0 : 4));
    });
    ctx.restore();
  }
};

function drawChart(parent, title, data, sideways) {
  const card = document.createElement("figure");
  card.className = "chart-card";
  const heading = document.createElement("figcaption");
  heading.textContent = title;
  const box = document.createElement("div");
  box.style.height = sideways ? Math.max(170, data.length * 38 + 30) + "px" : "280px";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", title + ": " + data.map(d => d[0] + " " + d[1]).join(", "));
  box.style.position = "relative";
  box.append(canvas);
  card.append(heading, box);
  parent.append(card);

  // Names go on one side and whole numbers on the other
  const names = { grid: { display: false }, border: { color: "#9db4c0" }, ticks: { color: "#12303f", autoSkip: !sideways } };
  const numbers = { beginAtZero: true, grace: "12%", grid: { color: "#e3eef4" }, border: { display: false }, ticks: { precision: 0, color: "#476270" } };

  openCharts.push(new Chart(canvas, {
    type: "bar",
    data: {
      labels: data.map(d => d[0]),
      datasets: [{ label: "Reports", data: data.map(d => d[1]), backgroundColor: BAR_COLOR, borderRadius: 4, maxBarThickness: 24 }]
    },
    options: {
      indexAxis: sideways ? "y" : "x",
      maintainAspectRatio: false,
      animation: false,
      plugins: { legend: { display: false }, tooltip: { displayColors: false } },
      scales: sideways ? { x: numbers, y: names } : { x: names, y: numbers }
    },
    plugins: [numberLabels]
  }));
}

function showCharts(parent, list) {
  openCharts.forEach(chart => chart.destroy());
  openCharts = [];
  parent.replaceChildren();
  // Keeps all choices in the chart, even the ones with 0 reports
  const countChoices = (field, choices) =>
    Object.entries(choices).map(([value, name]) => [name, list.filter(r => r[field] === value).length]);

  drawChart(parent, "Reports per month", countMonths(list), false);
  drawChart(parent, "Most reported species (top 10)", countBy(list, r => r.species.split(" (")[0]).slice(0, 10), true);
  drawChart(parent, "Reports per municipality (top 10)", countBy(list, r => r.municipality).slice(0, 10), true);
  drawChart(parent, "What happened to the fish", countChoices("event_type", EVENTS), true);
  drawChart(parent, "Review status", countChoices("status", STATUSES), true);
}
