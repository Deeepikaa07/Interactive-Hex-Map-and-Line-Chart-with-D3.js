# 🗺️ Interactive Hex Map and Line Chart with D3.js Transitions

This project visualizes **state-level data across the United States** using D3.js (v7).  
It links a **Hex Map** and a **Line Chart**, allowing users to explore data trends dynamically through interactive controls and smooth transitions.

When a user selects states via a **lasso tool** on the map, the **line chart** updates to display historical data for those states. Both charts are connected — interactions in one update the other.

---

## 🧩 Overview

The visualization combines:
- A **Hex Map** displaying U.S. states with color-coded values.
- A **Line Chart** showing time-series data for the selected states.
- A **Control Panel** that allows users to choose attributes, adjust the year, and play through the timeline.

All transitions are implemented using **D3 joins** and **animated transitions** for seamless data updates.

---

## ⚙️ Features

- 🗂️ Load and visualize multi-year, multi-attribute U.S. state data.
- 🎨 Display a **color-coded hex map** with sequential color scales.
- 🪄 Animate transitions for color updates, legend shifts, and map interactions.
- 🔍 Lasso selection for interactive state selection.
- 📈 Dynamic line chart updates with D3 joins and transitions.
- ⏯️ Play/Pause control for animating through years.
- 🧭 Linked interactions between map and chart.

---

## 🧠 Implementation Overview

### 1️⃣ Control Panel
The control panel includes interactive options to control what’s displayed:
- **Attribute Selector** – Choose which dataset attribute to visualize.
- **Scale Mode** – Toggle between per-year or all-years normalization.
- **Year Selector** – Select or slide through years (1992–2019).
- **Play/Pause Button** – Automatically cycle through years with animation.

Example:
```html
<select id="attributeSelect"></select>
<input type="checkbox" id="scaleToggle"> Scale by all years
<input type="range" id="yearSlider" min="1992" max="2019" value="1992">
<button id="playButton">Play</button>
```

---

### 2️⃣ Data Loading
This project uses the **U.S. Finance dataset** from the [CORGIS Dataset Project](https://corgis-edu.github.io/corgis/csv/).

The data is stored in `data/finance.csv` and loaded via D3:
```js
d3.csv("data/finance.csv").then(function(data) {
  // Wrangle and filter dataset for selected attributes and years
});
```

Each record includes multiple attributes for every U.S. state between 1992 and 2019.

---

### 3️⃣ Hex Map Visualization

The **Hex Map** displays all 50 U.S. states in a geographically inspired hexagonal layout.

- Each hexagon represents one state.
- The fill color corresponds to the currently selected attribute and year.
- A **sequential D3 color scale** maps data values to color intensity.
- A **color legend** dynamically updates with transitions when the attribute or scale mode changes.

Example color scale:
```js
const colorScale = d3.scaleSequential()
  .domain([minValue, maxValue])
  .interpolator(d3.interpolateBlues);
```

#### Interactions
- Hover: Display state name and value tooltip.
- Change attribute/year: Smoothly animate color transitions.
- Play: Animate through all years.
- Lasso: Select a subset of states (highlighted visually).

Example transition:
```js
hexes.transition()
  .duration(400)
  .attr("fill", d => colorScale(d.value));
```

---

### 4️⃣ Lasso Selection
Users can select multiple states on the map by drawing a lasso.

When states are selected:
- They are visually highlighted (e.g., by outline or glow effect).
- The **line chart** updates to display those states’ data over time.

If the lasso is cleared, the line chart resets.

Lasso example logic:
```js
lasso.on("end", () => {
  selectedStates = getSelectedStates();
  updateLineChart(selectedStates);
});
```

---

### 5️⃣ Line Chart Visualization

When states are selected, a **line chart** is generated:
- Each line represents one selected state.
- The X-axis represents **years (1992–2019)**.
- The Y-axis represents the selected attribute’s value.

Additional features:
- Animated transitions for adding/removing lines.
- Vertical indicator line showing the current year.
- Dynamic state labels at the end of each line.

Example D3 join:
```js
const lines = svg.selectAll(".stateLine")
  .data(selectedStates, d => d.state);

lines.enter()
  .append("path")
  .attr("class", "stateLine")
  .attr("d", d => lineGenerator(d.values))
  .style("opacity", 0)
  .transition()
  .duration(500)
  .style("opacity", 1);
```

If the year is updated (manually or via animation), the vertical year indicator transitions smoothly to the new position.

---

## 🧰 Technologies Used

- **D3.js (v7)** – Core visualization library  
- **JavaScript (ES6)** – Logic and interactivity  
- **HTML/CSS** – Interface and layout  
- **Bootstrap** – (Optional) for styled control panel  
- **GeoJSON / Hex Grid Data** – for U.S. map layout  

---

## 📊 Example Interactions

| Action | Result |
|--------|---------|
| Change Attribute | Hex map colors update smoothly |
| Adjust Year | Map recolors to reflect new data |
| Play | Automatically transitions through years |
| Lasso States | Selected states appear in the line chart |
| Update Attribute | Line chart lines reanimate to new values |

---

## 🎨 Visualization Examples

| Hex Map | Line Chart |
|----------|-------------|
| ![Hex Map Example](imgs/hexmap.png) | ![Line Chart Example](imgs/linechart.png) |

